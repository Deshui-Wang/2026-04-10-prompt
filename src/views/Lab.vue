<template>
  <div class="lab-container">
    <div class="lab-header">
      <div class="header-left">
        <h1>The Lab</h1>
        <p>批量测试 & 质量评估</p>
      </div>
      <div class="header-actions">
        <el-button @click="showImportDialog = true">
          <el-icon><Upload /></el-icon>
          导入CSV
        </el-button>
        <el-button type="primary" @click="runBatchTest" :loading="testing">
          <el-icon><CaretRight /></el-icon>
          {{ testing ? '测试中...' : '开始批量测试' }}
        </el-button>
        <el-button @click="exportResults">
          <el-icon><Download /></el-icon>
          导出结果
        </el-button>
      </div>
    </div>

    <!-- 测试配置 -->
    <div class="test-config-section">
      <el-card class="config-card">
        <template #header>
          <div class="card-header">
            <span>测试配置</span>
            <el-button type="primary" link @click="showConfigDialog = true">
              <el-icon><Setting /></el-icon>
              高级设置
            </el-button>
          </div>
        </template>
        
        <el-form :model="testConfig" label-width="120px" size="default">
          <el-row :gutter="24">
            <el-col :span="8">
              <el-form-item label="选择提示词">
                <el-select v-model="testConfig.promptId" placeholder="选择提示词">
                  <el-option
                    v-for="prompt in prompts"
                    :key="prompt.id"
                    :label="prompt.name"
                    :value="prompt.id"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="测试模型">
                <el-select v-model="testConfig.model">
                  <el-option label="GPT-4" value="gpt-4" />
                  <el-option label="GPT-3.5 Turbo" value="gpt-3.5-turbo" />
                  <el-option label="Claude 2" value="claude-2" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="并发数">
                <el-input-number v-model="testConfig.concurrency" :min="1" :max="10" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-card>
    </div>

    <!-- 测试数据表格 -->
    <div class="test-data-section">
      <el-card class="data-card">
        <template #header>
          <div class="card-header">
            <span>测试用例 ({{ testCases.length }})</span>
            <div class="header-actions">
              <el-button size="small" @click="addTestCase">
                <el-icon><Plus /></el-icon>
                添加用例
              </el-button>
              <el-button size="small" @click="clearTestCases">
                <el-icon><Delete /></el-icon>
                清空
              </el-button>
            </div>
          </div>
        </template>
        
        <el-table
          :data="testCases"
          class="test-table"
          :height="400"
          border
          stripe
        >
          <el-table-column type="index" label="#" width="60" />
          
          <el-table-column label="输入变量" min-width="200">
            <template #default="{ row }">
              <div class="variable-inputs">
                <el-tag
                  v-for="(value, key) in row.input"
                  :key="key"
                  size="small"
                  type="info"
                  class="variable-tag"
                >
                  <strong>{{ key }}:</strong> {{ value }}
                </el-tag>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column label="期望输出" min-width="150">
            <template #default="{ row }">
              <el-input
                v-model="row.expected"
                type="textarea"
                :rows="2"
                placeholder="（可选）"
                size="small"
              />
            </template>
          </el-table-column>
          
          <el-table-column label="实际输出" min-width="200">
            <template #default="{ row }">
              <div v-if="row.output" class="output-cell">
                <div class="output-text">{{ row.output }}</div>
                <el-button size="small" link @click="viewFullOutput(row)">
                  查看全文
                </el-button>
              </div>
              <div v-else class="empty-output">
                <el-icon><Loading /></el-icon>
                等待测试
              </div>
            </template>
          </el-table-column>
          
          <el-table-column label="评分" width="180">
            <template #default="{ row }">
              <div v-if="row.output" class="rating-cell">
                <el-rate
                  v-model="row.rating"
                  show-text
                  :texts="['差', '较差', '一般', '良好', '优秀']"
                />
              </div>
            </template>
          </el-table-column>
          
          <el-table-column label="状态" width="120">
            <template #default="{ row }">
              <el-tag
                v-if="row.status === 'pending'"
                type="info"
                size="small"
              >
                待测试
              </el-tag>
              <el-tag
                v-else-if="row.status === 'running'"
                type="warning"
                size="small"
              >
                <el-icon class="is-loading"><Loading /></el-icon>
                运行中
              </el-tag>
              <el-tag
                v-else-if="row.status === 'success'"
                type="success"
                size="small"
              >
                <el-icon><SuccessFilled /></el-icon>
                成功
              </el-tag>
              <el-tag
                v-else-if="row.status === 'failed'"
                type="danger"
                size="small"
              >
                <el-icon><CircleClose /></el-icon>
                失败
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column label="操作" width="120" fixed="right">
            <template #default="{ row, $index }">
              <el-button-group size="small">
                <el-button @click="retryTest(row)">
                  <el-icon><Refresh /></el-icon>
                </el-button>
                <el-button @click="deleteTestCase($index)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </el-button-group>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 测试统计 -->
    <div class="test-stats-section">
      <el-row :gutter="16">
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%)">
              <el-icon><DataLine /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.total }}</div>
              <div class="stat-label">总用例数</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.passed }}</div>
              <div class="stat-label">通过</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%)">
              <el-icon><CircleClose /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.failed }}</div>
              <div class="stat-label">失败</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)">
              <el-icon><Star /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.avgRating.toFixed(1) }}</div>
              <div class="stat-label">平均评分</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 导入CSV对话框 -->
    <el-dialog v-model="showImportDialog" title="导入CSV测试数据" width="600px">
      <div class="import-dialog">
        <el-alert
          title="CSV格式说明"
          type="info"
          :closable="false"
          style="margin-bottom: 16px"
        >
          <template #default>
            <p>CSV文件第一行为变量名，后续每行为一组测试数据</p>
            <p>示例：variable1,variable2,expected</p>
            <p style="margin-left: 50px;">value1,value2,期望结果</p>
          </template>
        </el-alert>
        
        <el-upload
          drag
          accept=".csv"
          :auto-upload="false"
          :on-change="handleCSVUpload"
          :limit="1"
        >
          <el-icon class="el-icon--upload"><upload-filled /></el-icon>
          <div class="el-upload__text">
            拖拽文件到此处或<em>点击上传</em>
          </div>
          <template #tip>
            <div class="el-upload__tip">
              仅支持 CSV 文件，大小不超过 5MB
            </div>
          </template>
        </el-upload>
        
        <div v-if="csvPreview.length > 0" class="csv-preview">
          <h4>预览数据 (前5行)</h4>
          <el-table :data="csvPreview" size="small" border>
            <el-table-column
              v-for="(col, index) in csvColumns"
              :key="index"
              :prop="col"
              :label="col"
            />
          </el-table>
        </div>
      </div>
      <template #footer>
        <el-button @click="showImportDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmImport" :disabled="csvPreview.length === 0">
          导入 {{ csvPreview.length }} 条数据
        </el-button>
      </template>
    </el-dialog>

    <!-- 查看完整输出对话框 -->
    <el-dialog v-model="showOutputDialog" title="完整输出" width="700px">
      <div class="full-output">
        <div class="output-section">
          <h4>输入</h4>
          <div class="output-box">
            <pre>{{ JSON.stringify(currentOutput.input, null, 2) }}</pre>
          </div>
        </div>
        <div class="output-section">
          <h4>输出</h4>
          <div class="output-box">
            <pre>{{ currentOutput.output }}</pre>
          </div>
        </div>
        <div class="output-section" v-if="currentOutput.expected">
          <h4>期望输出</h4>
          <div class="output-box">
            <pre>{{ currentOutput.expected }}</pre>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="showOutputDialog = false">关闭</el-button>
        <el-button type="primary" @click="copyFullOutput">
          <el-icon><DocumentCopy /></el-icon>
          复制
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'

const testing = ref(false)
const showImportDialog = ref(false)
const showConfigDialog = ref(false)
const showOutputDialog = ref(false)

const testConfig = ref({
  promptId: '',
  model: 'gpt-3.5-turbo',
  concurrency: 3
})

const prompts = ref([
  { id: 1, name: '文章写作助手' },
  { id: 2, name: '代码审查专家' },
  { id: 3, name: '营销文案生成' }
])

const testCases = ref([
  {
    id: 1,
    input: { topic: '人工智能', style: '科普' },
    expected: '',
    output: '',
    rating: 0,
    status: 'pending'
  },
  {
    id: 2,
    input: { topic: '区块链', style: '技术' },
    expected: '',
    output: '',
    rating: 0,
    status: 'pending'
  }
])

const csvPreview = ref([])
const csvColumns = ref([])
const currentOutput = ref({})

// 统计信息
const stats = computed(() => {
  const total = testCases.value.length
  const passed = testCases.value.filter(t => t.status === 'success').length
  const failed = testCases.value.filter(t => t.status === 'failed').length
  const ratings = testCases.value.filter(t => t.rating > 0).map(t => t.rating)
  const avgRating = ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0
  
  return { total, passed, failed, avgRating }
})

const addTestCase = () => {
  testCases.value.push({
    id: Date.now(),
    input: {},
    expected: '',
    output: '',
    rating: 0,
    status: 'pending'
  })
  ElMessage.success('已添加新用例')
}

const clearTestCases = () => {
  testCases.value = []
  ElMessage.success('已清空所有用例')
}

const deleteTestCase = (index) => {
  testCases.value.splice(index, 1)
  ElMessage.success('已删除用例')
}

const runBatchTest = async () => {
  if (!testConfig.value.promptId) {
    ElMessage.warning('请先选择提示词')
    return
  }
  
  testing.value = true
  
  // 模拟批量测试
  for (let i = 0; i < testCases.value.length; i++) {
    testCases.value[i].status = 'running'
    
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    testCases.value[i].output = `这是测试用例 #${i + 1} 的模拟输出结果。\n\n在实际应用中，这里会显示AI模型的真实响应。输入参数: ${JSON.stringify(testCases.value[i].input)}`
    testCases.value[i].status = Math.random() > 0.2 ? 'success' : 'failed'
    testCases.value[i].rating = testCases.value[i].status === 'success' ? Math.floor(Math.random() * 2) + 4 : 2
  }
  
  testing.value = false
  ElMessage.success('批量测试完成')
}

const retryTest = async (row) => {
  row.status = 'running'
  await new Promise(resolve => setTimeout(resolve, 1500))
  row.output = '重新测试的输出结果'
  row.status = 'success'
  ElMessage.success('重试成功')
}

const viewFullOutput = (row) => {
  currentOutput.value = row
  showOutputDialog.value = true
}

const copyFullOutput = () => {
  const text = `输入:\n${JSON.stringify(currentOutput.value.input, null, 2)}\n\n输出:\n${currentOutput.value.output}`
  navigator.clipboard.writeText(text)
  ElMessage.success('已复制到剪贴板')
}

const handleCSVUpload = (file) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    const text = e.target.result
    const lines = text.split('\n').filter(line => line.trim())
    
    if (lines.length < 2) {
      ElMessage.error('CSV文件格式不正确')
      return
    }
    
    const headers = lines[0].split(',').map(h => h.trim())
    csvColumns.value = headers
    
    csvPreview.value = lines.slice(1, 6).map(line => {
      const values = line.split(',').map(v => v.trim())
      const obj = {}
      headers.forEach((header, index) => {
        obj[header] = values[index] || ''
      })
      return obj
    })
    
    ElMessage.success('CSV文件解析成功')
  }
  reader.readAsText(file.raw)
}

const confirmImport = () => {
  // 实际应用中这里会解析完整的CSV文件
  ElMessage.success('导入成功')
  showImportDialog.value = false
}

const exportResults = () => {
  ElMessage.success('导出成功')
}
</script>

<style scoped lang="scss">
.lab-container {
  padding: 32px;
  min-height: 100%;
  
  .lab-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 32px;
    
    .header-left {
      h1 {
        font-size: 32px;
        font-weight: 700;
        color: var(--text-primary);
        margin-bottom: 8px;
      }
      
      p {
        font-size: 14px;
        color: var(--text-tertiary);
      }
    }
    
    .header-actions {
      display: flex;
      gap: 12px;
    }
  }
  
  .test-config-section {
    margin-bottom: 24px;
    
    .config-card {
      background: var(--bg-secondary);
      border-color: var(--border-primary);
    }
  }
  
  .test-data-section {
    margin-bottom: 24px;
    
    .data-card {
      background: var(--bg-secondary);
      border-color: var(--border-primary);
    }
    
    .test-table {
      .variable-inputs {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        
        .variable-tag {
          strong {
            margin-right: 4px;
          }
        }
      }
      
      .output-cell {
        .output-text {
          font-size: 12px;
          line-height: 1.6;
          color: var(--text-secondary);
          max-height: 60px;
          overflow: hidden;
          margin-bottom: 8px;
        }
      }
      
      .empty-output {
        display: flex;
        align-items: center;
        gap: 8px;
        color: var(--text-tertiary);
        font-size: 13px;
      }
      
      .rating-cell {
        padding: 8px 0;
      }
    }
  }
  
  .test-stats-section {
    .stat-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
      background: var(--bg-secondary);
      border: 1px solid var(--border-primary);
      border-radius: var(--radius-lg);
      
      .stat-icon {
        width: 56px;
        height: 56px;
        border-radius: var(--radius-lg);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 24px;
        flex-shrink: 0;
      }
      
      .stat-content {
        .stat-value {
          font-size: 28px;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 4px;
        }
        
        .stat-label {
          font-size: 13px;
          color: var(--text-tertiary);
        }
      }
    }
  }
  
  .import-dialog {
    .csv-preview {
      margin-top: 24px;
      
      h4 {
        font-size: 14px;
        font-weight: 600;
        color: var(--text-primary);
        margin-bottom: 12px;
      }
    }
  }
  
  .full-output {
    .output-section {
      margin-bottom: 20px;
      
      h4 {
        font-size: 14px;
        font-weight: 600;
        color: var(--text-primary);
        margin-bottom: 12px;
      }
      
      .output-box {
        padding: 16px;
        background: var(--bg-tertiary);
        border-radius: var(--radius-md);
        border: 1px solid var(--border-primary);
        
        pre {
          margin: 0;
          font-size: 13px;
          line-height: 1.6;
          color: var(--text-secondary);
          white-space: pre-wrap;
          word-break: break-word;
        }
      }
    }
  }
}
</style>
