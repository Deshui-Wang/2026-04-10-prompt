<template>
  <div class="challenge-card">
    <div class="challenge-header">
      <div class="header-left">
        <h2>今日挑战 #{{ challenge.id }}</h2>
        <div class="difficulty">
          <el-rate v-model="challenge.difficulty" disabled show-score text-color="#ff9900" />
          <span class="difficulty-text">{{ getDifficultyText(challenge.difficulty) }}</span>
        </div>
      </div>
      <div class="header-right">
        <el-button @click="refreshChallenge" :loading="refreshing">
          <el-icon><Refresh /></el-icon>
          换一题
        </el-button>
      </div>
    </div>
    
    <el-divider />
    
    <div class="challenge-body">
      <!-- 问题类型标签 -->
      <div class="issue-tags">
        <span class="tag-label">违反原则：</span>
        <el-tag
          v-for="issue in challenge.issues"
          :key="issue.type"
          :type="getIssueTagType(issue.type)"
          size="large"
          effect="dark"
        >
          <el-icon><WarningFilled /></el-icon>
          {{ issue.label }}
        </el-tag>
      </div>
      
      <!-- 错误提示词展示 -->
      <div class="error-prompt-section">
        <div class="section-header">
          <el-icon><DocumentDelete /></el-icon>
          <span>错误提示词</span>
          <el-tooltip content="点击查看问题详情" placement="top">
            <el-icon class="info-icon"><QuestionFilled /></el-icon>
          </el-tooltip>
        </div>
        
        <div class="prompt-display">
          <div class="prompt-content" v-html="highlightIssues(challenge.errorPrompt)"></div>
        </div>
      </div>
      
      <!-- 问题详情 -->
      <el-collapse v-model="activeCollapse" class="issue-details">
        <el-collapse-item name="issues">
          <template #title>
            <div class="collapse-title">
              <el-icon><Warning /></el-icon>
              <span>发现的问题 ({{ challenge.issues.length }})</span>
            </div>
          </template>
          
          <div class="issue-list">
            <div v-for="(issue, index) in challenge.issues" :key="index" class="issue-item">
              <div class="issue-header">
                <el-tag :type="getIssueTagType(issue.type)" size="small">
                  {{ issue.label }}
                </el-tag>
                <span class="issue-title">{{ issue.title }}</span>
              </div>
              <p class="issue-description">{{ issue.description }}</p>
              <div class="issue-example">
                <strong>错误示例：</strong>
                <code>{{ issue.badExample }}</code>
              </div>
            </div>
          </div>
        </el-collapse-item>
        
        <el-collapse-item name="hints">
          <template #title>
            <div class="collapse-title">
              <el-icon><LightBulb /></el-icon>
              <span>优化提示 ({{ challenge.hints.length }})</span>
            </div>
          </template>
          
          <div class="hints-list">
            <div v-for="(hint, index) in challenge.hints" :key="index" class="hint-item">
              <el-icon><CircleCheck /></el-icon>
              <span>{{ hint }}</span>
            </div>
          </div>
        </el-collapse-item>
      </el-collapse>
      
      <!-- 最佳实践参考 -->
      <div class="best-practice-section" v-if="showBestPractice">
        <el-alert
          title="参考答案"
          type="success"
          :closable="false"
        >
          <template #default>
            <div class="best-practice-content">
              <pre>{{ challenge.bestPractice }}</pre>
            </div>
          </template>
        </el-alert>
      </div>
    </div>
    
    <div class="challenge-footer">
      <el-button @click="showBestPractice = !showBestPractice" type="info" plain>
        <el-icon><View /></el-icon>
        {{ showBestPractice ? '隐藏' : '查看' }}参考答案
      </el-button>
      
      <el-button type="primary" @click="startCorrection" size="large">
        <el-icon><Edit /></el-icon>
        开始修正
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const emit = defineEmits(['start-correction', 'refresh'])

const props = defineProps({
  challenge: {
    type: Object,
    required: true
  }
})

const activeCollapse = ref(['issues'])
const showBestPractice = ref(false)
const refreshing = ref(false)

const getDifficultyText = (difficulty) => {
  const map = {
    1: '入门',
    2: '简单',
    3: '中等',
    4: '困难',
    5: '专家'
  }
  return map[difficulty] || '中等'
}

const getIssueTagType = (type) => {
  const map = {
    clarity: 'danger',
    constraint: 'warning',
    guidance: 'info'
  }
  return map[type] || 'info'
}

const highlightIssues = (text) => {
  // 简单的高亮逻辑，实际应根据具体问题位置标注
  return `<span class="error-text">${text}</span>`
}

const refreshChallenge = async () => {
  refreshing.value = true
  await new Promise(resolve => setTimeout(resolve, 1000))
  refreshing.value = false
  emit('refresh')
  ElMessage.success('已刷新挑战')
}

const startCorrection = () => {
  emit('start-correction', props.challenge)
}
</script>

<style scoped lang="scss">
.challenge-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border-primary);
  border-radius: var(--radius-lg);
  padding: 24px;
  
  .challenge-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    
    .header-left {
      h2 {
        font-size: 24px;
        font-weight: 700;
        color: var(--text-primary);
        margin-bottom: 12px;
      }
      
      .difficulty {
        display: flex;
        align-items: center;
        gap: 12px;
        
        .difficulty-text {
          font-size: 14px;
          color: var(--text-secondary);
          font-weight: 500;
        }
      }
    }
  }
  
  .challenge-body {
    .issue-tags {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 24px;
      padding: 16px;
      background: var(--bg-tertiary);
      border-radius: var(--radius-md);
      
      .tag-label {
        font-size: 14px;
        font-weight: 600;
        color: var(--text-secondary);
      }
    }
    
    .error-prompt-section {
      margin-bottom: 24px;
      
      .section-header {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
        font-size: 15px;
        font-weight: 600;
        color: var(--text-primary);
        
        .info-icon {
          margin-left: auto;
          color: var(--text-tertiary);
          cursor: pointer;
          
          &:hover {
            color: var(--primary-color);
          }
        }
      }
      
      .prompt-display {
        padding: 20px;
        background: var(--bg-tertiary);
        border: 2px dashed var(--error);
        border-radius: var(--radius-md);
        
        .prompt-content {
          font-size: 15px;
          line-height: 1.8;
          color: var(--text-primary);
          
          :deep(.error-text) {
            color: var(--error);
            font-weight: 500;
            text-decoration: underline wavy var(--error);
          }
        }
      }
    }
    
    .issue-details {
      margin-bottom: 24px;
      
      .collapse-title {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
        font-weight: 500;
      }
      
      .issue-list {
        .issue-item {
          padding: 16px;
          background: var(--bg-tertiary);
          border-radius: var(--radius-md);
          margin-bottom: 12px;
          
          &:last-child {
            margin-bottom: 0;
          }
          
          .issue-header {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 8px;
            
            .issue-title {
              font-size: 14px;
              font-weight: 600;
              color: var(--text-primary);
            }
          }
          
          .issue-description {
            font-size: 13px;
            color: var(--text-secondary);
            line-height: 1.6;
            margin-bottom: 12px;
          }
          
          .issue-example {
            padding: 12px;
            background: var(--bg-primary);
            border-radius: var(--radius-sm);
            font-size: 12px;
            
            strong {
              color: var(--text-secondary);
              margin-right: 8px;
            }
            
            code {
              color: var(--error);
              font-family: monospace;
            }
          }
        }
      }
      
      .hints-list {
        .hint-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 12px;
          margin-bottom: 8px;
          background: var(--bg-tertiary);
          border-radius: var(--radius-md);
          font-size: 13px;
          color: var(--text-secondary);
          
          .el-icon {
            color: var(--success);
            margin-top: 2px;
          }
        }
      }
    }
    
    .best-practice-section {
      margin-bottom: 24px;
      
      .best-practice-content {
        pre {
          margin: 12px 0 0 0;
          padding: 16px;
          background: var(--bg-tertiary);
          border-radius: var(--radius-md);
          font-size: 13px;
          line-height: 1.6;
          color: var(--text-primary);
          white-space: pre-wrap;
          font-family: 'Monaco', 'Menlo', monospace;
        }
      }
    }
  }
  
  .challenge-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 24px;
    border-top: 1px solid var(--border-primary);
  }
}
</style>
