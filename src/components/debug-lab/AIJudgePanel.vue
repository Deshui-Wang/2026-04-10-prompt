<template>
  <div class="ai-judge-panel">
    <div class="panel-header">
      <h3>AI评委团评分</h3>
      <el-tag v-if="overallScore" type="success" size="large" effect="dark">
        综合评分：{{ overallScore }}
      </el-tag>
    </div>
    
    <div class="judges-container">
      <!-- GPT-4 评委 -->
      <div class="judge-card" :class="{ 'is-judging': judges.gpt4.judging }">
        <div class="judge-header">
          <div class="judge-avatar" style="background: linear-gradient(135deg, #10a37f 0%, #1a7f64 100%)">
            <el-icon><ChatDotRound /></el-icon>
          </div>
          <div class="judge-info">
            <h4>GPT-4</h4>
            <p>OpenAI 旗舰模型</p>
          </div>
          <div class="judge-status">
            <el-tag v-if="judges.gpt4.judging" type="warning" effect="plain">
              <el-icon class="is-loading"><Loading /></el-icon>
              评分中...
            </el-tag>
            <el-tag v-else-if="judges.gpt4.score" type="success">
              已完成
            </el-tag>
          </div>
        </div>
        
        <div v-if="judges.gpt4.score" class="judge-result">
          <div class="score-display">
            <div class="score-circle" :class="getScoreLevel(judges.gpt4.score)">
              <span class="score-value">{{ judges.gpt4.score }}</span>
              <span class="score-max">/100</span>
            </div>
          </div>
          
          <div class="score-breakdown">
            <div class="breakdown-item">
              <span class="label">明确性</span>
              <el-progress 
                :percentage="judges.gpt4.breakdown.clarity" 
                :color="getProgressColor(judges.gpt4.breakdown.clarity)"
                :stroke-width="6"
              />
            </div>
            <div class="breakdown-item">
              <span class="label">约束性</span>
              <el-progress 
                :percentage="judges.gpt4.breakdown.constraint" 
                :color="getProgressColor(judges.gpt4.breakdown.constraint)"
                :stroke-width="6"
              />
            </div>
            <div class="breakdown-item">
              <span class="label">引导性</span>
              <el-progress 
                :percentage="judges.gpt4.breakdown.guidance" 
                :color="getProgressColor(judges.gpt4.breakdown.guidance)"
                :stroke-width="6"
              />
            </div>
          </div>
          
          <div class="judge-comment">
            <div class="comment-header">
              <el-icon><ChatLineRound /></el-icon>
              <span>评语</span>
            </div>
            <p>{{ judges.gpt4.comment }}</p>
          </div>
          
          <div class="judge-suggestions">
            <div class="suggestions-header">
              <el-icon><LightBulb /></el-icon>
              <span>改进建议</span>
            </div>
            <ul>
              <li v-for="(suggestion, index) in judges.gpt4.suggestions" :key="index">
                {{ suggestion }}
              </li>
            </ul>
          </div>
        </div>
      </div>
      
      <!-- Claude 评委 -->
      <div class="judge-card" :class="{ 'is-judging': judges.claude.judging }">
        <div class="judge-header">
          <div class="judge-avatar" style="background: linear-gradient(135deg, #e97a5f 0%, #d4604a 100%)">
            <el-icon><Cpu /></el-icon>
          </div>
          <div class="judge-info">
            <h4>Claude 2</h4>
            <p>Anthropic 宪法AI</p>
          </div>
          <div class="judge-status">
            <el-tag v-if="judges.claude.judging" type="warning" effect="plain">
              <el-icon class="is-loading"><Loading /></el-icon>
              评分中...
            </el-tag>
            <el-tag v-else-if="judges.claude.score" type="success">
              已完成
            </el-tag>
          </div>
        </div>
        
        <div v-if="judges.claude.score" class="judge-result">
          <div class="score-display">
            <div class="score-circle" :class="getScoreLevel(judges.claude.score)">
              <span class="score-value">{{ judges.claude.score }}</span>
              <span class="score-max">/100</span>
            </div>
          </div>
          
          <div class="score-breakdown">
            <div class="breakdown-item">
              <span class="label">明确性</span>
              <el-progress 
                :percentage="judges.claude.breakdown.clarity" 
                :color="getProgressColor(judges.claude.breakdown.clarity)"
                :stroke-width="6"
              />
            </div>
            <div class="breakdown-item">
              <span class="label">约束性</span>
              <el-progress 
                :percentage="judges.claude.breakdown.constraint" 
                :color="getProgressColor(judges.claude.breakdown.constraint)"
                :stroke-width="6"
              />
            </div>
            <div class="breakdown-item">
              <span class="label">引导性</span>
              <el-progress 
                :percentage="judges.claude.breakdown.guidance" 
                :color="getProgressColor(judges.claude.breakdown.guidance)"
                :stroke-width="6"
              />
            </div>
          </div>
          
          <div class="judge-comment">
            <div class="comment-header">
              <el-icon><ChatLineRound /></el-icon>
              <span>评语</span>
            </div>
            <p>{{ judges.claude.comment }}</p>
          </div>
          
          <div class="judge-suggestions">
            <div class="suggestions-header">
              <el-icon><LightBulb /></el-icon>
              <span>改进建议</span>
            </div>
            <ul>
              <li v-for="(suggestion, index) in judges.claude.suggestions" :key="index">
                {{ suggestion }}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 综合评分卡片 -->
    <div v-if="overallScore" class="overall-score-card">
      <div class="overall-header">
        <h3>综合评估</h3>
      </div>
      
      <div class="overall-body">
        <div class="score-comparison">
          <div class="comparison-item">
            <span class="model-name">GPT-4</span>
            <div class="score-bar">
              <div class="score-fill" :style="{ width: judges.gpt4.score + '%' }"></div>
            </div>
            <span class="score-text">{{ judges.gpt4.score }}</span>
          </div>
          
          <div class="comparison-item">
            <span class="model-name">Claude 2</span>
            <div class="score-bar">
              <div class="score-fill claude" :style="{ width: judges.claude.score + '%' }"></div>
            </div>
            <span class="score-text">{{ judges.claude.score }}</span>
          </div>
          
          <div class="comparison-item highlight">
            <span class="model-name">综合评分</span>
            <div class="score-bar">
              <div class="score-fill overall" :style="{ width: overallScore + '%' }"></div>
            </div>
            <span class="score-text">{{ overallScore }}</span>
          </div>
        </div>
        
        <div class="achievement-badges">
          <div v-for="badge in achievements" :key="badge.id" class="badge">
            <el-icon :style="{ color: badge.color }"><Medal /></el-icon>
            <span>{{ badge.name }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  correctedPrompt: {
    type: String,
    default: ''
  },
  originalPrompt: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['judging-complete'])

const judges = ref({
  gpt4: {
    judging: false,
    score: null,
    breakdown: { clarity: 0, constraint: 0, guidance: 0 },
    comment: '',
    suggestions: []
  },
  claude: {
    judging: false,
    score: null,
    breakdown: { clarity: 0, constraint: 0, guidance: 0 },
    comment: '',
    suggestions: []
  }
})

const achievements = ref([])

const overallScore = computed(() => {
  if (!judges.value.gpt4.score || !judges.value.claude.score) return null
  return Math.round((judges.value.gpt4.score + judges.value.claude.score) / 2)
})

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

// 开始评分
const startJudging = async () => {
  judges.value.gpt4.judging = true
  judges.value.claude.judging = true
  
  // 模拟GPT-4评分
  await new Promise(resolve => setTimeout(resolve, 2000))
  judges.value.gpt4 = {
    judging: false,
    score: Math.floor(Math.random() * 15) + 80, // 80-95
    breakdown: {
      clarity: Math.floor(Math.random() * 15) + 80,
      constraint: Math.floor(Math.random() * 15) + 75,
      guidance: Math.floor(Math.random() * 15) + 85
    },
    comment: '改进显著！你成功添加了明确的角色定义和具体的任务目标，大幅提升了提示词的清晰度。约束条件也更加完善，能够引导AI生成符合预期的输出。',
    suggestions: [
      '可以进一步细化输出格式要求',
      '考虑添加Few-Shot示例提升准确性',
      '建议明确指定语气和风格'
    ]
  }
  
  // 模拟Claude评分
  await new Promise(resolve => setTimeout(resolve, 1500))
  judges.value.claude = {
    judging: false,
    score: Math.floor(Math.random() * 15) + 82, // 82-97
    breakdown: {
      clarity: Math.floor(Math.random() * 15) + 85,
      constraint: Math.floor(Math.random() * 15) + 80,
      guidance: Math.floor(Math.random() * 15) + 80
    },
    comment: '优秀的修正！结构清晰，逻辑连贯。你很好地解决了原始提示词中缺乏明确性和引导性的问题。特别是添加的角色定义和步骤分解非常专业。',
    suggestions: [
      '输出格式可以更加明确',
      '考虑增加错误处理的说明',
      '可以提供更多上下文背景'
    ]
  }
  
  // 解锁成就
  achievements.value = [
    { id: 1, name: '明确性大师', color: '#10b981' },
    { id: 2, name: '快速学习者', color: '#3b82f6' }
  ]
  
  ElMessage.success('评分完成！')
  
  emit('judging-complete', {
    gpt4: judges.value.gpt4.score,
    claude: judges.value.claude.score,
    overall: overallScore.value
  })
}

// 监听props变化自动开始评分
watch(() => props.correctedPrompt, (newVal) => {
  if (newVal && newVal !== props.originalPrompt) {
    startJudging()
  }
})

defineExpose({
  startJudging
})
</script>

<style scoped lang="scss">
.ai-judge-panel {
  .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
    
    h3 {
      font-size: 20px;
      font-weight: 700;
      color: var(--text-primary);
    }
  }
  
  .judges-container {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 24px;
    margin-bottom: 24px;
    
    .judge-card {
      background: var(--bg-secondary);
      border: 1px solid var(--border-primary);
      border-radius: var(--radius-lg);
      padding: 20px;
      transition: all var(--transition-base);
      
      &.is-judging {
        border-color: var(--warning);
        box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.1);
      }
      
      .judge-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 20px;
        
        .judge-avatar {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 24px;
        }
        
        .judge-info {
          flex: 1;
          
          h4 {
            font-size: 16px;
            font-weight: 600;
            color: var(--text-primary);
            margin-bottom: 4px;
          }
          
          p {
            font-size: 12px;
            color: var(--text-tertiary);
            margin: 0;
          }
        }
      }
      
      .judge-result {
        .score-display {
          display: flex;
          justify-content: center;
          margin-bottom: 20px;
          
          .score-circle {
            width: 100px;
            height: 100px;
            border-radius: 50%;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            
            &.excellent {
              background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            }
            
            &.good {
              background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
            }
            
            &.medium {
              background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
            }
            
            &.poor {
              background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
            }
            
            .score-value {
              font-size: 32px;
              font-weight: 700;
              color: white;
              line-height: 1;
            }
            
            .score-max {
              font-size: 14px;
              color: rgba(255, 255, 255, 0.8);
              margin-top: 4px;
            }
          }
        }
        
        .score-breakdown {
          margin-bottom: 16px;
          
          .breakdown-item {
            margin-bottom: 12px;
            
            &:last-child {
              margin-bottom: 0;
            }
            
            .label {
              display: block;
              font-size: 12px;
              color: var(--text-secondary);
              margin-bottom: 6px;
            }
          }
        }
        
        .judge-comment,
        .judge-suggestions {
          padding: 12px;
          background: var(--bg-tertiary);
          border-radius: var(--radius-md);
          margin-bottom: 12px;
          
          &:last-child {
            margin-bottom: 0;
          }
          
          .comment-header,
          .suggestions-header {
            display: flex;
            align-items: center;
            gap: 6px;
            font-size: 12px;
            font-weight: 600;
            color: var(--text-secondary);
            margin-bottom: 8px;
          }
          
          p {
            font-size: 13px;
            line-height: 1.6;
            color: var(--text-primary);
            margin: 0;
          }
          
          ul {
            margin: 0;
            padding-left: 20px;
            
            li {
              font-size: 12px;
              line-height: 1.8;
              color: var(--text-secondary);
            }
          }
        }
      }
    }
  }
  
  .overall-score-card {
    background: var(--bg-secondary);
    border: 1px solid var(--border-primary);
    border-radius: var(--radius-lg);
    padding: 24px;
    
    .overall-header {
      margin-bottom: 20px;
      
      h3 {
        font-size: 18px;
        font-weight: 600;
        color: var(--text-primary);
      }
    }
    
    .overall-body {
      .score-comparison {
        margin-bottom: 20px;
        
        .comparison-item {
          display: grid;
          grid-template-columns: 100px 1fr 60px;
          align-items: center;
          gap: 16px;
          margin-bottom: 12px;
          
          &.highlight {
            padding-top: 12px;
            border-top: 1px solid var(--border-primary);
            
            .model-name {
              font-weight: 600;
            }
          }
          
          .model-name {
            font-size: 13px;
            color: var(--text-secondary);
          }
          
          .score-bar {
            height: 8px;
            background: var(--bg-tertiary);
            border-radius: 4px;
            overflow: hidden;
            
            .score-fill {
              height: 100%;
              background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
              border-radius: 4px;
              transition: width 0.6s ease;
              
              &.claude {
                background: linear-gradient(90deg, #e97a5f 0%, #d4604a 100%);
              }
              
              &.overall {
                background: linear-gradient(90deg, #10b981 0%, #059669 100%);
              }
            }
          }
          
          .score-text {
            font-size: 16px;
            font-weight: 700;
            color: var(--text-primary);
            text-align: right;
          }
        }
      }
      
      .achievement-badges {
        display: flex;
        gap: 12px;
        padding: 16px;
        background: var(--bg-tertiary);
        border-radius: var(--radius-md);
        
        .badge {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 12px;
          background: var(--bg-secondary);
          border-radius: var(--radius-sm);
          font-size: 13px;
          font-weight: 500;
          color: var(--text-primary);
        }
      }
    }
  }
}
</style>
