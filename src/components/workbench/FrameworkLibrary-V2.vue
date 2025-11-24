<template>
  <div class="framework-library-v2">
    <el-tabs v-model="activeTab" class="framework-tabs">
      <!-- Tab 1: 基础框架 -->
      <el-tab-pane label="基础框架" name="basic">
        <BasicFrameworks @apply-framework="applyFramework" />
      </el-tab-pane>
      
      <!-- Tab 2: 高级模板 (LangChain风格) -->
      <el-tab-pane label="高级模板" name="advanced">
        <div class="advanced-templates">
          <div class="template-category">
            <h4>🔧 变量模板 (LangChain)</h4>
            <p class="category-desc">使用变量占位符，动态生成提示词</p>
            
            <div class="template-list">
              <div
                v-for="tpl in variableTemplates"
                :key="tpl.id"
                class="template-card"
                @click="applyVariableTemplate(tpl)"
              >
                <div class="template-header">
                  <h5>{{ tpl.name }}</h5>
                  <el-tag size="small" type="primary">{{ tpl.variables.length }}个变量</el-tag>
                </div>
                
                <div class="template-preview">
                  <pre>{{ tpl.template }}</pre>
                </div>
                
                <div class="template-vars">
                  <span class="var-label">变量:</span>
                  <el-tag
                    v-for="v in tpl.variables"
                    :key="v"
                    size="small"
                    effect="plain"
                  >
                    <span>&#123;&#123;{{ v }}&#125;&#125;</span>
                  </el-tag>
                </div>
                
                <el-button type="primary" size="small" style="width: 100%; margin-top: 8px">
                  <el-icon><DocumentAdd /></el-icon>
                  应用模板
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </el-tab-pane>
      
      <!-- Tab 3: Few-Shot库 -->
      <el-tab-pane label="Few-Shot库" name="fewshot">
        <div class="fewshot-library">
          <div class="library-header">
            <el-select v-model="fewshotCategory" placeholder="选择场景" size="small">
              <el-option label="代码生成" value="code" />
              <el-option label="文本分类" value="classification" />
              <el-option label="问答系统" value="qa" />
              <el-option label="文本翻译" value="translation" />
              <el-option label="数据提取" value="extraction" />
            </el-select>
          </div>
          
          <div class="examples-container">
            <h4>{{ getCategoryLabel(fewshotCategory) }} - 示例</h4>
            <p class="examples-desc">选择示例后，将自动生成Few-Shot格式的提示词</p>
            
            <div class="examples-list">
              <div
                v-for="(ex, idx) in currentFewshotExamples"
                :key="idx"
                class="example-item"
                :class="{ selected: selectedExamples.includes(idx) }"
                @click="toggleExample(idx)"
              >
                <div class="example-number">#{{ idx + 1 }}</div>
                <div class="example-content">
                  <div class="example-input">
                    <span class="label">输入:</span>
                    <span class="text">{{ ex.input }}</span>
                  </div>
                  <div class="example-output">
                    <span class="label">输出:</span>
                    <span class="text">{{ ex.output }}</span>
                  </div>
                </div>
                <el-icon v-if="selectedExamples.includes(idx)" class="check-icon">
                  <Select />
                </el-icon>
              </div>
            </div>
            
            <div class="examples-actions">
              <el-button @click="selectedExamples = []" size="small">
                清空选择
              </el-button>
              <el-button
                type="primary"
                @click="insertFewShot"
                :disabled="selectedExamples.length === 0"
                size="small"
              >
                <el-icon><DocumentAdd /></el-icon>
                插入Few-Shot ({{ selectedExamples.length }}个示例)
              </el-button>
            </div>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import BasicFrameworks from './BasicFrameworks.vue'

const emit = defineEmits(['apply-framework'])

const activeTab = ref('basic')
const fewshotCategory = ref('code')
const selectedExamples = ref([])

// LangChain风格的变量模板
const variableTemplates = ref([
  {
    id: 'expert-writer',
    name: '专家写作模板',
    template: `你是一位{{profession}}专家，擅长{{skill}}。

请为{{audience}}创作一篇关于{{topic}}的{{content_type}}，要求：
1. 长度：{{length}}
2. 风格：{{style}}
3. 重点：{{focus_points}}

请确保内容专业、易懂且有价值。`,
    variables: ['profession', 'skill', 'audience', 'topic', 'content_type', 'length', 'style', 'focus_points']
  },
  {
    id: 'code-generator',
    name: '代码生成模板',
    template: `作为一名{{programming_language}}开发专家，请帮我实现以下功能：

功能描述：{{feature_description}}

要求：
- 编程语言：{{programming_language}}
- 代码风格：{{code_style}}
- 性能要求：{{performance_requirement}}
- 错误处理：{{error_handling}}

请提供完整的代码实现和必要的注释。`,
    variables: ['programming_language', 'feature_description', 'code_style', 'performance_requirement', 'error_handling']
  },
  {
    id: 'data-analyst',
    name: '数据分析模板',
    template: `你是一位资深的{{domain}}数据分析师。

请分析以下数据并提供洞察：
数据描述：{{data_description}}
分析维度：{{analysis_dimensions}}
业务目标：{{business_goal}}

输出格式：
1. 数据概览
2. 关键发现
3. 趋势分析
4. 可行性建议`,
    variables: ['domain', 'data_description', 'analysis_dimensions', 'business_goal']
  },
  {
    id: 'customer-support',
    name: '客服对话模板',
    template: `你是{{company_name}}的{{role}}，负责处理{{service_type}}。

客户场景：{{customer_scenario}}
服务标准：{{service_standards}}
可用资源：{{available_resources}}

请提供专业、友善且高效的回复，确保客户满意度。`,
    variables: ['company_name', 'role', 'service_type', 'customer_scenario', 'service_standards', 'available_resources']
  }
])

// Few-Shot示例库
const fewshotExamples = {
  code: [
    {
      input: '编写一个函数计算斐波那契数列的第n项',
      output: `def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)`
    },
    {
      input: '实现一个简单的单例模式',
      output: `class Singleton:
    _instance = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance`
    },
    {
      input: '写一个函数反转字符串',
      output: `def reverse_string(s):
    return s[::-1]`
    }
  ],
  classification: [
    {
      input: '这家餐厅的菜品很美味，服务态度也很好！',
      output: '正面评价'
    },
    {
      input: '等了一个小时才上菜，而且味道一般。',
      output: '负面评价'
    },
    {
      input: '价格适中，环境还不错。',
      output: '中性评价'
    }
  ],
  qa: [
    {
      input: 'Python中如何创建列表？',
      output: '使用方括号[]创建列表，例如：my_list = [1, 2, 3]'
    },
    {
      input: '什么是面向对象编程？',
      output: '面向对象编程（OOP）是一种编程范式，使用"对象"来组织代码，对象包含数据（属性）和操作数据的方法。'
    },
    {
      input: 'Git和GitHub有什么区别？',
      output: 'Git是版本控制系统，GitHub是基于Git的代码托管平台。Git是工具，GitHub是服务。'
    }
  ],
  translation: [
    {
      input: 'Hello, how are you?',
      output: '你好，你好吗？'
    },
    {
      input: 'The weather is nice today.',
      output: '今天天气很好。'
    },
    {
      input: 'Thank you for your help.',
      output: '感谢你的帮助。'
    }
  ],
  extraction: [
    {
      input: '张三，男，28岁，毕业于清华大学计算机系，现就职于阿里巴巴。',
      output: '{"姓名": "张三", "性别": "男", "年龄": 28, "学校": "清华大学", "专业": "计算机", "公司": "阿里巴巴"}'
    },
    {
      input: '本次会议将于2024年3月15日上午10:00在会议室A举行。',
      output: '{"日期": "2024年3月15日", "时间": "上午10:00", "地点": "会议室A"}'
    },
    {
      input: '联系方式：13800138000，邮箱：zhangsan@example.com',
      output: '{"电话": "13800138000", "邮箱": "zhangsan@example.com"}'
    }
  ]
}

const currentFewshotExamples = computed(() => {
  return fewshotExamples[fewshotCategory.value] || []
})

const getCategoryLabel = (category) => {
  const labels = {
    code: '代码生成',
    classification: '文本分类',
    qa: '问答系统',
    translation: '文本翻译',
    extraction: '数据提取'
  }
  return labels[category] || category
}

const toggleExample = (index) => {
  const idx = selectedExamples.value.indexOf(index)
  if (idx > -1) {
    selectedExamples.value.splice(idx, 1)
  } else {
    selectedExamples.value.push(index)
  }
}

const applyFramework = (framework) => {
  emit('apply-framework', framework)
}

const applyVariableTemplate = (template) => {
  ElMessage.success(`已应用${template.name}`)
  emit('apply-framework', {
    name: template.name,
    template: template.template,
    variables: template.variables
  })
}

const insertFewShot = () => {
  const examples = selectedExamples.value
    .sort((a, b) => a - b)
    .map(idx => currentFewshotExamples.value[idx])
  
  const fewshotPrompt = `以下是一些示例，帮助你理解任务：

${examples.map((ex, idx) => `示例${idx + 1}:
输入: ${ex.input}
输出: ${ex.output}`).join('\n\n')}

现在，请处理新的输入：
输入: `
  
  emit('apply-framework', {
    name: `Few-Shot (${getCategoryLabel(fewshotCategory.value)})`,
    template: fewshotPrompt
  })
  
  ElMessage.success(`已插入${examples.length}个Few-Shot示例`)
  selectedExamples.value = []
}
</script>

<style scoped lang="scss">
.framework-library-v2 {
  height: 100%;
  display: flex;
  flex-direction: column;
  
  .framework-tabs {
    height: 100%;
    
    :deep(.el-tabs__content) {
      height: calc(100% - 40px);
      overflow-y: auto;
    }
  }
  
  // 高级模板样式
  .advanced-templates {
    padding: 16px;
    
    .template-category {
      h4 {
        font-size: 16px;
        font-weight: 600;
        color: var(--text-primary);
        margin-bottom: 8px;
      }
      
      .category-desc {
        font-size: 13px;
        color: var(--text-secondary);
        margin-bottom: 16px;
      }
      
      .template-list {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 16px;
        
        .template-card {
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
          
          .template-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 12px;
            
            h5 {
              font-size: 14px;
              font-weight: 600;
              color: var(--text-primary);
              margin: 0;
            }
          }
          
          .template-preview {
            margin-bottom: 12px;
            
            pre {
              font-size: 12px;
              line-height: 1.6;
              color: var(--text-secondary);
              background: rgba(0, 0, 0, 0.3);
              padding: 12px;
              border-radius: 6px;
              overflow-x: auto;
              margin: 0;
              max-height: 150px;
              overflow-y: auto;
            }
          }
          
          .template-vars {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            align-items: center;
            
            .var-label {
              font-size: 12px;
              color: var(--text-tertiary);
            }
          }
        }
      }
    }
  }
  
  // Few-Shot库样式
  .fewshot-library {
    padding: 16px;
    
    .library-header {
      margin-bottom: 16px;
    }
    
    .examples-container {
      h4 {
        font-size: 16px;
        font-weight: 600;
        color: var(--text-primary);
        margin-bottom: 8px;
      }
      
      .examples-desc {
        font-size: 13px;
        color: var(--text-secondary);
        margin-bottom: 16px;
      }
      
      .examples-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
        margin-bottom: 16px;
        
        .example-item {
          padding: 16px;
          background: rgba(255, 255, 255, 0.02);
          border: 2px solid rgba(102, 126, 234, 0.2);
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.3s ease;
          position: relative;
          
          &:hover {
            border-color: rgba(102, 126, 234, 0.4);
            background: rgba(102, 126, 234, 0.05);
          }
          
          &.selected {
            border-color: #667eea;
            background: rgba(102, 126, 234, 0.1);
          }
          
          .example-number {
            position: absolute;
            top: 8px;
            left: 8px;
            width: 24px;
            height: 24px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            font-weight: 600;
            color: white;
          }
          
          .example-content {
            margin-left: 32px;
            
            .example-input,
            .example-output {
              margin-bottom: 8px;
              
              .label {
                font-size: 12px;
                font-weight: 600;
                color: var(--text-tertiary);
                margin-right: 8px;
              }
              
              .text {
                font-size: 13px;
                color: var(--text-primary);
              }
            }
            
            .example-output .text {
              font-family: 'Monaco', monospace;
              background: rgba(0, 0, 0, 0.3);
              padding: 4px 8px;
              border-radius: 4px;
            }
          }
          
          .check-icon {
            position: absolute;
            top: 12px;
            right: 12px;
            font-size: 20px;
            color: #667eea;
          }
        }
      }
      
      .examples-actions {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
      }
    }
  }
}
</style>
