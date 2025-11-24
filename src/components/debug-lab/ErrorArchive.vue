<template>
  <div class="error-archive">
    <div class="archive-header">
      <h3>我的修正档案</h3>
      <el-select v-model="filterType" size="small" style="width: 150px">
        <el-option label="全部记录" value="all" />
        <el-option label="明确性" value="clarity" />
        <el-option label="约束性" value="constraint" />
        <el-option label="引导性" value="guidance" />
      </el-select>
    </div>
    
    <!-- 统计概览 -->
    <div class="stats-overview">
      <div class="stat-card">
        <div class="stat-value">{{ archive.length }}</div>
        <div class="stat-label">总挑战数</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ averageScore }}</div>
        <div class="stat-label">平均评分</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ highScoreCount }}</div>
        <div class="stat-label">高分次数</div>
      </div>
    </div>
    
    <!-- 记录列表 -->
    <div class="archive-list">
      <div v-for="record in filteredArchive" :key="record.id" class="archive-item" @click="viewRecord(record)">
        <div class="item-header">
          <span class="record-id">#{{ record.id }}</span>
          <el-tag :type="getIssueTagType(record.type)" size="small">
            {{ getIssueLabel(record.type) }}
          </el-tag>
          <span class="record-date">{{ record.date }}</span>
        </div>
        
        <div class="item-body">
          <div class="score-display">
            <el-progress
              type="dashboard"
              :percentage="record.score"
              :color="getProgressColor(record.score)"
              :width="60"
            >
              <template #default="{ percentage }">
                <span class="percentage-value">{{ percentage }}</span>
              </template>
            </el-progress>
          </div>
          
          <div class="record-content">
            <div class="prompt-preview">
              <strong>修正内容：</strong>
              <p>{{ truncate(record.correctedPrompt, 100) }}</p>
            </div>
            <div class="improvements">
              <el-tag
                v-for="(imp, index) in record.improvements"
                :key="index"
                size="small"
                effect="plain"
              >
                {{ imp }}
              </el-tag>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const filterType = ref('all')

const archive = ref([
  {
    id: 1,
    type: 'clarity',
    date: '2024-01-15',
    score: 88,
    correctedPrompt: '你是一位资深的技术文章撰写专家，请帮我写一篇1000字关于AI发展趋势的文章...',
    improvements: ['添加角色定义', '明确字数要求', '指定主题']
  },
  {
    id: 2,
    type: 'constraint',
    date: '2024-01-14',
    score: 85,
    correctedPrompt: '作为一名数据分析师，请分析以下数据并以JSON格式输出结果...',
    improvements: ['指定输出格式', '添加角色定义']
  }
])

const filteredArchive = computed(() => {
  if (filterType.value === 'all') return archive.value
  return archive.value.filter(r => r.type === filterType.value)
})

const averageScore = computed(() => {
  if (archive.value.length === 0) return 0
  const sum = archive.value.reduce((acc, r) => acc + r.score, 0)
  return Math.round(sum / archive.value.length)
})

const highScoreCount = computed(() => {
  return archive.value.filter(r => r.score >= 85).length
})

const getIssueTagType = (type) => {
  const map = { clarity: 'danger', constraint: 'warning', guidance: 'info' }
  return map[type] || 'info'
}

const getIssueLabel = (type) => {
  const map = { clarity: '明确性', constraint: '约束性', guidance: '引导性' }
  return map[type] || type
}

const getProgressColor = (score) => {
  if (score >= 85) return '#10b981'
  if (score >= 70) return '#3b82f6'
  return '#f59e0b'
}

const truncate = (text, length) => {
  return text.length > length ? text.substring(0, length) + '...' : text
}

const viewRecord = (record) => {
  // 查看详情逻辑
}
</script>

<style scoped lang="scss">
.error-archive {
  .archive-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    h3 {
      font-size: 18px;
      font-weight: 600;
      color: var(--text-primary);
    }
  }
  
  .stats-overview {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    margin-bottom: 20px;
    
    .stat-card {
      padding: 16px;
      background: var(--bg-tertiary);
      border-radius: var(--radius-md);
      text-align: center;
      
      .stat-value {
        font-size: 32px;
        font-weight: 700;
        color: var(--primary-color);
        margin-bottom: 8px;
      }
      
      .stat-label {
        font-size: 12px;
        color: var(--text-tertiary);
      }
    }
  }
  
  .archive-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
    
    .archive-item {
      padding: 16px;
      background: var(--bg-secondary);
      border: 1px solid var(--border-primary);
      border-radius: var(--radius-md);
      cursor: pointer;
      transition: all var(--transition-fast);
      
      &:hover {
        border-color: var(--primary-color);
      }
      
      .item-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 12px;
        
        .record-id {
          font-weight: 600;
          color: var(--text-primary);
        }
        
        .record-date {
          margin-left: auto;
          font-size: 12px;
          color: var(--text-tertiary);
        }
      }
      
      .item-body {
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 16px;
        
        .record-content {
          .prompt-preview {
            margin-bottom: 12px;
            
            strong {
              font-size: 12px;
              color: var(--text-secondary);
            }
            
            p {
              font-size: 13px;
              color: var(--text-primary);
              line-height: 1.6;
              margin: 4px 0 0 0;
            }
          }
          
          .improvements {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
          }
        }
      }
    }
  }
}
</style>
