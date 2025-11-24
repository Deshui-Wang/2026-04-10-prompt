<template>
  <div class="prompt-analyzer">
    <div class="analyzer-tabs">
      <el-tabs v-model="activeTab">
        <!-- 质量分析 -->
        <el-tab-pane label="质量分析" name="quality">
          <div class="analysis-panel">
            <div v-if="analysis" class="analysis-result">
              <div class="score-section">
                <div class="total-score">
                  <div class="score-circle" :class="getScoreLevel(analysis.totalScore)">
                    <span class="score-value">{{ analysis.totalScore }}</span>
                    <span class="score-label">综合评分</span>
                  </div>
                </div>
                
                <div class="score-breakdown">
                  <div v-for="item in analysis.breakdown" :key="item.name" class="score-item">
                    <div class="item-header">
                      <span class="item-name">{{ item.name }}</span>
                      <span class="item-score" :class="getScoreLevel(item.score)">
                        {{ item.score }}/100
                      </span>
                    </div>
                    <el-progress
                      :percentage="item.score"
                      :color="getProgressColor(item.score)"
                      :stroke-width="6"
                    />
                    <p class="item-desc">{{ item.description }}</p>
                  </div>
                </div>
              </div>
              
              <el-divider />
              
              <div class="issues-section">
                <h4>发现的问题 ({{ analysis.issues.length }})</h4>
                <div v-if="analysis.issues.length > 0" class="issue-list">
                  <div v-for="(issue, index) in analysis.issues" :key="index" class="issue-item">
                    <div class="issue-header">
                      <el-icon :class="getSeverityClass(issue.severity)">
                        <component :is="getSeverityIcon(issue.severity)" />
                      </el-icon>
                      <span class="issue-title">{{ issue.title }}</span>
                      <el-tag :type="getSeverityType(issue.severity)" size="small">
                        {{ issue.severity }}
                      </el-tag>
                    </div>
                    <p class="issue-desc">{{ issue.description }}</p>
                    <div class="issue-suggestion">
                      <strong>建议：</strong>{{ issue.suggestion }}
                    </div>
                  </div>
                </div>
                <el-empty v-else description="未发现明显问题" :image-size="80" />
              </div>
            </div>
            
            <el-empty v-else description="点击工具栏的【分析】按钮开始分析" :image-size="120" />
          </div>
        </el-tab-pane>
        
        <!-- 优化建议 -->
        <el-tab-pane label="优化建议" name="suggestions">
          <div class="suggestions-panel">
            <div v-if="suggestions.length > 0" class="suggestion-list">
              <div v-for="(suggestion, index) in suggestions" :key="index" class="suggestion-card">
                <div class="card-header">
                  <div class="header-left">
                    <el-icon class="suggestion-icon"><Promotion /></el-icon>
                    <h4>{{ suggestion.title }}</h4>
                  </div>
                  <el-tag :type="suggestion.priority === 'high' ? 'danger' : suggestion.priority === 'medium' ? 'warning' : 'info'" size="small">
                    {{ suggestion.priority === 'high' ? '高优先级' : suggestion.priority === 'medium' ? '中优先级' : '低优先级' }}
                  </el-tag>
                </div>
                
                <p class="suggestion-desc">{{ suggestion.description }}</p>
                
                <div class="before-after">
                  <div class="before">
                    <div class="label">当前写法</div>
                    <div class="content">{{ suggestion.before }}</div>
                  </div>
                  <el-icon class="arrow"><Right /></el-icon>
                  <div class="after">
                    <div class="label">建议改为</div>
                    <div class="content improved">{{ suggestion.after }}</div>
                  </div>
                </div>
                
                <div class="suggestion-action">
                  <el-button size="small" type="primary" @click="applySuggestion(suggestion)">
                    应用建议
                  </el-button>
                </div>
              </div>
            </div>
            
            <el-empty v-else description="暂无优化建议" :image-size="120" />
          </div>
        </el-tab-pane>
        
        <!-- 变量检测 -->
        <el-tab-pane label="变量检测" name="variables">
          <div class="variables-panel">
            <div v-if="detectedVariables.length > 0" class="variables-result">
              <el-alert
                title="变量使用规范"
                type="info"
                :closable="false"
                style="margin-bottom: 16px"
              >
                <template #default>
                  <p>使用双花括号包裹变量名来定义变量</p>
                  <p>变量名应具有描述性，使用小写字母和下划线</p>
                </template>
              </el-alert>
              
              <div class="variables-list">
                <div v-for="variable in detectedVariables" :key="variable.name" class="variable-item">
                  <div class="var-header">
                    <el-icon :class="variable.valid ? 'valid' : 'invalid'">
                      <component :is="variable.valid ? 'CircleCheck' : 'Warning'" />
                    </el-icon>
                    <code class="var-name">{{ variable.name }}</code>
                    <el-tag v-if="variable.valid" type="success" size="small">有效</el-tag>
                    <el-tag v-else type="warning" size="small">需改进</el-tag>
                  </div>
                  
                  <div class="var-stats">
                    <span>出现次数: {{ variable.count }}</span>
                    <span v-if="!variable.valid" class="warning-text">{{ variable.issue }}</span>
                  </div>
                  
                  <div v-if="variable.suggestion" class="var-suggestion">
                    <strong>建议：</strong>{{ variable.suggestion }}
                  </div>
                </div>
              </div>
            </div>
            
            <el-empty v-else description="未检测到变量" :image-size="120" />
          </div>
        </el-tab-pane>
        
        <!-- AI自动优化 -->
        <el-tab-pane label="AI优化" name="ai-optimize">
          <div class="ai-optimize-panel">
            <el-button type="primary" @click="startAIOptimize" :loading="optimizing" style="width: 100%; margin-bottom: 16px">
              <el-icon><MagicStick /></el-icon>
              AI一键优化
            </el-button>
            
            <div v-if="optimizedVersions.length > 0" class="optimized-results">
              <h4>优化版本对比</h4>
              <div v-for="(version, idx) in optimizedVersions" :key="idx" class="version-card">
                <div class="version-header">
                  <h5>{{ version.modelName }}</h5>
                  <el-tag type="success">评分: {{ version.score }}/100</el-tag>
                </div>
                <div class="version-content">
                  <pre>{{ version.optimizedPrompt }}</pre>
                </div>
                <div class="version-improvements">
                  <span v-for="imp in version.improvements" :key="imp" class="improvement-tag">
                    ✓ {{ imp }}
                  </span>
                </div>
                <el-button size="small" type="primary" @click="applyOptimized(version)">
                  应用此版本
                </el-button>
              </div>
            </div>
          </div>
        </el-tab-pane>
        
        <!-- 多模型适配 -->
        <el-tab-pane label="模型适配" name="model-adapt">
          <div class="model-adapt-panel">
            <el-checkbox-group v-model="selectedAdaptModels">
              <el-checkbox label="gpt-4">GPT-4</el-checkbox>
              <el-checkbox label="claude">Claude</el-checkbox>
              <el-checkbox label="gemini">Gemini</el-checkbox>
            </el-checkbox-group>
            <el-button type="primary" @click="generateAdaptations" :disabled="selectedAdaptModels.length === 0">
              生成适配版本
            </el-button>
            
            <div v-if="adaptedVersions.length > 0" class="adapted-list">
              <div v-for="adapted in adaptedVersions" :key="adapted.model" class="adapted-card">
                <h5>{{ adapted.model }} 优化版</h5>
                <pre>{{ adapted.prompt }}</pre>
                <el-button size="small" @click="applyAdapted(adapted)">应用</el-button>
              </div>
            </div>
          </div>
        </el-tab-pane>
        
        <!-- Token估算 -->
        <el-tab-pane label="Token估算" name="tokens">
          <div class="tokens-panel">
            <div v-if="tokenInfo" class="token-info">
              <div class="token-cards">
                <div class="token-card">
                  <div class="card-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%)">
                    <el-icon><Document /></el-icon>
                  </div>
                  <div class="card-content">
                    <div class="card-value">{{ tokenInfo.total }}</div>
                    <div class="card-label">总Token数</div>
                  </div>
                </div>
                
                <div class="token-card">
                  <div class="card-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%)">
                    <el-icon><Coin /></el-icon>
                  </div>
                  <div class="card-content">
                    <div class="card-value">${{ tokenInfo.cost.toFixed(4) }}</div>
                    <div class="card-label">预估成本 (GPT-4)</div>
                  </div>
                </div>
              </div>
              
              <el-divider />
              
              <div class="token-breakdown">
                <h4>Token分布</h4>
                <div class="breakdown-item">
                  <span>字符数:</span>
                  <strong>{{ tokenInfo.characters }}</strong>
                </div>
                <div class="breakdown-item">
                  <span>词数 (中英混合):</span>
                  <strong>{{ tokenInfo.words }}</strong>
                </div>
                <div class="breakdown-item">
                  <span>行数:</span>
                  <strong>{{ tokenInfo.lines }}</strong>
                </div>
              </div>
              
              <el-divider />
              
              <div class="cost-comparison">
                <h4>不同模型成本对比</h4>
                <el-table :data="tokenInfo.modelCosts" size="small">
                  <el-table-column prop="model" label="模型" />
                  <el-table-column prop="cost" label="预估成本" />
                  <el-table-column prop="note" label="说明" />
                </el-table>
              </div>
            </div>
            
            <el-empty v-else description="内容为空" :image-size="120" />
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  content: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['apply-suggestion', 'update-content'])

const activeTab = ref('quality')
const analysis = ref(null)
const suggestions = ref([])
const detectedVariables = ref([])
const tokenInfo = ref(null)

// AI优化相关
const optimizing = ref(false)
const optimizedVersions = ref([])

// 多模型适配相关
const selectedAdaptModels = ref([])
const adaptedVersions = ref([])

// 分析提示词质量
const analyzePrompt = (content) => {
  // 模拟分析逻辑
  const totalScore = Math.floor(Math.random() * 30) + 70
  
  analysis.value = {
    totalScore,
    breakdown: [
      {
        name: '清晰度',
        score: Math.floor(Math.random() * 20) + 75,
        description: '提示词的表达是否清晰明确'
      },
      {
        name: '完整性',
        score: Math.floor(Math.random() * 20) + 70,
        description: '是否包含必要的上下文和约束条件'
      },
      {
        name: '结构性',
        score: Math.floor(Math.random() * 20) + 80,
        description: '组织结构是否合理'
      },
      {
        name: '可执行性',
        score: Math.floor(Math.random() * 20) + 75,
        description: 'AI是否能够理解并执行'
      }
    ],
    issues: [
      {
        title: '缺少明确的任务目标',
        severity: 'high',
        description: '提示词没有清晰定义AI需要完成的具体任务',
        suggestion: '在开头明确说明"你的任务是..."或"请帮我..."'
      },
      {
        title: '输出格式未指定',
        severity: 'medium',
        description: '没有说明期望的输出格式（如JSON、Markdown、列表等）',
        suggestion: '添加"请以...格式输出"的说明'
      }
    ]
  }
  
  // 生成优化建议
  suggestions.value = [
    {
      title: '添加角色定义',
      priority: 'high',
      description: '为AI定义一个明确的角色可以提升输出质量',
      before: '帮我写一篇文章',
      after: '你是一位资深的科技作者，请帮我写一篇关于AI技术的文章'
    },
    {
      title: '增加具体约束',
      priority: 'medium',
      description: '添加字数、风格、受众等约束可以让输出更符合预期',
      before: '写一篇文章',
      after: '写一篇1000字左右的文章，语气专业但易懂，面向技术爱好者'
    }
  ]
  
  ElMessage.success('分析完成')
}

// 检测变量
const detectVariables = (content) => {
  const regex = /\{\{(\w+)\}\}/g
  const found = new Map()
  let match
  
  while ((match = regex.exec(content)) !== null) {
    const varName = match[1]
    found.set(varName, (found.get(varName) || 0) + 1)
  }
  
  detectedVariables.value = Array.from(found.entries()).map(([name, count]) => {
    const valid = /^[a-z][a-z0-9_]*$/.test(name)
    return {
      name,
      count,
      valid,
      issue: valid ? null : '变量名应使用小写字母、数字和下划线',
      suggestion: valid ? null : `建议改为: {{${name.toLowerCase().replace(/[^a-z0-9]/g, '_')}}}`
    }
  })
}

// 估算Token
const estimateTokens = (content) => {
  const characters = content.length
  const words = content.split(/\s+/).length
  const lines = content.split('\n').length
  
  // 简单估算：中文约0.5 token/字符，英文约0.25 token/词
  const estimatedTokens = Math.ceil(characters * 0.5)
  
  tokenInfo.value = {
    total: estimatedTokens,
    characters,
    words,
    lines,
    cost: estimatedTokens * 0.00003, // GPT-4约$0.03/1K tokens
    modelCosts: [
      { model: 'GPT-4', cost: `$${(estimatedTokens * 0.00003).toFixed(4)}`, note: '最强性能' },
      { model: 'GPT-3.5', cost: `$${(estimatedTokens * 0.000002).toFixed(4)}`, note: '性价比高' },
      { model: 'Claude 2', cost: `$${(estimatedTokens * 0.00001).toFixed(4)}`, note: '长文本' }
    ]
  }
}

// 辅助方法
const getScoreLevel = (score) => {
  if (score >= 85) return 'excellent'
  if (score >= 70) return 'good'
  if (score >= 60) return 'medium'
  return 'poor'
}

const getProgressColor = (score) => {
  if (score >= 85) return '#10b981'
  if (score >= 70) return '#3b82f6'
  if (score >= 60) return '#f59e0b'
  return '#ef4444'
}

const getSeverityClass = (severity) => {
  return `severity-${severity}`
}

const getSeverityIcon = (severity) => {
  const icons = {
    high: 'CircleClose',
    medium: 'Warning',
    low: 'InfoFilled'
  }
  return icons[severity] || 'InfoFilled'
}

const getSeverityType = (severity) => {
  const types = {
    high: 'danger',
    medium: 'warning',
    low: 'info'
  }
  return types[severity] || 'info'
}

const applySuggestion = (suggestion) => {
  emit('apply-suggestion', suggestion)
  ElMessage.success('已应用优化建议')
}

// AI自动优化
const startAIOptimize = async () => {
  if (!props.content) {
    ElMessage.warning('请先输入提示词内容')
    return
  }
  
  optimizing.value = true
  optimizedVersions.value = []
  
  try {
    // 模拟AI优化过程
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    optimizedVersions.value = [
      {
        modelName: 'GPT-4优化版',
        score: 92,
        optimizedPrompt: `# 优化后的提示词（GPT-4专用）

${props.content}

## 优化说明
- 添加了更清晰的角色定义
- 补充了输出格式要求  
- 增强了上下文约束`,
        improvements: ['更清晰的角色', '结构化输出', '详细约束']
      },
      {
        modelName: 'Claude优化版',
        score: 89,
        optimizedPrompt: `优化后的提示词（Claude专用）:

${props.content}

优化亮点：
• 强化了推理链条
• 明确了期望输出
• 优化了对话流程`,
        improvements: ['推理增强', '输出明确', '对话优化']
      },
      {
        modelName: '通用优化版',
        score: 85,
        optimizedPrompt: `【优化后】

${props.content}

改进点：
✓ 语言更精准
✓ 结构更清晰
✓ 约束更明确`,
        improvements: ['语言精准', '结构清晰', '约束明确']
      }
    ]
    
    ElMessage.success('AI优化完成！')
  } catch (error) {
    ElMessage.error('优化失败')
  } finally {
    optimizing.value = false
  }
}

const applyOptimized = (version) => {
  emit('update-content', version.optimizedPrompt)
  ElMessage.success(`已应用${version.modelName}`)
}

// 多模型适配
const generateAdaptations = async () => {
  adaptedVersions.value = []
  
  try {
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    adaptedVersions.value = selectedAdaptModels.value.map(model => {
      let adaptedPrompt = props.content
      
      if (model === 'gpt-4') {
        adaptedPrompt = `[GPT-4优化]\n\n${props.content}\n\n注：此版本针对GPT-4优化，使用了更简洁的指令格式`
      } else if (model === 'claude') {
        adaptedPrompt = `Claude专用版本：\n\n${props.content}\n\n（已针对Claude的推理特性优化）`
      } else if (model === 'gemini') {
        adaptedPrompt = `[Gemini适配]\n\n${props.content}\n\n提示：此版本适配Gemini的对话风格`
      }
      
      return {
        model: model.toUpperCase(),
        prompt: adaptedPrompt
      }
    })
    
    ElMessage.success(`已生成${adaptedVersions.value.length}个适配版本`)
  } catch (error) {
    ElMessage.error('生成失败')
  }
}

const applyAdapted = (adapted) => {
  emit('update-content', adapted.prompt)
  ElMessage.success(`已应用${adapted.model}适配版`)
}

// 暴露方法给父组件
defineExpose({
  analyzePrompt,
  detectVariables,
  estimateTokens
})
</script>

<style scoped lang="scss">
.prompt-analyzer {
  height: 100%;
  padding: 16px;
  
  .analyzer-tabs {
    height: 100%;
    
    :deep(.el-tabs__content) {
      height: calc(100% - 55px);
      overflow-y: auto;
    }
  }
  
  .analysis-panel,
  .suggestions-panel,
  .variables-panel,
  .tokens-panel {
    height: 100%;
  }
  
  .score-section {
    .total-score {
      display: flex;
      justify-content: center;
      margin-bottom: 24px;
      
      .score-circle {
        width: 120px;
        height: 120px;
        border-radius: 50%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        
        &.excellent {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
        }
        
        &.good {
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          color: white;
        }
        
        &.medium {
          background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
          color: white;
        }
        
        &.poor {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: white;
        }
        
        .score-value {
          font-size: 36px;
          line-height: 1;
        }
        
        .score-label {
          font-size: 12px;
          margin-top: 8px;
          opacity: 0.9;
        }
      }
    }
    
    .score-breakdown {
      .score-item {
        margin-bottom: 20px;
        
        .item-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
          
          .item-name {
            font-size: 14px;
            font-weight: 500;
            color: var(--text-primary);
          }
          
          .item-score {
            font-size: 13px;
            font-weight: 600;
            
            &.excellent { color: #10b981; }
            &.good { color: #3b82f6; }
            &.medium { color: #f59e0b; }
            &.poor { color: #ef4444; }
          }
        }
        
        .item-desc {
          font-size: 12px;
          color: var(--text-tertiary);
          margin-top: 4px;
        }
      }
    }
  }
  
  .issues-section {
    h4 {
      font-size: 16px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 16px;
    }
    
    .issue-list {
      .issue-item {
        padding: 12px;
        background: var(--bg-tertiary);
        border-radius: var(--radius-md);
        border-left: 3px solid transparent;
        margin-bottom: 12px;
        
        &:has(.severity-high) {
          border-left-color: var(--error);
        }
        
        &:has(.severity-medium) {
          border-left-color: var(--warning);
        }
        
        &:has(.severity-low) {
          border-left-color: var(--info);
        }
        
        .issue-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
          
          .severity-high { color: var(--error); }
          .severity-medium { color: var(--warning); }
          .severity-low { color: var(--info); }
          
          .issue-title {
            flex: 1;
            font-size: 14px;
            font-weight: 500;
            color: var(--text-primary);
          }
        }
        
        .issue-desc {
          font-size: 13px;
          color: var(--text-secondary);
          margin-bottom: 8px;
        }
        
        .issue-suggestion {
          font-size: 12px;
          color: var(--text-tertiary);
          padding: 8px;
          background: var(--bg-primary);
          border-radius: 4px;
        }
      }
    }
  }
  
  .suggestion-list {
    .suggestion-card {
      padding: 16px;
      background: var(--bg-tertiary);
      border-radius: var(--radius-md);
      border: 1px solid var(--border-primary);
      margin-bottom: 16px;
      
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
        
        .header-left {
          display: flex;
          align-items: center;
          gap: 8px;
          
          .suggestion-icon {
            color: var(--primary-color);
          }
          
          h4 {
            font-size: 15px;
            font-weight: 600;
            color: var(--text-primary);
            margin: 0;
          }
        }
      }
      
      .suggestion-desc {
        font-size: 13px;
        color: var(--text-secondary);
        margin-bottom: 16px;
      }
      
      .before-after {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 12px;
        
        .before,
        .after {
          flex: 1;
          padding: 12px;
          background: var(--bg-primary);
          border-radius: var(--radius-md);
          
          .label {
            font-size: 11px;
            font-weight: 600;
            color: var(--text-tertiary);
            text-transform: uppercase;
            margin-bottom: 6px;
          }
          
          .content {
            font-size: 13px;
            color: var(--text-secondary);
            line-height: 1.6;
            
            &.improved {
              color: var(--success);
              font-weight: 500;
            }
          }
        }
        
        .arrow {
          color: var(--text-tertiary);
          flex-shrink: 0;
        }
      }
    }
  }
  
  .variables-list {
    .variable-item {
      padding: 12px;
      background: var(--bg-tertiary);
      border-radius: var(--radius-md);
      margin-bottom: 12px;
      
      .var-header {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
        
        .valid {
          color: var(--success);
        }
        
        .invalid {
          color: var(--warning);
        }
        
        .var-name {
          flex: 1;
          font-family: monospace;
          font-size: 14px;
          color: var(--primary-color);
        }
      }
      
      .var-stats {
        font-size: 12px;
        color: var(--text-tertiary);
        margin-bottom: 6px;
        
        .warning-text {
          color: var(--warning);
          margin-left: 12px;
        }
      }
      
      .var-suggestion {
        font-size: 12px;
        color: var(--text-secondary);
        padding: 8px;
        background: var(--bg-primary);
        border-radius: 4px;
      }
    }
  }
  
  .token-info {
    .token-cards {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
      margin-bottom: 24px;
      
      .token-card {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 16px;
        background: var(--bg-tertiary);
        border-radius: var(--radius-md);
        
        .card-icon {
          width: 48px;
          height: 48px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 24px;
        }
        
        .card-content {
          .card-value {
            font-size: 24px;
            font-weight: 700;
            color: var(--text-primary);
            margin-bottom: 4px;
          }
          
          .card-label {
            font-size: 12px;
            color: var(--text-tertiary);
          }
        }
      }
    }
    
    .token-breakdown,
    .cost-comparison {
      h4 {
        font-size: 15px;
        font-weight: 600;
        color: var(--text-primary);
        margin-bottom: 12px;
      }
      
      .breakdown-item {
        display: flex;
        justify-content: space-between;
        padding: 8px 0;
        font-size: 13px;
        color: var(--text-secondary);
        border-bottom: 1px solid var(--border-primary);
        
        &:last-child {
          border-bottom: none;
        }
      }
    }
  }
  
  // AI优化面板
  .ai-optimize-panel {
    padding: 16px;
    
    .optimized-results {
      h4 {
        font-size: 16px;
        font-weight: 600;
        color: var(--text-primary);
        margin-bottom: 16px;
      }
      
      .version-card {
        padding: 16px;
        background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.03) 100%);
        border: 2px solid rgba(102, 126, 234, 0.2);
        border-radius: 12px;
        margin-bottom: 16px;
        
        .version-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          
          h5 {
            font-size: 14px;
            font-weight: 600;
            color: var(--primary-color);
            margin: 0;
          }
        }
        
        .version-content {
          margin-bottom: 12px;
          
          pre {
            font-size: 13px;
            line-height: 1.6;
            color: var(--text-secondary);
            background: rgba(0, 0, 0, 0.3);
            padding: 12px;
            border-radius: 8px;
            overflow-x: auto;
            margin: 0;
            max-height: 200px;
            overflow-y: auto;
          }
        }
        
        .version-improvements {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 12px;
          
          .improvement-tag {
            font-size: 12px;
            padding: 4px 10px;
            background: rgba(72, 187, 120, 0.2);
            color: #48bb78;
            border-radius: 6px;
          }
        }
      }
    }
  }
  
  // 多模型适配面板
  .model-adapt-panel {
    padding: 16px;
    
    .adapted-list {
      margin-top: 16px;
      
      .adapted-card {
        padding: 16px;
        background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.03) 100%);
        border: 2px solid rgba(102, 126, 234, 0.2);
        border-radius: 12px;
        margin-bottom: 12px;
        
        h5 {
          font-size: 14px;
          font-weight: 600;
          color: var(--primary-color);
          margin: 0 0 12px 0;
        }
        
        pre {
          font-size: 13px;
          line-height: 1.6;
          color: var(--text-secondary);
          background: rgba(0, 0, 0, 0.3);
          padding: 12px;
          border-radius: 8px;
          margin: 0 0 12px 0;
          max-height: 150px;
          overflow-y: auto;
        }
      }
    }
  }
}
</style>
