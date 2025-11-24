<template>
  <div class="correction-editor">
    <div class="editor-header">
      <h3>修正编辑器</h3>
      <div class="header-actions">
        <el-button size="small" @click="resetCorrection">
          <el-icon><RefreshLeft /></el-icon>
          重置
        </el-button>
        <el-button size="small" type="primary" @click="submitCorrection" :loading="submitting">
          <el-icon><Check /></el-icon>
          提交修正
        </el-button>
      </div>
    </div>
    
    <div class="editor-body">
      <!-- Before/After 对比视图 -->
      <div class="comparison-view">
        <div class="before-panel">
          <div class="panel-header">
            <el-icon><DocumentDelete /></el-icon>
            <span>原版本（错误）</span>
            <el-tag type="danger" size="small">Before</el-tag>
          </div>
          <div class="panel-content readonly">
            {{ originalPrompt }}
          </div>
        </div>
        
        <div class="divider-line">
          <el-icon><Right /></el-icon>
        </div>
        
        <div class="after-panel">
          <div class="panel-header">
            <el-icon><DocumentChecked /></el-icon>
            <span>修正版本</span>
            <el-tag type="success" size="small">After</el-tag>
          </div>
          <div class="panel-content">
            <el-input
              v-model="correctedPrompt"
              type="textarea"
              :rows="12"
              placeholder="在这里输入你的修正版本...&#10;&#10;提示：&#10;- 解决明确性问题&#10;- 添加必要约束&#10;- 提供引导性示例"
              @input="handleInput"
            />
          </div>
        </div>
      </div>
      
      <!-- 实时反馈 -->
      <div class="realtime-feedback" v-if="corrections.length > 0">
        <div class="feedback-header">
          <el-icon><Promotion /></el-icon>
          <span>实时反馈</span>
        </div>
        <div class="feedback-list">
          <el-alert
            v-for="(correction, index) in corrections"
            :key="index"
            :title="correction.message"
            :type="correction.type"
            :closable="false"
            show-icon
          >
            <template #default>
              <p>{{ correction.detail }}</p>
            </template>
          </el-alert>
        </div>
      </div>
      
      <!-- 改进分析 -->
      <div class="improvement-analysis" v-if="analysis">
        <h4>改进分析</h4>
        <div class="analysis-grid">
          <div class="analysis-card">
            <div class="card-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%)">
              <el-icon><Document /></el-icon>
            </div>
            <div class="card-content">
              <div class="card-value">{{ analysis.wordCount }}</div>
              <div class="card-label">字数增加</div>
            </div>
          </div>
          
          <div class="analysis-card">
            <div class="card-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="card-content">
              <div class="card-value">{{ analysis.issuesFixed }}</div>
              <div class="card-label">问题已修复</div>
            </div>
          </div>
          
          <div class="analysis-card">
            <div class="card-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%)">
              <el-icon><Star /></el-icon>
            </div>
            <div class="card-content">
              <div class="card-value">{{ analysis.quality }}%</div>
              <div class="card-label">预估质量</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  originalPrompt: {
    type: String,
    required: true
  },
  issues: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['submit'])

const correctedPrompt = ref('')
const corrections = ref([])
const analysis = ref(null)
const submitting = ref(false)

// 监听输入，提供实时反馈
watch(correctedPrompt, (newValue) => {
  if (!newValue) {
    corrections.value = []
    analysis.value = null
    return
  }
  
  analyzeCorrection(newValue)
})

const analyzeCorrection = (text) => {
  corrections.value = []
  
  // 检查是否添加了角色定义
  if (text.includes('你是') || text.includes('作为')) {
    corrections.value.push({
      type: 'success',
      message: '✓ 已添加角色定义',
      detail: '明确的角色定义可以提升AI的理解和输出质量'
    })
  }
  
  // 检查是否添加了具体要求
  if (text.length > props.originalPrompt.length * 1.5) {
    corrections.value.push({
      type: 'success',
      message: '✓ 已补充详细要求',
      detail: '内容更加详细，提供了更多上下文'
    })
  }
  
  // 检查是否包含示例
  if (text.includes('示例') || text.includes('例如') || text.includes('比如')) {
    corrections.value.push({
      type: 'success',
      message: '✓ 已提供示例',
      detail: '示例可以帮助AI更好地理解期望的输出格式'
    })
  }
  
  // 检查是否指定了输出格式
  if (text.includes('格式') || text.includes('输出') || text.includes('返回')) {
    corrections.value.push({
      type: 'success',
      message: '✓ 已指定输出格式',
      detail: '明确的格式要求可以得到更符合预期的结果'
    })
  }
  
  // 更新分析数据
  const wordCountDiff = text.length - props.originalPrompt.length
  const issuesFixed = corrections.value.length
  const quality = Math.min(60 + issuesFixed * 10, 95)
  
  analysis.value = {
    wordCount: wordCountDiff > 0 ? `+${wordCountDiff}` : wordCountDiff,
    issuesFixed,
    quality
  }
}

const handleInput = () => {
  // 输入处理逻辑
}

const resetCorrection = () => {
  correctedPrompt.value = ''
  corrections.value = []
  analysis.value = null
  ElMessage.info('已重置')
}

const submitCorrection = () => {
  if (!correctedPrompt.value.trim()) {
    ElMessage.warning('请输入修正后的提示词')
    return
  }
  
  submitting.value = true
  
  emit('submit', {
    original: props.originalPrompt,
    corrected: correctedPrompt.value,
    improvements: corrections.value,
    analysis: analysis.value
  })
  
  setTimeout(() => {
    submitting.value = false
  }, 500)
}
</script>

<style scoped lang="scss">
.correction-editor {
  background: var(--bg-secondary);
  border: 1px solid var(--border-primary);
  border-radius: var(--radius-lg);
  padding: 24px;
  
  .editor-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
    
    h3 {
      font-size: 18px;
      font-weight: 600;
      color: var(--text-primary);
    }
    
    .header-actions {
      display: flex;
      gap: 8px;
    }
  }
  
  .editor-body {
    .comparison-view {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      gap: 16px;
      margin-bottom: 24px;
      
      .before-panel,
      .after-panel {
        .panel-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
          font-size: 14px;
          font-weight: 500;
          color: var(--text-primary);
        }
        
        .panel-content {
          min-height: 300px;
          padding: 16px;
          background: var(--bg-tertiary);
          border: 1px solid var(--border-primary);
          border-radius: var(--radius-md);
          font-size: 14px;
          line-height: 1.8;
          color: var(--text-primary);
          white-space: pre-wrap;
          
          &.readonly {
            color: var(--text-secondary);
            font-style: italic;
          }
          
          :deep(textarea) {
            font-family: 'Monaco', 'Menlo', monospace;
            font-size: 14px;
            line-height: 1.8;
          }
        }
      }
      
      .divider-line {
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--text-tertiary);
        font-size: 24px;
      }
    }
    
    .realtime-feedback {
      margin-bottom: 24px;
      padding: 16px;
      background: var(--bg-tertiary);
      border-radius: var(--radius-md);
      
      .feedback-header {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 16px;
        font-size: 15px;
        font-weight: 600;
        color: var(--text-primary);
      }
      
      .feedback-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
        
        :deep(.el-alert) {
          p {
            font-size: 12px;
            color: var(--text-secondary);
            margin-top: 4px;
          }
        }
      }
    }
    
    .improvement-analysis {
      h4 {
        font-size: 16px;
        font-weight: 600;
        color: var(--text-primary);
        margin-bottom: 16px;
      }
      
      .analysis-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 16px;
        
        .analysis-card {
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
            font-size: 20px;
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
    }
  }
}
</style>
