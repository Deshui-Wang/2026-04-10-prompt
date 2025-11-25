<template>
  <el-card class="left-home-card" shadow="hover">
    <div class="left-home-container">
      <!-- 标题 -->
      <div class="section-header">
        <h3 class="section-title">工作参照</h3>
      </div>
      
      <!-- Tab 切换 -->
      <div class="tab-section">
        <el-tabs v-model="activeTab" @tab-change="handleTabChange">
          <el-tab-pane label="按框架" name="framework">
          <div class="framework-content">
            <!-- 框架子标签 -->
            <el-tabs v-model="activeFrameworkTab" type="card" class="framework-sub-tabs">
              <el-tab-pane label="基础框架" name="basic">
                <div class="framework-list">
                  <el-card
                    v-for="framework in basicFrameworks"
                    :key="framework.id"
                    class="framework-card"
                    shadow="hover"
                    @click="handleSelectFramework(framework)"
                  >
                    <div class="framework-card-content">
                      <div class="framework-icon" :style="{ backgroundColor: framework.iconColor }">
                        <span class="icon-text">{{ framework.abbreviation }}</span>
                      </div>
                      <div class="framework-info">
                        <div class="framework-header">
                          <h4 class="framework-name">{{ framework.name }}</h4>
                          <el-tag
                            :type="getDifficultyType(framework.difficulty)"
                            size="small"
                            class="difficulty-tag"
                          >
                            {{ framework.difficulty }}
                          </el-tag>
                        </div>
                        <p class="framework-description">{{ framework.description }}</p>
                        <div class="framework-footer">
                          <el-tag
                            :type="getCategoryType(framework.category)"
                            size="small"
                            effect="plain"
                            class="category-tag"
                            :style="{ borderColor: getCategoryBorderColor(framework.category) }"
                          >
                            {{ framework.category }}
                          </el-tag>
                        </div>
                      </div>
                    </div>
                  </el-card>
                </div>
              </el-tab-pane>
              <el-tab-pane label="高级框架" name="advanced">
                <div class="template-list">
                  <el-card
                    v-for="template in advancedTemplates"
                    :key="template.id"
                    class="template-card"
                    shadow="hover"
                  >
                    <div class="template-header">
                      <h4 class="template-title">{{ template.title }}</h4>
                      <span class="variable-count">{{ template.variableCount }}个变量</span>
                    </div>
                    <div class="template-content">
                      <div class="template-prompt">
                        <pre>{{ template.prompt }}</pre>
                      </div>
                      <div class="template-variables">
                        <el-tag
                          v-for="variable in template.variables"
                          :key="variable"
                          class="variable-tag"
                          size="small"
                          effect="plain"
                        >
                          {{ variable }}
                        </el-tag>
                      </div>
                    </div>
                    <div class="template-footer">
                      <el-button
                        type="primary"
                        class="apply-button"
                        @click="handleApplyTemplate(template)"
                      >
                        应用模板
                      </el-button>
                    </div>
                  </el-card>
                </div>
              </el-tab-pane>
              <el-tab-pane label="Few-Shot" name="fewshot">
                <div class="fewshot-content">
                  <!-- 类型选择下拉菜单 -->
                  <div class="fewshot-header">
                    <el-select
                      v-model="selectedFewShotType"
                      placeholder="请选择类型"
                      class="fewshot-type-select"
                      @change="handleFewShotTypeChange"
                    >
                      <el-option
                        v-for="type in fewShotTypes"
                        :key="type.value"
                        :label="type.label"
                        :value="type.value"
                      />
                    </el-select>
                    <h3 class="fewshot-title">{{ currentFewShotTypeLabel }} - 示例</h3>
                    <p class="fewshot-description">选择示例后,将自动生成Few-Shot格式的提示词</p>
                  </div>
                  
                  <!-- 示例列表 -->
                  <div class="fewshot-examples">
                    <el-card
                      v-for="(example, index) in currentFewShotExamples"
                      :key="index"
                      class="fewshot-example-card"
                      :class="{ 'is-selected': selectedExamples.includes(index) }"
                      shadow="hover"
                      @click="toggleExample(index)"
                    >
                      <div class="example-number">{{ index + 1 }}</div>
                      <div class="example-content-wrapper">
                        <div class="example-input">
                          <span class="example-label">输入:</span>
                          <div class="example-text">{{ example.input }}</div>
                        </div>
                        <div class="example-output">
                          <span class="example-label">输出:</span>
                          <div class="example-text" :class="getOutputClass(selectedFewShotType)">
                            <pre v-if="selectedFewShotType === 'code-generation' || selectedFewShotType === 'data-extraction'">{{ example.output }}</pre>
                            <el-tag v-else-if="selectedFewShotType === 'text-generation'" type="info" effect="dark">
                              {{ example.output }}
                            </el-tag>
                            <span v-else>{{ example.output }}</span>
                          </div>
                        </div>
                      </div>
                      <el-icon v-if="selectedExamples.includes(index)" class="check-icon">
                        <Check />
                      </el-icon>
                    </el-card>
                  </div>
                  
                  <!-- 底部操作按钮 -->
                  <div class="fewshot-footer">
                    <el-button
                      class="clear-button"
                      @click="clearSelection"
                    >
                      清空选择
                    </el-button>
                    <el-button
                      type="primary"
                      class="insert-button"
                      @click="handleInsertFewShot"
                    >
                      <el-icon><DocumentCopy /></el-icon>
                      插入Few-Shot ({{ selectedExamples.length }}个示例)
                    </el-button>
                  </div>
                </div>
              </el-tab-pane>
            </el-tabs>
          </div>
        </el-tab-pane>
        <el-tab-pane label="按示例" name="example">
          <div class="examples-section">
            <!-- 顶部操作栏 -->
            <div class="examples-header">
              <el-button type="primary" :icon="Plus" @click="handleAddExample">
                添加示例
              </el-button>
              <el-select
                v-model="selectedExampleFilter"
                placeholder="全部示例"
                class="example-filter-select"
                clearable
              >
                <el-option label="全部示例" value="all" />
                <el-option label="Zero-Shot" value="zero-shot" />
                <el-option label="One-Shot" value="one-shot" />
                <el-option label="Few-Shot" value="few-shot" />
              </el-select>
            </div>

            <!-- 说明文字 -->
            <div class="examples-intro">
              <p>示例库包含三种类型: Zero-Shot (零样本)、One-Shot (单样本) 和 Few-Shot (少样本)</p>
            </div>

            <!-- 示例类型展示 -->
            <div class="example-types-container">
              <!-- Zero-Shot 示例 -->
              <el-card class="example-type-card zero-shot-card" shadow="hover">
                <div class="example-type-header">
                  <el-tag class="example-type-tag zero-shot-tag" size="large">zero-shot</el-tag>
                </div>
                <div class="example-type-content">
                  <div class="example-io-section">
                    <div class="example-io-label">输入 (INPUT)</div>
                    <div class="example-io-content">
                      {{ zeroShotExample.input }}
                    </div>
                  </div>
                  <div class="example-io-section">
                    <div class="example-io-label">输出 (OUTPUT)</div>
                    <div class="example-io-content">
                      {{ zeroShotExample.output }}
                    </div>
                  </div>
                  <div class="example-description">
                    <div class="description-label">说明</div>
                    <div class="description-content">
                      Zero-Shot示例: 不需要提供任何参考示例,直接执行任务
                    </div>
                  </div>
                </div>
              </el-card>

              <!-- One-Shot 示例 -->
              <el-card class="example-type-card one-shot-card" shadow="hover">
                <div class="example-type-header">
                  <el-tag class="example-type-tag one-shot-tag" size="large" type="warning">one-shot</el-tag>
                </div>
                <div class="example-type-content">
                  <div class="example-io-section">
                    <div class="example-io-label">输入 (INPUT)</div>
                    <div class="example-io-content">
                      <div class="example-reference">示例: 输入: {{ oneShotExample.reference.input }} 输出: {{ oneShotExample.reference.output }}</div>
                      <div class="example-task">现在请翻译: {{ oneShotExample.task }}</div>
                    </div>
                  </div>
                  <div class="example-io-section">
                    <div class="example-io-label">输出 (OUTPUT)</div>
                    <div class="example-io-content">
                      {{ oneShotExample.output }}
                    </div>
                  </div>
                  <div class="example-description">
                    <div class="description-label">说明</div>
                    <div class="description-content">
                      One-Shot示例: 提供一个参考示例来指导AI理解任务格式
                    </div>
                  </div>
                </div>
              </el-card>

              <!-- Few-Shot 示例 -->
              <el-card class="example-type-card few-shot-card" shadow="hover">
                <div class="example-type-header">
                  <el-tag class="example-type-tag few-shot-tag" size="large" type="success">few-shot</el-tag>
                </div>
                <div class="example-type-content">
                  <div class="example-io-section">
                    <div class="example-io-label">输入 (INPUT)</div>
                    <div class="example-io-content">
                      <div
                        v-for="(ref, index) in fewShotExample.references"
                        :key="index"
                        class="example-reference"
                      >
                        示例{{ index + 1 }}: 输入: {{ ref.input }} 输出: {{ ref.output }}
                      </div>
                      <div class="example-task">现在请翻译: {{ fewShotExample.task }}</div>
                    </div>
                  </div>
                  <div class="example-io-section">
                    <div class="example-io-label">输出 (OUTPUT)</div>
                    <div class="example-io-content">
                      {{ fewShotExample.output }}
                    </div>
                  </div>
                  <div class="example-description">
                    <div class="description-label">说明</div>
                    <div class="description-content">
                      Few-Shot示例: 提供多个示例让AI学习模式和规律
                    </div>
                  </div>
                </div>
              </el-card>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 添加示例弹层 -->
    <el-dialog
      v-model="addExampleDialogVisible"
      title="添加示例"
      width="600px"
      :close-on-click-modal="false"
      class="add-example-dialog"
    >
      <div class="add-example-form">
        <!-- 类型选择 -->
        <div class="form-section">
          <label class="form-label">类型</label>
          <el-radio-group v-model="newExample.type" class="type-radio-group">
            <el-radio label="zero-shot">Zero-Shot</el-radio>
            <el-radio label="one-shot">One-Shot</el-radio>
            <el-radio label="few-shot">Few-Shot</el-radio>
          </el-radio-group>
        </div>

        <!-- 输入 -->
        <div class="form-section">
          <label class="form-label">输入</label>
          <el-input
            v-model="newExample.input"
            type="textarea"
            :rows="4"
            placeholder="输入示例..."
            class="form-textarea"
          />
        </div>

        <!-- 输出 -->
        <div class="form-section">
          <label class="form-label">输出</label>
          <el-input
            v-model="newExample.output"
            type="textarea"
            :rows="4"
            placeholder="期望的输出..."
            class="form-textarea"
          />
        </div>

        <!-- 说明 -->
        <div class="form-section">
          <label class="form-label">说明</label>
          <el-input
            v-model="newExample.description"
            type="textarea"
            :rows="3"
            placeholder="(可选)解释这个示例的作用..."
            class="form-textarea"
          />
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleCancelAddExample">取消</el-button>
          <el-button type="primary" @click="handleConfirmAddExample">添加</el-button>
        </div>
      </template>
    </el-dialog>
    </div>
  </el-card>
</template>

<script setup>
import { ref, computed } from 'vue';
import { Picture, ChatDotRound, Check, DocumentCopy, Plus } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

const emit = defineEmits(['select-example', 'select-framework']);

// Tab 状态
const activeTab = ref('framework');
const activeFrameworkTab = ref('basic');

// 示例相关状态
const selectedExampleFilter = ref('all');

// 示例数据
const zeroShotExample = ref({
  input: '请将以下句子翻译成英文: 今天天气很好。',
  output: 'The weather is very nice today.'
});

const oneShotExample = ref({
  reference: {
    input: '苹果 (Apple)',
    output: 'Apple'
  },
  task: '香蕉',
  output: 'Banana'
});

const fewShotExample = ref({
  references: [
    { input: '苹果 (Apple)', output: 'Apple' },
    { input: '香蕉 (Banana)', output: 'Banana' },
    { input: '橙子 (Orange)', output: 'Orange' }
  ],
  task: '葡萄',
  output: 'Grape'
});

// Few-Shot 相关状态
const selectedFewShotType = ref('code-generation');
const selectedExamples = ref([]);

// Few-Shot 类型选项
const fewShotTypes = ref([
  { label: '代码生成', value: 'code-generation' },
  { label: '文本生成', value: 'text-generation' },
  { label: '问答系统', value: 'qa-system' },
  { label: '文本翻译', value: 'text-translation' },
  { label: '数据抓取', value: 'data-extraction' }
]);

// 当前类型的标签
const currentFewShotTypeLabel = computed(() => {
  const type = fewShotTypes.value.find(t => t.value === selectedFewShotType.value);
  return type ? type.label : '';
});

// Few-Shot 示例数据
const fewShotExamples = ref({
  'code-generation': [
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
  'text-generation': [
    {
      input: '这家餐厅的菜品很美味,服务态度也很好!',
      output: '正面评价'
    },
    {
      input: '等了一个小时才上菜,而且味道一般。',
      output: '负面评价'
    },
    {
      input: '价格适中,环境还不错。',
      output: '中性评价'
    }
  ],
  'qa-system': [
    {
      input: 'Python中如何创建列表?',
      output: '使用方括号[]创建列表, 例如: my_list = [1, 2, 3]'
    },
    {
      input: '什么是面向对象编程?',
      output: '面向对象编程(OOP)是一种编程范式, 使用"对象"来组织代码, 对象包含数据(属性)和操作数据的方法。'
    },
    {
      input: 'Git和GitHub有什么区别?',
      output: 'Git是版本控制系统, GitHub是基于Git的代码托管平台。Git是工具, GitHub是服务。'
    }
  ],
  'text-translation': [
    {
      input: 'Hello, how are you?',
      output: '你好, 你好吗?'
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
  'data-extraction': [
    {
      input: '从以下文本中提取姓名、邮箱和电话: 联系人: 张三, 邮箱: zhangsan@example.com, 电话: 13800138000',
      output: '姓名: 张三\n邮箱: zhangsan@example.com\n电话: 13800138000'
    },
    {
      input: '提取产品信息: 产品名称: iPhone 15, 价格: 5999元, 库存: 100台',
      output: '产品名称: iPhone 15\n价格: 5999元\n库存: 100台'
    },
    {
      input: '从订单文本中提取订单号和金额: 订单号: ORD20240101001, 总金额: 1288.50元',
      output: '订单号: ORD20240101001\n总金额: 1288.50元'
    }
  ]
});

// 当前类型的示例
const currentFewShotExamples = computed(() => {
  return fewShotExamples.value[selectedFewShotType.value] || [];
});

// 基础框架数据
const basicFrameworks = ref([
  {
    id: 'crispe',
    name: 'CRISPE',
    abbreviation: 'CR',
    description: '完整的结构化框架, 适合复杂任务',
    difficulty: '中等',
    category: '结构化',
    iconColor: '#9c27b0'
  },
  {
    id: 'broke',
    name: 'BROKE',
    abbreviation: 'BR',
    description: '强调背景和推理, 适合分析任务',
    difficulty: '简单',
    category: '推理',
    iconColor: '#4caf50'
  },
  {
    id: 'ape',
    name: 'APE',
    abbreviation: 'AP',
    description: '强调行动和个性, 适合创意任务',
    difficulty: '简单',
    category: '角色扮演',
    iconColor: '#ff9800'
  },
  {
    id: 'rtf',
    name: 'RTF',
    abbreviation: 'RT',
    description: '简洁明了的框架, 快速上手',
    difficulty: '简单',
    category: '结构化',
    iconColor: '#2196f3'
  }
]);

// 高级框架模板数据
const advancedTemplates = ref([
  {
    id: 'expert-writing',
    title: '专家写作模板',
    variableCount: 8,
    prompt: `你是一位{{profession}}专家,擅长{{skill}}。
请为{{audience}}创作一篇关于{{topic}}的{{content_type}}。
1. 长度: {{length}}
2. 风格: {{style}}
3. 重点: {{focus_points}}`,
    variables: ['{{profession}}', '{{skill}}', '{{audience}}', '{{topic}}', '{{content_type}}', '{{length}}', '{{style}}', '{{focus_points}}']
  },
  {
    id: 'code-generation',
    title: '代码生成模板',
    variableCount: 5,
    prompt: `作为一名{{programming_language}}开发者，请根据以下功能描述生成代码。
功能描述: {{feature_description}}
要求:
- 编程语言: {{programming_language}}
- 代码风格: {{code_style}}
- 性能要求: {{performance_requirement}}
- 错误处理: {{error_handling}}`,
    variables: ['{{programming_language}}', '{{feature_description}}', '{{code_style}}', '{{performance_requirement}}', '{{error_handling}}']
  },
  {
    id: 'data-analysis',
    title: '数据分析模板',
    variableCount: 4,
    prompt: `你是一位资深的{{domain}}数据分析师。
请分析以下数据并提供洞察:
数据描述: {{data_description}}
分析维度: {{analysis_dimensions}}
业务目标: {{business_goal}}`,
    variables: ['{{domain}}', '{{data_description}}', '{{analysis_dimensions}}', '{{business_goal}}']
  },
  {
    id: 'customer-service',
    title: '客服对话模板',
    variableCount: 6,
    prompt: `你是{{company_name}}的{{role}}，负责{{service_type}}。
客户场景: {{customer_scenario}}
服务标准: {{service_standards}}
可用资源: {{available_resources}}
请提供专业、友善且高效的回复,确保客户满意。`,
    variables: ['{{company_name}}', '{{role}}', '{{service_type}}', '{{customer_scenario}}', '{{service_standards}}', '{{available_resources}}']
  }
]);

// Tab 切换处理
const handleTabChange = (tabName) => {
  // 可以在这里添加切换逻辑
};

// 选择框架
const handleSelectFramework = (framework) => {
  emit('select-framework', framework);
  ElMessage.success(`已选择框架: ${framework.name}`);
};

// 应用模板
const handleApplyTemplate = (template) => {
  emit('select-framework', {
    id: template.id,
    name: template.title,
    type: 'template',
    prompt: template.prompt,
    variables: template.variables
  });
  ElMessage.success(`已应用模板: ${template.title}`);
};

// 选择示例
const handleSelectExample = (type) => {
  emit('select-example', type);
};

// 添加示例弹层相关状态
const addExampleDialogVisible = ref(false);
const newExample = ref({
  type: 'few-shot',
  input: '',
  output: '',
  description: ''
});

// 打开添加示例弹层
const handleAddExample = () => {
  // 重置表单
  newExample.value = {
    type: 'few-shot',
    input: '',
    output: '',
    description: ''
  };
  addExampleDialogVisible.value = true;
};

// 取消添加示例
const handleCancelAddExample = () => {
  addExampleDialogVisible.value = false;
};

// 确认添加示例
const handleConfirmAddExample = () => {
  // 表单验证
  if (!newExample.value.input.trim()) {
    ElMessage.warning('请输入示例输入内容');
    return;
  }
  if (!newExample.value.output.trim()) {
    ElMessage.warning('请输入期望的输出内容');
    return;
  }

  // 这里可以添加保存示例的逻辑
  // 例如：保存到本地存储、发送到服务器等
  console.log('添加示例:', newExample.value);
  
  ElMessage.success('示例添加成功');
  addExampleDialogVisible.value = false;
  
  // 重置表单
  newExample.value = {
    type: 'few-shot',
    input: '',
    output: '',
    description: ''
  };
};

// 获取难度标签类型
const getDifficultyType = (difficulty) => {
  const typeMap = {
    '简单': 'success',
    '中等': 'warning',
    '困难': 'danger'
  };
  return typeMap[difficulty] || 'info';
};

// 获取分类标签类型和样式
const getCategoryType = (category) => {
  const typeMap = {
    '结构化': 'primary',
    '推理': 'success',
    '角色扮演': 'warning'
  };
  return typeMap[category] || 'info';
};

// 获取分类标签边框颜色
const getCategoryBorderColor = (category) => {
  const colorMap = {
    '结构化': '#409eff',
    '推理': '#67c23a',
    '角色扮演': '#e6a23c'
  };
  return colorMap[category] || '#909399';
};

// Few-Shot 相关方法
const handleFewShotTypeChange = () => {
  selectedExamples.value = [];
};

const toggleExample = (index) => {
  const idx = selectedExamples.value.indexOf(index);
  if (idx > -1) {
    selectedExamples.value.splice(idx, 1);
  } else {
    selectedExamples.value.push(index);
  }
};

const clearSelection = () => {
  selectedExamples.value = [];
};

const handleInsertFewShot = () => {
  if (selectedExamples.value.length === 0) {
    ElMessage.warning('请至少选择一个示例');
    return;
  }
  
  const selectedData = selectedExamples.value.map(idx => currentFewShotExamples.value[idx]);
  emit('select-framework', {
    id: `fewshot-${selectedFewShotType.value}`,
    name: `${currentFewShotTypeLabel.value} - Few-Shot`,
    type: 'fewshot',
    examples: selectedData,
    count: selectedExamples.value.length
  });
  ElMessage.success(`已插入 ${selectedExamples.value.length} 个Few-Shot示例`);
};

const getOutputClass = (type) => {
  if (type === 'code-generation' || type === 'data-extraction') {
    return 'code-output';
  }
  return '';
};
</script>

<style scoped>
/* 左侧区域外框卡片 */
.left-home-card {
  height: 100%;
  border-radius: 16px;
  overflow: auto;
  display: flex;
  flex-direction: column;
}

.left-home-card :deep(.el-card__body) {
  padding: 24px;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: auto;
}

.left-home-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 标题区域 */
.section-header {
  margin-bottom: 20px;
  flex-shrink: 0;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

/* Tab 区域 */
.tab-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.tab-section :deep(.el-tabs) {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.tab-section :deep(.el-tabs__content) {
  flex: 1;
  min-height: 0;
  height: 100%;
  overflow: hidden;
}

.tab-section :deep(.el-tab-pane) {
  height: 100%;
  overflow: hidden;
}

.tab-section :deep(.el-tabs__header) {
  margin-bottom: 20px;
  flex-shrink: 0;
}

.tab-section :deep(.el-tabs__item) {
  font-size: 15px;
  font-weight: 500;
  padding: 0 20px;
}

/* 框架内容区域 */
.framework-content {
  margin-top: 8px;
  height: 100%;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.framework-sub-tabs {
  margin-bottom: 16px;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}

.framework-sub-tabs :deep(.el-tabs__content) {
  flex: 1;
  min-height: 0;
  overflow: hiddaen;
}

.framework-sub-tabs :deep(.el-tab-pane) {
  flex: 1;
  height: 100%;
  overflow: auto;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.framework-sub-tabs :deep(.el-tabs__header) {
  margin-bottom: 16px;
  flex-shrink: 0;
}

.framework-sub-tabs :deep(.el-tabs__item) {
  font-size: 14px;
  padding: 0 16px;
}

/* 框架列表 */
.framework-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 100%;
  overflow-y: auto;
  padding-right: 8px;
}

.framework-card {
  cursor: pointer;
  transition: all 0.3s;
  border-radius: 12px;
  border: 1px solid #ebeef5;
}

.framework-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  border-color: #409eff;
}

.framework-card :deep(.el-card__body) {
  padding: 20px;
}

.framework-card-content {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.framework-icon {
  width: 56px;
  height: 56px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.framework-icon .icon-text {
  font-size: 20px;
  font-weight: 700;
  color: #ffffff;
  line-height: 1;
}

.framework-info {
  flex: 1;
  min-width: 0;
}

.framework-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  gap: 12px;
}

.framework-name {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0;
  flex: 1;
}

.difficulty-tag {
  flex-shrink: 0;
}

.framework-description {
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
  margin: 0 0 12px 0;
}

.framework-footer {
  display: flex;
  align-items: center;
  gap: 8px;
}

.category-tag {
  border: 1px solid;
}

/* 空状态 */
.framework-empty {
  text-align: center;
  padding: 60px 20px;
  color: #909399;
  font-size: 14px;
}

/* 模板列表 */
.template-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
  padding-right: 8px;
  padding-bottom: 8px;
  align-content: flex-start;
}

.template-card {
  border-radius: 12px;
  border: 1px solid #ebeef5;
  transition: all 0.3s;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.template-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  border-color: #409eff;
}

.template-card :deep(.el-card__body) {
  padding: 20px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.template-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  gap: 12px;
}

.template-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0;
  flex: 1;
}

.variable-count {
  font-size: 13px;
  color: #909399;
  flex-shrink: 0;
}

.template-content {
  margin-bottom: 16px;
}

.template-prompt {
  background: #f5f7fa;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
  border: 1px solid #e4e7ed;
}

.template-prompt pre {
  margin: 0;
  font-size: 14px;
  color: #606266;
  line-height: 1.8;
  white-space: pre-wrap;
  word-wrap: break-word;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.template-variables {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.variable-tag {
  border: 1px solid #dcdfe6;
  background: #ffffff;
  color: #606266;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 12px;
}

.template-footer {
  display: flex;
  justify-content: flex-end;
  padding-top: 12px;
  border-top: 1px solid #ebeef5;
}

.apply-button {
  width: 100%;
  font-weight: 500;
}

/* 示例卡片区域 */
.examples-section {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 顶部操作栏 */
.examples-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  gap: 12px;
  flex-shrink: 0;
}

.example-filter-select {
  width: 150px;
}

/* 说明文字 */
.examples-intro {
  margin-bottom: 20px;
  padding: 12px 16px;
  background: #f5f7fa;
  border-radius: 8px;
  border-left: 3px solid #409eff;
  flex-shrink: 0;
}

.examples-intro p {
  margin: 0;
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
}

/* 示例类型容器 */
.example-types-container {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding-right: 8px;
  min-height: 0;
}

/* 示例类型卡片 */
.example-type-card {
  border-radius: 12px;
  border: 1px solid #ebeef5;
  transition: all 0.3s;
}

.example-type-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.example-type-card :deep(.el-card__body) {
  padding: 20px;
}

.example-type-header {
  margin-bottom: 16px;
}

.example-type-tag {
  font-weight: 600;
  font-size: 13px;
  padding: 6px 12px;
  border-radius: 6px;
}

.zero-shot-tag {
  background-color: #f5f7fa;
  color: #909399;
  border: 1px solid #dcdfe6;
}

.one-shot-tag {
  background-color: #fdf6ec;
  color: #e6a23c;
  border: 1px solid #f5dab1;
}

.few-shot-tag {
  background-color: #f0f9ff;
  color: #67c23a;
  border: 1px solid #b3e19d;
}

.example-type-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 输入输出部分 */
.example-io-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.example-io-label {
  font-size: 13px;
  font-weight: 600;
  color: #606266;
}

.example-io-content {
  padding: 12px 16px;
  background: #fafafa;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  font-size: 14px;
  color: #303133;
  line-height: 1.6;
  min-height: 40px;
}

.example-reference {
  margin-bottom: 8px;
  padding: 8px 12px;
  background: #f5f7fa;
  border-radius: 6px;
  font-size: 13px;
  color: #606266;
  border-left: 3px solid #409eff;
}

.example-reference:last-of-type {
  margin-bottom: 12px;
}

.example-task {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed #dcdfe6;
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

/* 说明部分 */
.example-description {
  margin-top: 8px;
  padding: 12px 16px;
  background: #f0f9ff;
  border: 1px solid #b3d8ff;
  border-radius: 8px;
}

.description-label {
  font-size: 13px;
  font-weight: 600;
  color: #409eff;
  margin-bottom: 6px;
}

.description-content {
  font-size: 13px;
  color: #606266;
  line-height: 1.6;
}

/* Few-Shot 内容区域 */
.fewshot-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}

.fewshot-header {
  margin-bottom: 20px;
  flex-shrink: 0;
}

.fewshot-type-select {
  width: 100%;
  margin-bottom: 16px;
}

.fewshot-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 8px 0;
}

.fewshot-description {
  font-size: 13px;
  color: #909399;
  margin: 0;
  line-height: 1.5;
}

.fewshot-examples {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 20px;
  min-height: 0;
  padding-right: 8px;
}

.fewshot-example-card {
  position: relative;
  cursor: pointer;
  transition: all 0.3s;
  border-radius: 12px;
  border: 1px solid #ebeef5;
  padding-left: 60px;
}

.fewshot-example-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  border-color: #409eff;
}

.fewshot-example-card.is-selected {
  border-color: #9c27b0;
  background: #f9f5ff;
  box-shadow: 0 4px 12px rgba(156, 39, 176, 0.15);
}

.fewshot-example-card :deep(.el-card__body) {
  padding: 20px;
}

.example-number {
  position: absolute;
  left: 16px;
  top: 20px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #9c27b0;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
}

.example-content-wrapper {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.example-input,
.example-output {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.example-label {
  font-size: 13px;
  color: #909399;
  font-weight: 500;
}

.example-text {
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
  word-break: break-word;
}

.example-text.code-output {
  background: #f5f7fa;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  padding: 12px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 13px;
  overflow-x: auto;
}

.example-text.code-output pre {
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.check-icon {
  position: absolute;
  right: 16px;
  top: 20px;
  color: #9c27b0;
  font-size: 20px;
}

.fewshot-footer {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
  flex-shrink: 0;
}

.clear-button {
  flex: 1;
  border-color: #dcdfe6;
  color: #606266;
}

.insert-button {
  flex: 2;
  font-weight: 500;
}

.insert-button .el-icon {
  margin-right: 4px;
}

/* 自定义滚动条样式 */
.framework-list::-webkit-scrollbar,
.template-list::-webkit-scrollbar,
.fewshot-examples::-webkit-scrollbar,
.examples-section::-webkit-scrollbar,
.example-types-container::-webkit-scrollbar {
  width: 6px;
}

.framework-list::-webkit-scrollbar-track,
.template-list::-webkit-scrollbar-track,
.fewshot-examples::-webkit-scrollbar-track,
.examples-section::-webkit-scrollbar-track,
.example-types-container::-webkit-scrollbar-track {
  background: #f5f7fa;
  border-radius: 3px;
}

.framework-list::-webkit-scrollbar-thumb,
.template-list::-webkit-scrollbar-thumb,
.fewshot-examples::-webkit-scrollbar-thumb,
.examples-section::-webkit-scrollbar-thumb,
.example-types-container::-webkit-scrollbar-thumb {
  background: #dcdfe6;
  border-radius: 3px;
}

.framework-list::-webkit-scrollbar-thumb:hover,
.template-list::-webkit-scrollbar-thumb:hover,
.fewshot-examples::-webkit-scrollbar-thumb:hover,
.examples-section::-webkit-scrollbar-thumb:hover,
.example-types-container::-webkit-scrollbar-thumb:hover {
  background: #c0c4cc;
}

/* 添加示例弹层样式 */
.add-example-dialog :deep(.el-dialog) {
  border-radius: 12px;
  overflow: hidden;
}

.add-example-dialog :deep(.el-dialog__header) {
  padding: 20px 24px;
  background: linear-gradient(135deg, #f0f7ff 0%, #fafcff 100%);
  border-bottom: 1px solid #ebeef5;
}

.add-example-dialog :deep(.el-dialog__title) {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.add-example-dialog :deep(.el-dialog__headerbtn) {
  top: 20px;
  right: 24px;
}

.add-example-dialog :deep(.el-dialog__headerbtn .el-dialog__close) {
  color: #909399;
  font-size: 18px;
}

.add-example-dialog :deep(.el-dialog__headerbtn .el-dialog__close:hover) {
  color: #303133;
}

.add-example-dialog :deep(.el-dialog__body) {
  padding: 24px;
  background: #ffffff;
}

.add-example-dialog :deep(.el-dialog__footer) {
  padding: 16px 24px;
  border-top: 1px solid #ebeef5;
  background: #fafafa;
}

.add-example-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.type-radio-group {
  display: flex;
  gap: 24px;
}

.type-radio-group :deep(.el-radio) {
  margin-right: 0;
}

.type-radio-group :deep(.el-radio__label) {
  font-size: 14px;
  color: #606266;
  padding-left: 8px;
}

.type-radio-group :deep(.el-radio__input.is-checked .el-radio__inner) {
  background-color: #409eff;
  border-color: #409eff;
}

.type-radio-group :deep(.el-radio__input.is-checked + .el-radio__label) {
  color: #409eff;
  font-weight: 500;
}

.form-textarea :deep(.el-textarea__inner) {
  border-radius: 6px;
  border: 1px solid #dcdfe6;
  font-size: 14px;
  color: #303133;
  background-color: #ffffff;
  transition: all 0.3s;
}

.form-textarea :deep(.el-textarea__inner:hover) {
  border-color: #c0c4cc;
}

.form-textarea :deep(.el-textarea__inner:focus) {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

.form-textarea :deep(.el-textarea__inner::placeholder) {
  color: #c0c4cc;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.dialog-footer .el-button {
  padding: 10px 20px;
  font-size: 14px;
  border-radius: 6px;
}

.dialog-footer .el-button--default {
  background-color: #ffffff;
  border-color: #dcdfe6;
  color: #606266;
}

.dialog-footer .el-button--default:hover {
  background-color: #f5f7fa;
  border-color: #c0c4cc;
  color: #303133;
}

.dialog-footer .el-button--primary {
  background-color: #409eff;
  border-color: #409eff;
  color: #ffffff;
}

.dialog-footer .el-button--primary:hover {
  background-color: #66b1ff;
  border-color: #66b1ff;
}
</style>

