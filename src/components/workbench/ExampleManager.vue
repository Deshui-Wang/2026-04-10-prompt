<template>
  <div class="example-manager">
    <div class="manager-header">
      <el-button size="small" type="primary" @click="showAddDialog = true">
        <el-icon><Plus /></el-icon>
        添加示例
      </el-button>
      
      <el-select v-model="filterType" size="small" style="width: 130px">
        <el-option label="全部示例" value="all" />
        <el-option label="Zero-Shot" value="zero-shot" />
        <el-option label="One-Shot" value="one-shot" />
        <el-option label="Few-Shot" value="few-shot" />
      </el-select>
    </div>
    
    <div class="type-description">
      <el-alert :title="getTypeDescription()" type="info" :closable="false" />
    </div>
    
    <el-scrollbar class="examples-scroll">
      <div class="example-list">
        <div v-for="example in filteredExamples" :key="example.id" class="example-card">
          <div class="card-header">
            <el-tag :type="getTypeColor(example.type)" size="small">
              {{ example.type }}
            </el-tag>
            <el-dropdown trigger="click">
              <el-icon class="more-icon"><MoreFilled /></el-icon>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="insertExample(example)">
                    <el-icon><DocumentAdd /></el-icon>
                    插入编辑器
                  </el-dropdown-item>
                  <el-dropdown-item @click="editExample(example)">
                    <el-icon><Edit /></el-icon>
                    编辑
                  </el-dropdown-item>
                  <el-dropdown-item divided @click="deleteExample(example)">
                    <el-icon><Delete /></el-icon>
                    删除
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
          
          <div class="card-body">
            <div class="example-item">
              <div class="item-label">输入 (Input)</div>
              <div class="item-content">{{ example.input }}</div>
            </div>
            
            <div class="example-item">
              <div class="item-label">输出 (Output)</div>
              <div class="item-content">{{ example.output }}</div>
            </div>
            
            <div v-if="example.explanation" class="example-item">
              <div class="item-label">说明</div>
              <div class="item-content explanation">{{ example.explanation }}</div>
            </div>
          </div>
        </div>
      </div>
    </el-scrollbar>
    
    <!-- 添加/编辑示例对话框 -->
    <el-dialog
      v-model="showAddDialog"
      :title="editingExample ? '编辑示例' : '添加示例'"
      width="600px"
    >
      <el-form :model="exampleForm" label-width="80px">
        <el-form-item label="类型">
          <el-radio-group v-model="exampleForm.type">
            <el-radio label="zero-shot">Zero-Shot</el-radio>
            <el-radio label="one-shot">One-Shot</el-radio>
            <el-radio label="few-shot">Few-Shot</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item label="输入">
          <el-input
            v-model="exampleForm.input"
            type="textarea"
            :rows="3"
            placeholder="输入示例..."
          />
        </el-form-item>
        
        <el-form-item label="输出">
          <el-input
            v-model="exampleForm.output"
            type="textarea"
            :rows="3"
            placeholder="期望的输出..."
          />
        </el-form-item>
        
        <el-form-item label="说明">
          <el-input
            v-model="exampleForm.explanation"
            type="textarea"
            :rows="2"
            placeholder="（可选）解释这个示例的作用..."
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="saveExample">
          {{ editingExample ? '保存' : '添加' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const emit = defineEmits(['insert-example'])

const filterType = ref('all')
const showAddDialog = ref(false)
const editingExample = ref(null)

const exampleForm = ref({
  type: 'few-shot',
  input: '',
  output: '',
  explanation: ''
})

const examples = ref([
  {
    id: 1,
    type: 'zero-shot',
    input: '请将以下句子翻译成英文：今天天气很好。',
    output: 'The weather is very nice today.',
    explanation: 'Zero-Shot示例：不需要提供任何参考示例，直接执行任务'
  },
  {
    id: 2,
    type: 'one-shot',
    input: `示例：
输入：苹果
输出：Apple

现在请翻译：香蕉`,
    output: 'Banana',
    explanation: 'One-Shot示例：提供一个参考示例来指导AI理解任务格式'
  },
  {
    id: 3,
    type: 'few-shot',
    input: `示例1：
输入：苹果
输出：Apple

示例2：
输入：香蕉
输出：Banana

示例3：
输入：橙子
输出：Orange

现在请翻译：葡萄`,
    output: 'Grape',
    explanation: 'Few-Shot示例：提供多个示例让AI学习模式和规律'
  },
  {
    id: 4,
    type: 'few-shot',
    input: `请根据以下示例，提取产品的关键特征：

示例1：
产品：iPhone 15 Pro
特征：A17芯片、钛金属边框、动作按钮、4800万像素

示例2：
产品：MacBook Pro
特征：M3 Pro芯片、Liquid Retina XDR显示屏、22小时续航

现在请提取：
产品：AirPods Pro`,
    output: '特征：主动降噪、空间音频、H2芯片、MagSafe充电',
    explanation: 'Few-Shot用于信息提取任务的示例'
  }
])

const filteredExamples = computed(() => {
  if (filterType.value === 'all') {
    return examples.value
  }
  return examples.value.filter(ex => ex.type === filterType.value)
})

const getTypeColor = (type) => {
  const colorMap = {
    'zero-shot': 'info',
    'one-shot': 'warning',
    'few-shot': 'success'
  }
  return colorMap[type] || 'info'
}

const getTypeDescription = () => {
  const descriptions = {
    all: '示例库包含三种类型：Zero-Shot（零样本）、One-Shot（单样本）和Few-Shot（少样本）',
    'zero-shot': 'Zero-Shot：不提供示例，直接描述任务让AI执行。适用于通用任务和AI能力覆盖的场景。',
    'one-shot': 'One-Shot：提供一个示例来演示任务格式。适用于格式规范明确的任务。',
    'few-shot': 'Few-Shot：提供多个示例让AI学习模式。适用于复杂任务和需要AI理解特定模式的场景。'
  }
  return descriptions[filterType.value] || descriptions.all
}

const insertExample = (example) => {
  emit('insert-example', example)
  ElMessage.success('已插入示例到编辑器')
}

const editExample = (example) => {
  editingExample.value = example
  exampleForm.value = { ...example }
  showAddDialog.value = true
}

const deleteExample = (example) => {
  ElMessageBox.confirm(
    '确定要删除这个示例吗？',
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const index = examples.value.findIndex(ex => ex.id === example.id)
    if (index > -1) {
      examples.value.splice(index, 1)
      ElMessage.success('删除成功')
    }
  })
}

const saveExample = () => {
  if (!exampleForm.value.input || !exampleForm.value.output) {
    ElMessage.warning('请填写输入和输出')
    return
  }
  
  if (editingExample.value) {
    // 编辑现有示例
    const index = examples.value.findIndex(ex => ex.id === editingExample.value.id)
    if (index > -1) {
      examples.value[index] = { ...exampleForm.value, id: editingExample.value.id }
      ElMessage.success('保存成功')
    }
  } else {
    // 添加新示例
    examples.value.push({
      ...exampleForm.value,
      id: Date.now()
    })
    ElMessage.success('添加成功')
  }
  
  showAddDialog.value = false
  editingExample.value = null
  exampleForm.value = {
    type: 'few-shot',
    input: '',
    output: '',
    explanation: ''
  }
}
</script>

<style scoped lang="scss">
.example-manager {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 12px;
  
  .manager-header {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 12px;
  }
  
  .type-description {
    margin-bottom: 12px;
    
    :deep(.el-alert) {
      padding: 8px 12px;
      
      .el-alert__title {
        font-size: 12px;
        line-height: 1.5;
      }
    }
  }
  
  .examples-scroll {
    flex: 1;
  }
  
  .example-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
    
    .example-card {
      background: var(--bg-tertiary);
      border: 1px solid var(--border-primary);
      border-radius: var(--radius-md);
      padding: 12px;
      transition: all var(--transition-fast);
      
      &:hover {
        border-color: var(--primary-color);
        box-shadow: 0 2px 8px rgba(99, 102, 241, 0.1);
      }
      
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
        
        .more-icon {
          cursor: pointer;
          padding: 4px;
          border-radius: 4px;
          
          &:hover {
            background: var(--bg-primary);
          }
        }
      }
      
      .card-body {
        .example-item {
          margin-bottom: 10px;
          
          &:last-child {
            margin-bottom: 0;
          }
          
          .item-label {
            font-size: 11px;
            font-weight: 600;
            color: var(--text-tertiary);
            text-transform: uppercase;
            margin-bottom: 4px;
          }
          
          .item-content {
            font-size: 12px;
            line-height: 1.6;
            color: var(--text-secondary);
            padding: 8px;
            background: var(--bg-primary);
            border-radius: 4px;
            white-space: pre-wrap;
            
            &.explanation {
              font-style: italic;
              color: var(--text-tertiary);
            }
          }
        }
      }
    }
  }
}
</style>
