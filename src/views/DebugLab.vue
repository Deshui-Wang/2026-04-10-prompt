<template>
  <div class="debug-lab-container">
    <!-- 头部工具栏 -->
    <div class="lab-toolbar">
      <div class="toolbar-left">
        <h2>提示词训练</h2>
        <el-tag type="info">实战挑战</el-tag>
      </div>
      <div class="toolbar-right">
        <el-button @click="refreshChallenge" :icon="Refresh">换一题</el-button>
        <el-button type="primary" @click="saveToRegistry" :icon="FolderAdd">存入资产库</el-button>
        <el-divider direction="vertical" />
        <el-statistic title="今日" :value="todayChallenges" />
        <el-statistic title="连续" :value="streakDays" suffix="天" />
      </div>
    </div>
    
    <!-- 四栏同屏布局 -->
    <div class="lab-content-grid">
      <!-- 第1列：题目区 -->
      <div class="grid-column challenge-column">
        <div class="column-header">
          <h3>📝 挑战题目</h3>
          <el-tag :type="getDifficultyType(currentChallenge.difficulty)" size="small">
            {{ getDifficultyLabel(currentChallenge.difficulty) }}
          </el-tag>
        </div>
        <div class="column-content">
          <div class="error-prompt-display">
            <h4>错误提示词</h4>
            <div class="prompt-box error">
              {{ currentChallenge.errorPrompt }}
            </div>
          </div>
          
          <div class="issues-list">
            <h4>问题类型</h4>
            <el-space wrap>
              <el-tag
                v-for="issue in currentChallenge.issues"
                :key="issue"
                :type="issue.includes('❌') ? 'danger' : 'success'"
                size="large"
              >
                {{ issue }}
              </el-tag>
            </el-space>
          </div>
          
          <el-collapse v-model="activeCollapse">
            <el-collapse-item title="💡 优化提示" name="hints">
              <ul class="hints-list">
                <li v-for="(hint, i) in currentChallenge.hints" :key="i">{{ hint }}</li>
              </ul>
            </el-collapse-item>
            
            <el-collapse-item title="✨ 参考答案" name="answer">
              <div class="prompt-box success">
                {{ currentChallenge.bestPractice }}
              </div>
            </el-collapse-item>
          </el-collapse>
        </div>
      </div>
      
      <!-- 第2列：修正区 -->
      <div class="grid-column correction-column">
        <div class="column-header">
          <h3>✏️ 我的修正</h3>
          <el-button size="small" @click="applyBestPractice">应用参考</el-button>
        </div>
        <div class="column-content">
          <div class="editor-wrapper">
            <el-input
              v-model="correctedPrompt"
              type="textarea"
              :rows="15"
              placeholder="在这里编写你修正后的提示词..."
              class="correction-editor"
            />
          </div>
          
          <div class="real-time-feedback" v-if="correctedPrompt">
            <h4>实时反馈</h4>
            <el-space direction="vertical" :size="8" style="width: 100%">
              <div class="feedback-item" :class="{ checked: hasRoleDefinition }">
                <el-icon><Select v-if="hasRoleDefinition" /><Close v-else /></el-icon>
                <span>角色定义</span>
              </div>
              <div class="feedback-item" :class="{ checked: hasDetailedRequirements }">
                <el-icon><Select v-if="hasDetailedRequirements" /><Close v-else /></el-icon>
                <span>详细要求</span>
              </div>
              <div class="feedback-item" :class="{ checked: hasExamples }">
                <el-icon><Select v-if="hasExamples" /><Close v-else /></el-icon>
                <span>示例说明</span>
              </div>
              <div class="feedback-item" :class="{ checked: hasOutputFormat }">
                <el-icon><Select v-if="hasOutputFormat" /><Close v-else /></el-icon>
                <span>输出格式</span>
              </div>
            </el-space>
          </div>
          
          <div class="submit-area">
            <el-button
              type="primary"
              size="large"
              @click="submitForScoring"
              :disabled="!correctedPrompt"
              :loading="scoring"
              style="width: 100%"
            >
              <el-icon><TrendCharts /></el-icon>
              提交评分
            </el-button>
          </div>
        </div>
      </div>
      
      <!-- 第3列：评分区 -->
      <div class="grid-column scoring-column">
        <div class="column-header">
          <h3>🎯 AI评分</h3>
          <el-tag v-if="scores.overall" type="success" size="large">
            综合: {{ scores.overall }}分
          </el-tag>
        </div>
        <div class="column-content">
          <el-empty v-if="!scores.gpt4 && !scores.claude" description="提交修正后查看评分" :image-size="100" />
          
          <div v-else class="scores-display">
            <!-- GPT-4评分 -->
            <div class="judge-card">
              <div class="judge-header">
                <span class="judge-name">GPT-4</span>
                <el-progress
                  type="circle"
                  :percentage="scores.gpt4"
                  :width="80"
                  :stroke-width="8"
                />
              </div>
              <div class="judge-details">
                <div class="dimension">
                  <span>明确性</span>
                  <el-rate v-model="dimensions.gpt4.clarity" disabled />
                </div>
                <div class="dimension">
                  <span>约束性</span>
                  <el-rate v-model="dimensions.gpt4.constraint" disabled />
                </div>
                <div class="dimension">
                  <span>引导性</span>
                  <el-rate v-model="dimensions.gpt4.guidance" disabled />
                </div>
              </div>
              <div class="judge-comment">
                <p>{{ comments.gpt4 }}</p>
              </div>
            </div>
            
            <!-- Claude评分 -->
            <div class="judge-card">
              <div class="judge-header">
                <span class="judge-name">Claude</span>
                <el-progress
                  type="circle"
                  :percentage="scores.claude"
                  :width="80"
                  :stroke-width="8"
                  color="#8b5cf6"
                />
              </div>
              <div class="judge-details">
                <div class="dimension">
                  <span>明确性</span>
                  <el-rate v-model="dimensions.claude.clarity" disabled />
                </div>
                <div class="dimension">
                  <span>约束性</span>
                  <el-rate v-model="dimensions.claude.constraint" disabled />
                </div>
                <div class="dimension">
                  <span>引导性</span>
                  <el-rate v-model="dimensions.claude.guidance" disabled />
                </div>
              </div>
              <div class="judge-comment">
                <p>{{ comments.claude }}</p>
              </div>
            </div>
            
            <el-divider />
            
            <!-- 改进建议 -->
            <div class="suggestions">
              <h4>改进建议</h4>
              <ul>
                <li v-for="(sug, i) in suggestions" :key="i">{{ sug }}</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 第4列：历史区 -->
      <div class="grid-column history-column">
        <div class="column-header">
          <h3>📊 我的记录</h3>
          <span class="record-count">{{ historyRecords.length }} 次</span>
        </div>
        <div class="column-content">
          <div class="stats-overview">
            <div class="stat-item">
              <div class="stat-value">{{ avgScore }}</div>
              <div class="stat-label">平均分</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ highScoreCount }}</div>
              <div class="stat-label">高分次数</div>
            </div>
          </div>
          
          <el-divider />
          
          <div class="history-list">
            <div
              v-for="record in historyRecords"
              :key="record.id"
              class="history-item"
              @click="viewRecord(record)"
            >
              <div class="item-header">
                <el-tag :type="getScoreType(record.score)" size="small">
                  {{ record.score }}分
                </el-tag>
                <span class="item-time">{{ record.time }}</span>
              </div>
              <div class="item-content">
                <div class="item-prompt">{{ record.correctedPrompt }}</div>
              </div>
              <div class="item-tags">
                <el-tag
                  v-for="tag in record.improvedAspects"
                  :key="tag"
                  size="small"
                  effect="plain"
                >
                  {{ tag }}
                </el-tag>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 侧边栏：错误档案 -->
    <el-drawer
      v-model="showArchive"
      title="错误档案"
      direction="rtl"
      size="500px"
    >
      <ErrorArchive />
    </el-drawer>
    
    <!-- 浮动按钮 -->
    <el-button
      type="primary"
      circle
      class="archive-fab"
      @click="showArchive = true"
    >
      <el-icon><FolderOpened /></el-icon>
    </el-button>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import ErrorArchive from '@/components/debug-lab/ErrorArchive.vue'

// 基础数据
const todayChallenges = ref(3)
const streakDays = ref(7)
const showArchive = ref(false)
const activeCollapse = ref([])

// 当前挑战数据
const currentChallenge = ref({
  id: 1001,
  difficulty: 3,
  issues: ['明确性❌', '约束性❌', '引导性✓'],
  errorPrompt: '写一篇关于人工智能的文章',
  hints: [
    '定义AI的角色，例如"你是一位资深的科技作者"',
    '明确文章的长度要求',
    '指定文章的风格和受众',
    '添加具体的主题要求'
  ],
  bestPractice: `你是一位资深的科技作者，拥有10年的AI领域写作经验。

请撰写一篇1000字的文章，主题为"人工智能的发展趋势"。

要求：
- 语气专业但通俗易懂
- 面向技术爱好者和普通读者
- 包含具体的案例和数据支持
- 结构：引言 + 3个核心观点 + 总结

输出格式：
【标题】
【正文】
【参考资料】`
})

// 修正内容
const correctedPrompt = ref('')

// 评分状态
const scoring = ref(false)
const scores = ref({
  gpt4: 0,
  claude: 0,
  overall: 0
})

const dimensions = ref({
  gpt4: { clarity: 0, constraint: 0, guidance: 0 },
  claude: { clarity: 0, constraint: 0, guidance: 0 }
})

const comments = ref({
  gpt4: '',
  claude: ''
})

const suggestions = ref([])

// 历史记录
const historyRecords = ref([
  {
    id: 1,
    score: 88,
    correctedPrompt: '你是一个专业的文案撰写助手...',
    time: '2小时前',
    improvedAspects: ['明确性', '约束性']
  },
  {
    id: 2,
    score: 75,
    correctedPrompt: '请帮我写一篇关于...',
    time: '昨天',
    improvedAspects: ['引导性']
  }
])

// 实时反馈计算
const hasRoleDefinition = computed(() => {
  const text = correctedPrompt.value.toLowerCase()
  return text.includes('你是') || text.includes('作为') || text.includes('扮演')
})

const hasDetailedRequirements = computed(() => {
  return correctedPrompt.value.length > 50 && 
         (correctedPrompt.value.includes('要求') || 
          correctedPrompt.value.includes('需要') ||
          correctedPrompt.value.includes('请'))
})

const hasExamples = computed(() => {
  return correctedPrompt.value.includes('例如') || 
         correctedPrompt.value.includes('示例') ||
         correctedPrompt.value.includes('比如')
})

const hasOutputFormat = computed(() => {
  return correctedPrompt.value.includes('格式') || 
         correctedPrompt.value.includes('输出') ||
         correctedPrompt.value.includes('结构')
})

// 统计计算
const avgScore = computed(() => {
  if (historyRecords.value.length === 0) return 0
  const sum = historyRecords.value.reduce((acc, r) => acc + r.score, 0)
  return Math.round(sum / historyRecords.value.length)
})

const highScoreCount = computed(() => {
  return historyRecords.value.filter(r => r.score >= 80).length
})

// 方法
const getDifficultyType = (difficulty) => {
  if (difficulty <= 2) return 'success'
  if (difficulty <= 3) return 'warning'
  return 'danger'
}

const getDifficultyLabel = (difficulty) => {
  const labels = ['', '入门', '简单', '中等', '困难', '专家']
  return labels[difficulty] || '未知'
}

const getScoreType = (score) => {
  if (score >= 90) return 'success'
  if (score >= 75) return 'warning'
  return 'danger'
}

const refreshChallenge = () => {
  correctedPrompt.value = ''
  scores.value = { gpt4: 0, claude: 0, overall: 0 }
  dimensions.value = {
    gpt4: { clarity: 0, constraint: 0, guidance: 0 },
    claude: { clarity: 0, constraint: 0, guidance: 0 }
  }
  comments.value = { gpt4: '', claude: '' }
  suggestions.value = []
  todayChallenges.value++
  ElMessage.success('已刷新挑战')
}

const applyBestPractice = () => {
  correctedPrompt.value = currentChallenge.value.bestPractice
  ElMessage.success('已应用参考答案')
}

const submitForScoring = async () => {
  if (!correctedPrompt.value.trim()) {
    ElMessage.warning('请先编写修正内容')
    return
  }
  
  scoring.value = true
  
  // 模拟AI评分
  await new Promise(resolve => setTimeout(resolve, 2000))
  
  const gpt4Score = Math.floor(Math.random() * 20) + 75
  const claudeScore = Math.floor(Math.random() * 20) + 70
  
  scores.value = {
    gpt4: gpt4Score,
    claude: claudeScore,
    overall: Math.round((gpt4Score + claudeScore) / 2)
  }
  
  dimensions.value = {
    gpt4: {
      clarity: Math.floor(Math.random() * 2) + 3,
      constraint: Math.floor(Math.random() * 2) + 4,
      guidance: Math.floor(Math.random() * 2) + 3
    },
    claude: {
      clarity: Math.floor(Math.random() * 2) + 4,
      constraint: Math.floor(Math.random() * 2) + 3,
      guidance: Math.floor(Math.random() * 2) + 4
    }
  }
  
  comments.value = {
    gpt4: '修正后的提示词明确了角色定义，增加了具体要求。建议进一步细化输出格式的描述。',
    claude: '提示词结构清晰，约束条件明确。可以考虑添加更多示例来引导输出风格。'
  }
  
  suggestions.value = [
    '添加具体的评估标准',
    '提供1-2个输出示例',
    '明确目标受众的特征'
  ]
  
  // 保存到历史
  historyRecords.value.unshift({
    id: Date.now(),
    score: scores.value.overall,
    correctedPrompt: correctedPrompt.value.substring(0, 100) + '...',
    time: '刚刚',
    improvedAspects: ['明确性', '约束性']
  })
  
  scoring.value = false
  ElMessage.success(`评分完成！综合得分：${scores.value.overall}分`)
}

const saveToRegistry = () => {
  if (!correctedPrompt.value) {
    ElMessage.warning('请先编写修正内容')
    return
  }
  
  ElMessage.success('已保存到资产库')
}

const viewRecord = (record) => {
  ElMessage.info(`查看记录：${record.id}`)
}
</script>

<style scoped lang="scss">
.debug-lab-container {
  padding: 32px;
  min-height: 100%;
  position: relative;
  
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
    
    .header-right {
      display: flex;
      gap: 32px;
    }
  }
  
  .lab-content {
    :deep(.el-steps) {
      margin-bottom: 32px;
    }
    
    .step-content {
      .step-panel {
        animation: fadeIn 0.3s ease;
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      }
      
      .step-actions,
      .completion-actions {
        display: flex;
        justify-content: center;
        gap: 16px;
        margin-top: 24px;
        padding-top: 24px;
        border-top: 1px solid var(--border-primary);
      }
    }
  }
  
  .archive-fab {
    position: fixed;
    bottom: 32px;
    right: 32px;
    width: 56px;
    height: 56px;
    font-size: 24px;
    box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
    z-index: 100;
    
    &:hover {
      transform: scale(1.1);
    }
  }
}
</style>
