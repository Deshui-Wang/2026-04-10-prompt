<template>
  <div class="deployment-container">
    <div class="deployment-header">
      <div class="header-left">
        <h1>Deployment Center</h1>
        <p>API发布与管理</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="showDeployDialog = true">
          <el-icon><Upload /></el-icon>
          新建发布
        </el-button>
      </div>
    </div>

    <!-- 环境切换 -->
    <div class="environment-switcher">
      <el-radio-group v-model="currentEnv" size="large">
        <el-radio-button label="dev">
          <el-icon><Monitor /></el-icon>
          Development
        </el-radio-button>
        <el-radio-button label="staging">
          <el-icon><Box /></el-icon>
          Staging
        </el-radio-button>
        <el-radio-button label="prod">
          <el-icon><TrophyBase /></el-icon>
          Production
        </el-radio-button>
      </el-radio-group>
      
      <div class="env-info">
        <span class="env-status" :class="currentEnv">
          <span class="status-dot"></span>
          {{ getEnvStatus(currentEnv) }}
        </span>
        <span class="env-url">{{ getEnvURL(currentEnv) }}</span>
      </div>
    </div>

    <!-- 已部署的API列表 -->
    <div class="deployments-list">
      <el-card v-for="deploy in deployments" :key="deploy.id" class="deployment-card">
        <div class="deploy-header">
          <div class="deploy-info">
            <h3>{{ deploy.name }}</h3>
            <el-tag :type="getStatusType(deploy.status)" size="small">
              {{ deploy.status }}
            </el-tag>
            <el-tag size="small" effect="plain">{{ deploy.version }}</el-tag>
          </div>
          <div class="deploy-actions">
            <el-button size="small" @click="viewAPI(deploy)">
              <el-icon><View /></el-icon>
              查看详情
            </el-button>
            <el-button size="small" @click="testAPI(deploy)">
              <el-icon><Operation /></el-icon>
              测试
            </el-button>
            <el-dropdown trigger="click">
              <el-button size="small">
                更多
                <el-icon class="el-icon--right"><arrow-down /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="rollback(deploy)">
                    <el-icon><RefreshLeft /></el-icon>
                    回滚
                  </el-dropdown-item>
                  <el-dropdown-item @click="pauseDeploy(deploy)">
                    <el-icon><VideoPause /></el-icon>
                    暂停
                  </el-dropdown-item>
                  <el-dropdown-item divided @click="deleteDeploy(deploy)">
                    <el-icon><Delete /></el-icon>
                    删除
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
        
        <div class="deploy-content">
          <div class="deploy-meta">
            <div class="meta-item">
              <span class="label">Endpoint:</span>
              <el-input
                v-model="deploy.endpoint"
                readonly
                size="small"
              >
                <template #append>
                  <el-button @click="copyEndpoint(deploy.endpoint)">
                    <el-icon><DocumentCopy /></el-icon>
                  </el-button>
                </template>
              </el-input>
            </div>
            
            <el-row :gutter="16" class="stats-row">
              <el-col :span="6">
                <div class="stat-item">
                  <span class="stat-label">请求数</span>
                  <span class="stat-value">{{ deploy.requests }}</span>
                </div>
              </el-col>
              <el-col :span="6">
                <div class="stat-item">
                  <span class="stat-label">成功率</span>
                  <span class="stat-value">{{ deploy.successRate }}%</span>
                </div>
              </el-col>
              <el-col :span="6">
                <div class="stat-item">
                  <span class="stat-label">平均延迟</span>
                  <span class="stat-value">{{ deploy.avgLatency }}ms</span>
                </div>
              </el-col>
              <el-col :span="6">
                <div class="stat-item">
                  <span class="stat-label">最后部署</span>
                  <span class="stat-value">{{ deploy.lastDeploy }}</span>
                </div>
              </el-col>
            </el-row>
          </div>
        </div>
      </el-card>
    </div>

    <!-- API详情抽屉 -->
    <el-drawer
      v-model="showAPIDrawer"
      :title="currentAPI.name"
      size="70%"
      direction="rtl"
    >
      <div v-if="currentAPI.id" class="api-detail">
        <!-- API信息 -->
        <el-descriptions :column="2" border class="api-descriptions">
          <el-descriptions-item label="Endpoint">
            <code>{{ currentAPI.endpoint }}</code>
          </el-descriptions-item>
          <el-descriptions-item label="Method">
            <el-tag type="success">POST</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="版本">{{ currentAPI.version }}</el-descriptions-item>
          <el-descriptions-item label="环境">{{ currentEnv }}</el-descriptions-item>
        </el-descriptions>

        <el-divider />

        <!-- 代码示例 -->
        <h3>代码示例</h3>
        <el-tabs v-model="codeTab" class="code-tabs">
          <el-tab-pane label="Python (Requests)" name="python">
            <div class="code-block">
              <div class="code-header">
                <span>Python</span>
                <el-button size="small" link @click="copyCode(pythonCode)">
                  <el-icon><DocumentCopy /></el-icon>
                  复制代码
                </el-button>
              </div>
              <pre><code>{{ pythonCode }}</code></pre>
            </div>
          </el-tab-pane>
          
          <el-tab-pane label="cURL" name="curl">
            <div class="code-block">
              <div class="code-header">
                <span>cURL</span>
                <el-button size="small" link @click="copyCode(curlCode)">
                  <el-icon><DocumentCopy /></el-icon>
                  复制代码
                </el-button>
              </div>
              <pre><code>{{ curlCode }}</code></pre>
            </div>
          </el-tab-pane>
          
          <el-tab-pane label="JavaScript (Fetch)" name="javascript">
            <div class="code-block">
              <div class="code-header">
                <span>JavaScript</span>
                <el-button size="small" link @click="copyCode(javascriptCode)">
                  <el-icon><DocumentCopy /></el-icon>
                  复制代码
                </el-button>
              </div>
              <pre><code>{{ javascriptCode }}</code></pre>
            </div>
          </el-tab-pane>
        </el-tabs>

        <el-divider />

        <!-- API测试工具 -->
        <h3>API测试</h3>
        <el-form :model="testForm" label-width="100px">
          <el-form-item label="API Key">
            <el-input v-model="testForm.apiKey" placeholder="输入API Key" />
          </el-form-item>
          
          <el-form-item label="请求参数">
            <el-input
              v-model="testForm.params"
              type="textarea"
              :rows="6"
              placeholder='{"variable1": "value1", "variable2": "value2"}'
            />
          </el-form-item>
          
          <el-form-item>
            <el-button type="primary" @click="sendTestRequest" :loading="testLoading">
              <el-icon><CaretRight /></el-icon>
              发送请求
            </el-button>
          </el-form-item>
        </el-form>

        <div v-if="testResponse" class="test-response">
          <h4>响应结果</h4>
          <div class="response-meta">
            <el-tag :type="testResponse.status === 200 ? 'success' : 'danger'">
              Status: {{ testResponse.status }}
            </el-tag>
            <span>Time: {{ testResponse.time }}ms</span>
          </div>
          <div class="response-body">
            <pre>{{ testResponse.body }}</pre>
          </div>
        </div>
      </div>
    </el-drawer>

    <!-- 新建部署对话框 -->
    <el-dialog
      v-model="showDeployDialog"
      title="新建API部署"
      width="600px"
    >
      <el-form :model="deployForm" label-width="120px">
        <el-form-item label="选择提示词">
          <el-select v-model="deployForm.promptId" placeholder="选择提示词">
            <el-option
              v-for="prompt in availablePrompts"
              :key="prompt.id"
              :label="prompt.name"
              :value="prompt.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="API名称">
          <el-input v-model="deployForm.name" placeholder="输入API名称" />
        </el-form-item>
        
        <el-form-item label="Endpoint路径">
          <el-input v-model="deployForm.path" placeholder="/api/v1/your-endpoint">
            <template #prepend>{{ getEnvURL(currentEnv) }}</template>
          </el-input>
        </el-form-item>
        
        <el-form-item label="版本">
          <el-input v-model="deployForm.version" placeholder="v1.0.0" />
        </el-form-item>
        
        <el-form-item label="目标环境">
          <el-select v-model="deployForm.environment">
            <el-option label="Development" value="dev" />
            <el-option label="Staging" value="staging" />
            <el-option label="Production" value="prod" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="限流配置">
          <el-input-number v-model="deployForm.rateLimit" :min="1" :max="10000" />
          <span style="margin-left: 8px; color: var(--text-tertiary)">请求/分钟</span>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="showDeployDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmDeploy">
          <el-icon><Upload /></el-icon>
          部署
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const currentEnv = ref('dev')
const showAPIDrawer = ref(false)
const showDeployDialog = ref(false)
const codeTab = ref('python')
const testLoading = ref(false)

const currentAPI = ref({})
const testResponse = ref(null)

const deployments = ref([
  {
    id: 1,
    name: '产品文案生成API',
    endpoint: 'https://api.promptflow.io/v1/generate-marketing',
    version: 'v2.1.0',
    status: 'Active',
    requests: '12.5K',
    successRate: 99.8,
    avgLatency: 245,
    lastDeploy: '2小时前'
  },
  {
    id: 2,
    name: 'API文档生成API',
    endpoint: 'https://api.promptflow.io/v1/generate-docs',
    version: 'v1.5.0',
    status: 'Active',
    requests: '8.3K',
    successRate: 99.5,
    avgLatency: 312,
    lastDeploy: '1天前'
  },
  {
    id: 3,
    name: '代码审查API',
    endpoint: 'https://api.promptflow.io/v1/code-review',
    version: 'v1.0.0',
    status: 'Paused',
    requests: '2.1K',
    successRate: 98.2,
    avgLatency: 567,
    lastDeploy: '3天前'
  }
])

const availablePrompts = ref([
  { id: 1, name: '产品文案生成器' },
  { id: 2, name: 'API文档生成器' },
  { id: 3, name: '代码审查专家' }
])

const deployForm = ref({
  promptId: '',
  name: '',
  path: '',
  version: '',
  environment: 'dev',
  rateLimit: 100
})

const testForm = ref({
  apiKey: '',
  params: ''
})

// 代码示例
const pythonCode = computed(() => `import requests

url = "${currentAPI.value.endpoint}"
headers = {
    "Authorization": "Bearer YOUR_API_KEY",
    "Content-Type": "application/json"
}

data = {
    "variable1": "value1",
    "variable2": "value2"
}

response = requests.post(url, headers=headers, json=data)
print(response.json())`)

const curlCode = computed(() => `curl -X POST "${currentAPI.value.endpoint}" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "variable1": "value1",
    "variable2": "value2"
  }'`)

const javascriptCode = computed(() => `fetch("${currentAPI.value.endpoint}", {
  method: "POST",
  headers: {
    "Authorization": "Bearer YOUR_API_KEY",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    variable1: "value1",
    variable2: "value2"
  })
})
.then(response => response.json())
.then(data => console.log(data))
.catch(error => console.error("Error:", error));`)

const getEnvStatus = (env) => {
  const status = {
    dev: '开发环境',
    staging: '预发布环境',
    prod: '生产环境'
  }
  return status[env] || env
}

const getEnvURL = (env) => {
  const urls = {
    dev: 'https://dev-api.promptflow.io',
    staging: 'https://staging-api.promptflow.io',
    prod: 'https://api.promptflow.io'
  }
  return urls[env] || ''
}

const getStatusType = (status) => {
  const types = {
    'Active': 'success',
    'Paused': 'warning',
    'Error': 'danger'
  }
  return types[status] || 'info'
}

const viewAPI = (deploy) => {
  currentAPI.value = deploy
  showAPIDrawer.value = true
}

const testAPI = (deploy) => {
  currentAPI.value = deploy
  showAPIDrawer.value = true
  codeTab.value = 'python'
}

const copyEndpoint = (endpoint) => {
  navigator.clipboard.writeText(endpoint)
  ElMessage.success('Endpoint已复制')
}

const copyCode = (code) => {
  navigator.clipboard.writeText(code)
  ElMessage.success('代码已复制')
}

const sendTestRequest = async () => {
  testLoading.value = true
  
  // 模拟API请求
  await new Promise(resolve => setTimeout(resolve, 1500))
  
  testResponse.value = {
    status: 200,
    time: 345,
    body: JSON.stringify({
      success: true,
      data: {
        result: "这是模拟的API响应结果",
        tokens: 234,
        model: "gpt-3.5-turbo"
      }
    }, null, 2)
  }
  
  testLoading.value = false
  ElMessage.success('请求成功')
}

const confirmDeploy = () => {
  ElMessage.success('部署成功')
  showDeployDialog.value = false
  // 刷新部署列表
}

const rollback = (deploy) => {
  ElMessageBox.confirm(
    `确定要回滚 ${deploy.name} 吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('回滚成功')
  })
}

const pauseDeploy = (deploy) => {
  ElMessage.success(`${deploy.name} 已暂停`)
}

const deleteDeploy = (deploy) => {
  ElMessageBox.confirm(
    `确定要删除 ${deploy.name} 吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('删除成功')
  })
}
</script>

<style scoped lang="scss">
.deployment-container {
  padding: 32px;
  min-height: 100%;
  
  .deployment-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 24px;
    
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
  
  .environment-switcher {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px 24px;
    background: var(--bg-secondary);
    border: 1px solid var(--border-primary);
    border-radius: var(--radius-lg);
    margin-bottom: 24px;
    
    .env-info {
      display: flex;
      align-items: center;
      gap: 16px;
      
      .env-status {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
        font-weight: 500;
        
        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--success);
        }
        
        &.dev .status-dot {
          background: var(--info);
        }
        
        &.staging .status-dot {
          background: var(--warning);
        }
        
        &.prod .status-dot {
          background: var(--success);
        }
      }
      
      .env-url {
        font-size: 13px;
        color: var(--text-tertiary);
        font-family: monospace;
      }
    }
  }
  
  .deployments-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
    
    .deployment-card {
      background: var(--bg-secondary);
      border-color: var(--border-primary);
      
      .deploy-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
        
        .deploy-info {
          display: flex;
          align-items: center;
          gap: 12px;
          
          h3 {
            font-size: 18px;
            font-weight: 600;
            color: var(--text-primary);
            margin: 0;
          }
        }
        
        .deploy-actions {
          display: flex;
          gap: 8px;
        }
      }
      
      .deploy-content {
        .deploy-meta {
          .meta-item {
            margin-bottom: 16px;
            
            .label {
              display: inline-block;
              font-size: 13px;
              font-weight: 500;
              color: var(--text-secondary);
              margin-bottom: 8px;
            }
          }
          
          .stats-row {
            .stat-item {
              padding: 12px;
              background: var(--bg-tertiary);
              border-radius: var(--radius-md);
              text-align: center;
              
              .stat-label {
                display: block;
                font-size: 12px;
                color: var(--text-tertiary);
                margin-bottom: 8px;
              }
              
              .stat-value {
                display: block;
                font-size: 20px;
                font-weight: 600;
                color: var(--text-primary);
              }
            }
          }
        }
      }
    }
  }
  
  .api-detail {
    .api-descriptions {
      margin-bottom: 24px;
      
      code {
        padding: 2px 8px;
        background: var(--bg-tertiary);
        border-radius: 4px;
        font-family: monospace;
        font-size: 13px;
        color: var(--primary-color);
      }
    }
    
    h3 {
      font-size: 16px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 16px;
    }
    
    h4 {
      font-size: 14px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 12px;
    }
    
    .code-tabs {
      :deep(.el-tabs__header) {
        background: var(--bg-tertiary);
        padding: 0 16px;
        margin-bottom: 0;
      }
    }
    
    .code-block {
      background: var(--bg-tertiary);
      border: 1px solid var(--border-primary);
      border-radius: 0 0 var(--radius-md) var(--radius-md);
      overflow: hidden;
      
      .code-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 16px;
        border-bottom: 1px solid var(--border-primary);
        
        span {
          font-size: 13px;
          font-weight: 500;
          color: var(--text-secondary);
        }
      }
      
      pre {
        margin: 0;
        padding: 16px;
        overflow-x: auto;
        
        code {
          font-family: 'Monaco', 'Menlo', 'Consolas', monospace;
          font-size: 13px;
          line-height: 1.6;
          color: var(--text-primary);
        }
      }
    }
    
    .test-response {
      margin-top: 20px;
      padding: 16px;
      background: var(--bg-tertiary);
      border: 1px solid var(--border-primary);
      border-radius: var(--radius-md);
      
      .response-meta {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 12px;
        font-size: 13px;
        color: var(--text-secondary);
      }
      
      .response-body {
        padding: 12px;
        background: var(--bg-primary);
        border-radius: var(--radius-sm);
        
        pre {
          margin: 0;
          font-family: monospace;
          font-size: 13px;
          line-height: 1.6;
          color: var(--text-primary);
          white-space: pre-wrap;
        }
      }
    }
  }
}
</style>
