<template>
  <div class="basic-frameworks">
    <div class="library-header">
      <el-input
        v-model="searchText"
        placeholder="搜索框架..."
        size="small"
        clearable
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      
      <el-select v-model="categoryFilter" size="small" placeholder="分类" style="margin-top: 8px">
        <el-option label="全部" value="" />
        <el-option label="结构化" value="structure" />
        <el-option label="推理" value="reasoning" />
        <el-option label="角色扮演" value="role" />
      </el-select>
    </div>
    
    <el-scrollbar class="library-scroll">
      <div class="framework-grid">
        <div
          v-for="framework in filteredFrameworks"
          :key="framework.id"
          class="framework-card"
          @click="selectFramework(framework)"
        >
          <div class="card-header">
            <div class="icon-wrapper" :style="{ background: framework.gradient }">
              <span class="icon-text">{{ framework.icon }}</span>
            </div>
            <el-tag :type="framework.tagType" size="small">{{ framework.category }}</el-tag>
          </div>
          
          <div class="card-body">
            <h4 class="framework-name">{{ framework.name }}</h4>
            <p class="framework-desc">{{ framework.description }}</p>
            
            <div class="framework-meta">
              <span class="difficulty" :class="framework.difficulty">
                {{ getDifficultyText(framework.difficulty) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'

const emit = defineEmits(['apply-framework'])

const searchText = ref('')
const categoryFilter = ref('')

const frameworks = ref([
  {
    id: 'crispe',
    name: 'CRISPE',
    category: '结构化',
    description: '完整的结构化框架，适合复杂任务',
    difficulty: 'medium',
    tagType: 'primary',
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    icon: 'CR',
    template: `# 能力与角色 (Capacity and Role)
你是一位...

# 洞察 (Insight)
背景信息：...

# 陈述 (Statement)
我需要你...

# 个性 (Personality)
请以...的方式回答

# 实验 (Experiment)
可以尝试...`
  },
  {
    id: 'broke',
    name: 'BROKE',
    category: '推理',
    description: '强调背景和推理，适合分析任务',
    difficulty: 'easy',
    tagType: 'success',
    gradient: 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)',
    icon: 'BR',
    template: `# 背景 (Background)
...

# 角色 (Role)
你是...

# 目标 (Objectives)
请帮我...

# 关键结果 (Key Results)
期望得到...

# 演进 (Evolve)
可以根据...调整`
  },
  {
    id: 'ape',
    name: 'APE',
    category: '角色扮演',
    description: '强调行动和个性，适合创意任务',
    difficulty: 'easy',
    tagType: 'warning',
    gradient: 'linear-gradient(135deg, #f6ad55 0%, #ed8936 100%)',
    icon: 'AP',
    template: `# 行动 (Action)
请...

# 目的 (Purpose)
为了...

# 期望 (Expectation)
我希望...`
  },
  {
    id: 'rtf',
    name: 'RTF',
    category: '结构化',
    description: '简洁明了的框架，快速上手',
    difficulty: 'easy',
    tagType: 'info',
    gradient: 'linear-gradient(135deg, #4299e1 0%, #3182ce 100%)',
    icon: 'RT',
    template: `# 角色 (Role)
作为...

# 任务 (Task)
请完成...

# 格式 (Format)
输出格式：...`
  }
])

const filteredFrameworks = computed(() => {
  let result = frameworks.value
  
  if (searchText.value) {
    result = result.filter(f => 
      f.name.toLowerCase().includes(searchText.value.toLowerCase()) ||
      f.description.includes(searchText.value)
    )
  }
  
  if (categoryFilter.value) {
    result = result.filter(f => f.category === categoryFilter.value)
  }
  
  return result
})

const getDifficultyText = (difficulty) => {
  const map = {
    easy: '简单',
    medium: '中等',
    hard: '困难'
  }
  return map[difficulty] || difficulty
}

const selectFramework = (framework) => {
  ElMessage.success(`已应用 ${framework.name} 框架`)
  emit('apply-framework', framework)
}
</script>

<style scoped lang="scss">
.basic-frameworks {
  height: 100%;
  display: flex;
  flex-direction: column;
  
  .library-header {
    padding: 12px;
    flex-shrink: 0;
  }
  
  .library-scroll {
    flex: 1;
    
    .framework-grid {
      padding: 12px;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 12px;
      
      .framework-card {
        padding: 16px;
        background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.03) 100%);
        border: 2px solid rgba(102, 126, 234, 0.2);
        border-radius: 12px;
        cursor: pointer;
        transition: all 0.3s ease;
        
        &:hover {
          border-color: rgba(102, 126, 234, 0.5);
          transform: translateY(-2px);
          box-shadow: 0 8px 16px rgba(102, 126, 234, 0.15);
        }
        
        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          
          .icon-wrapper {
            width: 40px;
            height: 40px;
            border-radius: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            
            .icon-text {
              font-size: 16px;
              font-weight: 700;
              color: white;
            }
          }
        }
        
        .card-body {
          .framework-name {
            font-size: 16px;
            font-weight: 600;
            color: var(--text-primary);
            margin: 0 0 8px 0;
          }
          
          .framework-desc {
            font-size: 13px;
            color: var(--text-secondary);
            line-height: 1.5;
            margin: 0 0 12px 0;
          }
          
          .framework-meta {
            display: flex;
            justify-content: space-between;
            align-items: center;
            
            .difficulty {
              font-size: 12px;
              padding: 2px 8px;
              border-radius: 4px;
              
              &.easy {
                background: rgba(72, 187, 120, 0.2);
                color: #48bb78;
              }
              
              &.medium {
                background: rgba(237, 137, 54, 0.2);
                color: #ed8936;
              }
              
              &.hard {
                background: rgba(245, 101, 101, 0.2);
                color: #f56565;
              }
            }
          }
        }
      }
    }
  }
}
</style>
