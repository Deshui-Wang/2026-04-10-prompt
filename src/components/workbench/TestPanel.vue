<template>
  <div class="test-panel">
    <div class="panel-header">
      <h4>多模型测试</h4>
      <el-button type="primary" @click="runAllTests" :loading="testing">
        <el-icon><CaretRight /></el-icon>
        {{ testing ? '测试中...' : '运行全部测试' }}
      </el-button>
    </div>
    
    <!-- 测试配置 -->
    <div class="test-config">
      <el-form label-width="80px" size="small">
        <el-form-item label="模型选择">
          <el-checkbox-group v-model="selectedModels">
            <el-checkbox label="gpt-4">GPT-4</el-checkbox>
            <el-checkbox label="gpt-3.5">GPT-3.5</el-checkbox>
            <el-checkbox label="claude-2">Claude 2</el-checkbox>
            <el-checkbox label="gemini">Gemini Pro</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        
        <el-form-item label="测试模式">
          <el-radio-group v-model="testMode">
            <el-radio label="single">单次测试</el-radio>
            <el-radio label="batch">批量测试</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item v-if="testMode === 'batch'" label="测试用例">
          <el-input
            v-model="testCases"
            type="textarea"
            :rows="3"
            placeholder="每行一个测试输入&#10;例如：&#10;测试用例1&#10;测试用例2"
          />
        </el-form-item>
      </el-form>
    </div>
    
    <!-- 测试结果对比 -->
    <div v-if="testResults.length > 0" class="test-results">
      <el-tabs v-model="activeResultTab">
        <el-tab-pane label="对比视图" name="compare">
          <div class="comparison-table">
            <el-table :data="testResults" border>
              <el-table-column prop="input" label="输入" width="200" />
              <el-table-column
                v-for="model in selectedModels"
                :key="model"
                :label="getModelName(model)"
              >
                <template #default="{ row }">
                  <div class="result-cell">
                    <div class="output">{{ row[model]?.output || '-' }}</div>
                    <div class="metrics">
                      <el-tag size="small">{{ row[model]?.time }}ms</el-tag>
                      <el-tag size="small" type="info">{{ row[model]?.tokens }}T</el-tag>
                    </div>
                  </div>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="性能对比" name="performance">
          <div class="performance-chart">
            <div class="chart-item" v-for="model in selectedModels" :key="model">
              <h5>{{ getModelName(model) }}</h5>
              <div class="metrics-grid">
                <div class="metric">
                  <span class="label">平均响应</span>
                  <span class="value">{{ getAvgTime(model) }}ms</span>
                </div>
                <div class="metric">
                  <span class="label">Token消耗</span>
                  <span class="value">{{ getTotalTokens(model) }}</span>
                </div>
                <div class="metric">
                  <span class="label">成功率</span>
                  <span class="value">{{ getSuccessRate(model) }}%</span>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="质量评分" name="quality">
          <div class="quality-scores">
            <div v-for="model in selectedModels" :key="model" class="score-card">
              <div class="card-header">
                <span>{{ getModelName(model) }}</span>
                <el-rate v-model="modelScores[model]" disabled show-score />
              </div>
              <el-progress :percentage="modelScores[model] * 20" />
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
    
    <el-empty v-else description="配置测试参数并运行" :image-size="100" />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  prompt: { type: String, default: '' }
})

const testing = ref(false)
const selectedModels = ref(['gpt-4', 'gpt-3.5', 'claude-2'])
const testMode = ref('single')
const testCases = ref('')
const testResults = ref([])
const activeResultTab = ref('compare')
const modelScores = ref({
  'gpt-4': 4.5,
  'gpt-3.5': 4.0,
  'claude-2': 4.2,
  'gemini': 4.3
})

const getModelName = (model) => {
  const names = {
    'gpt-4': 'GPT-4',
    'gpt-3.5': 'GPT-3.5',
    'claude-2': 'Claude 2',
    'gemini': 'Gemini Pro'
  }
  return names[model] || model
}

const runAllTests = async () => {
  if (!props.prompt) {
    ElMessage.warning('请先在编辑器中输入提示词')
    return
  }
  
  testing.value = true
  testResults.value = []
  
  const inputs = testMode.value === 'batch' 
    ? testCases.value.split('\n').filter(s => s.trim())
    : ['默认测试输入']
  
  for (const input of inputs) {
    const result = { input }
    
    for (const model of selectedModels.value) {
      await new Promise(resolve => setTimeout(resolve, 500))
      result[model] = {
        output: `这是${getModelName(model)}的模拟输出...`,
        time: Math.floor(Math.random() * 2000) + 500,
        tokens: Math.floor(Math.random() * 500) + 100
      }
    }
    
    testResults.value.push(result)
  }
  
  testing.value = false
  ElMessage.success('测试完成！')
}

const getAvgTime = (model) => {
  const times = testResults.value.map(r => r[model]?.time || 0)
  return times.length ? Math.round(times.reduce((a, b) => a + b) / times.length) : 0
}

const getTotalTokens = (model) => {
  return testResults.value.reduce((sum, r) => sum + (r[model]?.tokens || 0), 0)
}

const getSuccessRate = (model) => {
  const success = testResults.value.filter(r => r[model]?.output).length
  return testResults.value.length ? Math.round((success / testResults.value.length) * 100) : 0
}
</script>

<style scoped lang="scss">
.test-panel {
  padding: 16px;
  height: 100%;
  overflow-y: auto;
  
  .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    h4 {
      font-size: 16px;
      font-weight: 600;
      color: var(--text-primary);
    }
  }
  
  .test-config {
    padding: 16px;
    background: var(--bg-tertiary);
    border-radius: var(--radius-md);
    margin-bottom: 20px;
  }
  
  .test-results {
    .comparison-table {
      :deep(.result-cell) {
        .output {
          font-size: 13px;
          color: var(--text-primary);
          margin-bottom: 8px;
        }
        
        .metrics {
          display: flex;
          gap: 6px;
        }
      }
    }
    
    .performance-chart {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      
      .chart-item {
        padding: 16px;
        background: var(--bg-tertiary);
        border-radius: var(--radius-md);
        
        h5 {
          font-size: 14px;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 12px;
        }
        
        .metrics-grid {
          display: flex;
          flex-direction: column;
          gap: 8px;
          
          .metric {
            display: flex;
            justify-content: space-between;
            padding: 8px;
            background: var(--bg-primary);
            border-radius: 4px;
            
            .label {
              font-size: 12px;
              color: var(--text-secondary);
            }
            
            .value {
              font-size: 13px;
              font-weight: 600;
              color: var(--text-primary);
            }
          }
        }
      }
    }
    
    .quality-scores {
      display: grid;
      gap: 12px;
      
      .score-card {
        padding: 16px;
        background: var(--bg-tertiary);
        border-radius: var(--radius-md);
        
        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          font-size: 14px;
          font-weight: 600;
          color: var(--text-primary);
        }
      }
    }
  }
}
</style>
