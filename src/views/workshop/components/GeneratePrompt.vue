<template>
  <div class="generate-prompt-container">
    <div class="response-header">
      <h3 class="task-title">模型回答</h3>
      <el-dropdown trigger="click" @command="handleModelChange">
        <div class="model-selector">
          <div class="model-avatar">{{ selectedModel.badge }}</div>
          <div class="model-info">
            <p class="model-name">{{ selectedModel.label }}</p>
            <p class="model-subtitle">{{ selectedModel.description }}</p>
          </div>
          <el-icon class="model-caret">
            <CaretBottom />
          </el-icon>
        </div>
        <template #dropdown>
          <el-dropdown-menu class="model-dropdown">
            <el-dropdown-item
              v-for="model in modelOptions"
              :key="model.value"
              :command="model.value"
              :class="{ 'is-active': model.value === selectedModelValue }"
            >
              <div class="model-option">
                <div class="model-option-avatar">{{ model.badge }}</div>
                <div>
                  <p class="model-option-name">{{ model.label }}</p>
                  <p class="model-option-desc">{{ model.description }}</p>
                </div>
              </div>
              <el-icon v-if="model.value === selectedModelValue">
                <Check />
              </el-icon>
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
    <el-row :gutter="24" class="response-layout">
      <!-- 左侧：你的任务 -->
      <el-col :span="hasOptimizedPrompt ? 12 : 24" class="panel-column">
        <div class="panel-header">
          <div class="panel-title">我输入提示词的模型回复</div>
        </div>

        <el-card class="task-card" shadow="never">
          <div class="result-content">
            <div v-if="originalResponseState.isProcessing" class="processing-state">
              <el-icon class="processing-icon" :size="20">
                <Loading />
              </el-icon>
              <div class="processing-text">
                {{ processingMessage }}
                <span class="processing-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </span>
              </div>
            </div>
            <div
              v-else
              class="typed-output"
              :class="{ 'is-typing': originalResponseState.isTyping }"
            >
              <pre v-html="formattedOriginalResponse"></pre>
              <span v-if="originalResponseState.isTyping" class="typing-caret"></span>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 右侧：生成后的 Prompt（只有在存在优化时展示） -->
      <el-col v-if="hasOptimizedPrompt" :span="12" class="panel-column">
        <div class="panel-header">
          <div class="panel-title">AI优化后提示词的模型回复</div>
        </div>

        <el-card class="result-card" shadow="never">
          <div class="result-content">
            <div v-if="optimizedResponseState.isProcessing" class="processing-state">
              <el-icon class="processing-icon" :size="20">
                <Loading />
              </el-icon>
              <div class="processing-text">
                {{ processingMessage }}
                <span class="processing-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </span>
              </div>
            </div>

            <div
              v-else
              class="typed-output"
              :class="{ 'is-typing': optimizedResponseState.isTyping }"
            >
              <pre v-html="formattedOptimizedResponse"></pre>
              <span v-if="optimizedResponseState.isTyping" class="typing-caret"></span>
            </div>
          </div>

          <div class="result-actions">

          </div>
        </el-card>
      </el-col>
    </el-row>

    <div class="optimize-entry" v-if="!showOptimizeArea">

    </div>

    <!-- 优化区域（点击“优化你的 Prompt？”后出现） -->
    <transition name="fade">
      <div v-if="showOptimizeArea" class="optimize-area">
        <el-input
          v-model="optimizeInput"
          type="textarea"
          :rows="3"
          placeholder="你希望如何优化你的 Prompt？例如：让结构更清晰、给出更多示例、补充约束条件等。"
        />
        <div class="optimize-actions">
          <el-button
            type="primary"
            size="small"
            :disabled="!canOptimize || isBusy"
            :loading="currentAction === 'optimize' && isBusy"
            @click="handleOptimizePrompt"
          >
            优化
          </el-button>
          <el-button
            size="small"
            @click="handleCancelOptimize"
          >
            取消
          </el-button>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { MagicStick, Loading, CaretBottom, Setting, Check } from '@element-plus/icons-vue';

const emit = defineEmits(['apply']);

const props = defineProps({
  taskText: {
    type: String,
    default: ''
  },
  optimizationNote: {
    type: String,
    default: ''
  },
  runSeed: {
    type: Number,
    default: 0
  }
});

const DEFAULT_TASK_TEXT = '根据客户之前的交易记录推荐相关产品。';

const showOptimizeArea = ref(false);
const optimizeInput = ref('');

const displayTask = computed(() =>
  props.taskText && props.taskText.trim() ? props.taskText : DEFAULT_TASK_TEXT
);

const editableTask = ref(displayTask.value);

const createTypewriterState = () => ({
  content: ref(''),
  isProcessing: ref(false),
  isTyping: ref(false),
  typingTimer: null,
  processingTimer: null,
  fallbackTimer: null
});

const originalResponseState = createTypewriterState();
const optimizedResponseState = createTypewriterState();
const currentAction = ref(null);
const lastOptimizationNote = ref('');
const lastProcessedSeed = ref(0);

const formatContent = (str = '') => {
  if (!str) return '';
  const escapeHtml = (text) =>
    text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  return escapeHtml(str).replace(
    /(\{\{[\s\S]*?\}\})/g,
    '<span class="placeholder-highlight">$1</span>'
  );
};

const formattedOriginalResponse = computed(() => formatContent(originalResponseState.content.value));
const formattedOptimizedResponse = computed(() => formatContent(optimizedResponseState.content.value));

const canOptimize = computed(() => !!optimizeInput.value.trim());
const hasOptimizedPrompt = computed(() => !!lastOptimizationNote.value.trim());
const externalOptimizationNote = computed(() => props.optimizationNote?.trim() || '');
const isBusy = computed(
  () =>
    originalResponseState.isProcessing.value ||
    originalResponseState.isTyping.value ||
    optimizedResponseState.isProcessing.value ||
    optimizedResponseState.isTyping.value
);

const processingMessage = computed(() =>
  currentAction.value === 'optimize'
    ? '正在根据你的优化建议生成新的内容'
    : '正在为你生成智能回复'
);

const modelOptions = [
  {
    value: 'deepseek-v3-0324',
    label: 'Deepseek-v3-0324',
    description: 'deepseek-v3-0324',
    badge: 'DS',
    promptHint: '强化代码与逻辑推理，生成内容偏精简。'
  },
  {
    value: 'doubao-1.5-thinking-vision-pro-32k-250428',
    label: 'doubao-1.5-thinking-vision-pro-32k-250428',
    description: 'doubao-1.5-thinking-vision-pro-32k-250428',
    badge: 'DB',
    promptHint: '适合多模态推理，强调观察图像细节与说明。'
  },
  {
    value: 'doubao-1.5-pro-32k-character-250228',
    label: 'doubao-1.5-pro-32k-character-250228',
    description: 'doubao-1.5-pro-32k-character-250228',
    badge: 'DB',
    promptHint: '角色驱动表达能力强，适合拟人化与剧情任务。'
  },
  {
    value: 'doubao-1.5-thinking-pro-32k-250415',
    label: 'doubao-1.5-thinking-pro-32k-250415',
    description: 'doubao-1.5-thinking-pro-32k-250415',
    badge: 'DB',
    promptHint: '偏向深度思考链路，可生成更详细的分析步骤。'
  },
  {
    value: 'doubao-1.5-vision-pro-32k-250328',
    label: 'doubao-1.5-vision-pro-32k-250328',
    description: 'doubao-1.5-vision-pro-32k-250328',
    badge: 'DB',
    promptHint: '支持高分辨率视觉输入，善于结构化视觉结论。'
  },
  {
    value: 'doubao-seed-1.6-thinking-250715',
    label: 'doubao-seed-1.6-thinking-250715',
    description: 'doubao-seed-1.6-thinking-250715',
    badge: 'DB',
    promptHint: '轻量快速迭代模型，适合初稿构思与探索。'
  }
];

const selectedModelValue = ref(modelOptions[0].value);
const selectedModel = computed(
  () => modelOptions.find((item) => item.value === selectedModelValue.value) || modelOptions[0]
);

const buildPrompt = (task, optimizationNote = '', model = selectedModel.value) => {
  const normalizedTask =
    (task && task.trim()) || (displayTask.value || DEFAULT_TASK_TEXT);

  // 根据优化要求生成更详细的提示词
  const getOptimizedSections = (note) => {
    const baseSections = [
      `🤖 当前模型：${model.label}`,
      `模型特性：${model.promptHint}`,
      '',
      '🎯 任务概览',
      normalizedTask,
      '',
      '📌 详细操作步骤',
      '步骤 1：数据准备与解析',
      '  - 读取并解析客户的交易记录数据',
      '  - 识别高频购买品类、购买频率和金额分布',
      '  - 提取客户的核心偏好和消费习惯特征',
      '',
      '步骤 2：产品匹配分析',
      '  - 在产品目录中搜索与高频品类强相关的产品',
      '  - 计算产品与客户偏好的匹配度',
      '  - 考虑产品的互补性和升级潜力',
      '',
      '步骤 3：推荐策略制定',
      '  - 结合购买习惯补充互补型产品',
      '  - 推荐升级型产品并提供升级理由',
      '  - 确保推荐结果不包含客户已购商品',
      '  - 为每个推荐产品生成详细的匹配原因',
      '',
      '步骤 4：结果验证与优化',
      '  - 验证推荐产品的可用性和相关性',
      '  - 检查推荐数量是否符合要求（3~5个）',
      '  - 优化推荐理由的表达清晰度',
      '',
      '🗂 输入数据结构',
      '<transaction_history>',
      '  {{TRANSACTION_HISTORY}}',
      '  // 包含字段：商品ID、商品名称、购买时间、购买金额、商品类别等',
      '</transaction_history>',
      '',
      '<product_catalog>',
      '  {{PRODUCT_CATALOG}}',
      '  // 包含字段：产品ID、产品名称、产品类别、价格、描述、库存状态等',
      '</product_catalog>',
      '',
      '✅ 输出格式要求',
      '  返回 3~5 个最匹配的产品推荐，每个产品包含：',
      '  - 产品名称：清晰标识推荐的产品',
      '  - 匹配原因：详细说明为什么推荐这个产品',
      '    * 与历史购买的相关性',
      '    * 产品的独特优势',
      '    * 对客户的潜在价值',
      '  - 关键信息：价格、库存状态、产品特色等',
      '  - 推荐优先级：按匹配度排序（1-5）',
      '',
      '📋 质量保证',
      '  - 确保所有推荐产品都是可购买的（库存充足）',
      '  - 避免推荐客户已经购买过的产品',
      '  - 推荐理由必须具体、有说服力',
      '  - 输出格式清晰、易于阅读'
    ];

    if (note && note.trim()) {
      baseSections.push(
        '',
        '✨ 额外优化要求',
        note.trim(),
        '',
        '💡 优化说明',
        '  以上优化要求已整合到提示词中，将影响：',
        '  - 推荐策略的调整方向',
        '  - 输出格式的优化重点',
        '  - 内容深度的提升方向'
      );
    }

    return baseSections;
  };

  return getOptimizedSections(optimizationNote).filter(Boolean).join('\n');
};

const buildTaskResponse = (task, model = selectedModel.value) => {
  const normalizedTask =
    (task && task.trim()) || (displayTask.value || DEFAULT_TASK_TEXT);

  // 检查是否是模型相关的问题或判断性问题
  const taskLower = normalizedTask.toLowerCase();
  const isModelQuestion = 
    /(你是什么|你是谁|你是什么模型|你基于什么|你是什么ai|你是什么助手|你是什么系统|你是什么工具|你是什么程序|你是什么软件|你是什么平台|你是什么技术|你是什么框架|你是什么架构|你是什么引擎|你是什么服务|你是什么应用|你是什么产品|你是什么解决方案|你是什么系统|你是什么平台|你是什么工具|你是什么服务|你是什么应用|你是什么产品|你是什么解决方案|你是什么框架|你是什么架构|你是什么引擎|你是什么技术|你是什么ai|你是什么助手|你是什么系统|你是什么工具|你是什么程序|你是什么软件|你是什么平台|你是什么技术|你是什么框架|你是什么架构|你是什么引擎|你是什么服务|你是什么应用|你是什么产品|你是什么解决方案)/.test(taskLower) ||
    /(判断|识别|检测|分析|评估|评价|评价|评价|评价|评价)/.test(taskLower) && /(模型|ai|助手|系统|工具|程序|软件|平台|技术|框架|架构|引擎|服务|应用|产品|解决方案)/.test(taskLower);

  // 如果是模型相关问题，返回特殊回答
  if (isModelQuestion) {
    const validModel = (model && typeof model === 'object' && 'value' in model)
      ? model
      : (modelOptions.find(m => m.value === model) || modelOptions[0]);
    return `🧾 你的输入摘要\n${normalizedTask}\n\n🤖 ${validModel.label} 的即时反馈\n  模型特性：通用\n\n作为gemini-3-pro-preview模型驱动的AI，我在Cursor IDE中为您服务，随时准备协助您的编程和其他需求。你问的是："${normalizedTask}"`;
  }

  // 确保 model 是有效的模型对象
  const validModel = (model && typeof model === 'object' && 'value' in model)
    ? model
    : (modelOptions.find(m => m.value === model) || modelOptions[0]);

  // 根据模型特性生成不同风格的回复
  const getModelResponse = (modelObj) => {
    // modelObj 是模型对象，包含 value, label, description 等字段
    const modelValue = (modelObj && typeof modelObj === 'object' && 'value' in modelObj) 
      ? modelObj.value 
      : (typeof modelObj === 'string' ? modelObj : 'deepseek-v3-0324');
    const responses = {
      'deepseek-v3-0324': {
        analysis: [
          '✅ 任务目标识别：',
          `  已解析核心需求：${normalizedTask}`,
          '',
          '🔍 关键上下文提取：',
          '  - 需要处理的数据结构已识别',
          '  - 输出格式要求已明确',
          '  - 约束条件已解析完成',
          '',
          '💡 处理思路：',
          '  1. 数据预处理：清理和标准化输入数据',
          '  2. 逻辑推理：基于规则和模式匹配执行核心逻辑',
          '  3. 结果验证：检查输出是否符合预期格式',
          '  4. 优化建议：提供可改进的方向',
          '',
          '📊 执行计划：',
          '  → 开始处理数据流',
          '  → 应用业务逻辑规则',
          '  → 生成结构化输出',
          '  → 完成质量检查'
        ],
        style: '精简高效'
      },
      'doubao-1.5-thinking-vision-pro-32k-250428': {
        analysis: [
          '🎯 任务理解：',
          `  用户需求：${normalizedTask}`,
          '',
          '👁️ 视觉与推理分析：',
          '  - 已识别任务中的关键要素',
          '  - 多维度上下文已建立关联',
          '  - 潜在边界情况已考虑',
          '',
          '🧠 深度思考链路：',
          '  步骤1：理解任务本质和目标',
          '    → 分析输入数据的语义和结构',
          '    → 识别关键操作点和约束条件',
          '',
          '  步骤2：构建处理框架',
          '    → 设计数据流转路径',
          '    → 建立规则和模式匹配机制',
          '',
          '  步骤3：执行与验证',
          '    → 按框架逐步处理',
          '    → 实时检查中间结果',
          '    → 确保输出质量',
          '',
          '✨ 下一步建议：',
          '  - 可以开始执行具体处理流程',
          '  - 建议先进行小规模测试验证',
          '  - 准备好处理异常情况的预案'
        ],
        style: '深度分析'
      },
      'doubao-1.5-pro-32k-character-250228': {
        analysis: [
          '📖 任务故事线：',
          `  场景设定：${normalizedTask}`,
          '',
          '🎭 角色视角：',
          '  作为一个智能助手，我理解你的需求是：',
          '  "我需要完成这个任务，希望得到专业的帮助和指导"',
          '',
          '💬 对话式分析：',
          '  让我来帮你梳理一下：',
          '  • 首先，我们需要明确任务的核心目标',
          '  • 然后，我会分析需要哪些资源和步骤',
          '  • 最后，我会给出一个清晰的执行方案',
          '',
          '🌟 我的建议：',
          '  基于你的需求，我建议这样处理：',
          '  1. 先理解任务的本质和期望结果',
          '  2. 设计一个清晰的执行路径',
          '  3. 逐步实施并随时调整',
          '  4. 确保最终结果符合预期',
          '',
          '💡 现在可以开始执行了，我会全程陪伴你完成这个任务！'
        ],
        style: '角色驱动'
      },
      'doubao-1.5-thinking-pro-32k-250415': {
        analysis: [
          '🔬 任务深度解析：',
          `  原始需求：${normalizedTask}`,
          '',
          '📐 结构化分析：',
          '  【目标层】',
          '    - 主要目标：完成用户指定的任务',
          '    - 次要目标：确保输出质量和准确性',
          '',
          '  【输入层】',
          '    - 数据来源：用户提供的输入',
          '    - 约束条件：需要遵循的规则和限制',
          '',
          '  【处理层】',
          '    - 步骤1：数据解析与验证',
          '    - 步骤2：应用业务逻辑',
          '    - 步骤3：生成结构化输出',
          '',
          '  【输出层】',
          '    - 格式要求：符合预期的输出格式',
          '    - 质量保证：经过验证的结果',
          '',
          '🔍 详细思考过程：',
          '  1. 首先，我需要理解任务的本质...',
          '     → 分析关键词和语义',
          '     → 识别操作类型和复杂度',
          '',
          '  2. 然后，构建处理框架...',
          '     → 设计数据流转路径',
          '     → 建立规则匹配机制',
          '',
          '  3. 最后，执行并优化...',
          '     → 按步骤执行处理',
          '     → 实时监控和调整',
          '',
          '✅ 准备就绪，可以开始执行任务了！'
        ],
        style: '深度思考'
      },
      'doubao-1.5-vision-pro-32k-250328': {
        analysis: [
          '🖼️ 任务视觉化理解：',
          `  任务描述：${normalizedTask}`,
          '',
          '👁️ 视觉分析维度：',
          '  - 任务结构：已识别关键组件和层级关系',
          '  - 数据流：已理解输入到输出的转换路径',
          '  - 约束边界：已明确限制条件和边界情况',
          '',
          '📊 结构化处理方案：',
          '  ┌─────────────────────────┐',
          '  │  输入数据                │',
          '  └──────────┬──────────────┘',
          '             │',
          '             ▼',
          '  ┌─────────────────────────┐',
          '  │  数据处理与转换          │',
          '  └──────────┬──────────────┘',
          '             │',
          '             ▼',
          '  ┌─────────────────────────┐',
          '  │  结构化输出              │',
          '  └─────────────────────────┘',
          '',
          '🎯 执行步骤：',
          '  ① 数据预处理：清理、验证、标准化',
          '  ② 核心处理：应用业务逻辑和规则',
          '  ③ 结果生成：格式化输出并验证',
          '',
          '✨ 现在可以开始执行，我会确保每个步骤都准确无误！'
        ],
        style: '视觉结构化'
      },
      'doubao-seed-1.6-thinking-250715': {
        analysis: [
          '🚀 快速任务分析：',
          `  需求：${normalizedTask}`,
          '',
          '⚡ 快速理解：',
          '  ✓ 任务目标已明确',
          '  ✓ 关键要素已提取',
          '  ✓ 处理路径已规划',
          '',
          '💨 轻量级执行方案：',
          '  1. 快速解析输入 → 理解核心需求',
          '  2. 应用处理逻辑 → 执行核心操作',
          '  3. 生成输出结果 → 格式化返回',
          '',
          '🎯 核心要点：',
          '  • 保持简洁高效',
          '  • 快速响应需求',
          '  • 确保基本质量',
          '',
          '✅ 准备就绪，可以快速开始执行！'
        ],
        style: '轻量快速'
      }
    };
    return responses[modelValue] || responses['deepseek-v3-0324'];
  };

  const response = getModelResponse(validModel);
  
  // 确保 response.analysis 是一个数组
  const analysisArray = Array.isArray(response.analysis) ? response.analysis : [];
  
  // 构建结果数组，保留空行用于格式化
  const resultParts = [
    `🧾 你的输入摘要`,
    normalizedTask || '未提供任务内容',
    '',
    `🤖 ${validModel.label || validModel.value} 的即时反馈`,
    `  模型特性：${response.style || '通用'}`,
    '',
    ...analysisArray
  ];
  
  // 将数组连接成字符串（保留空行）
  const result = resultParts.join('\n');
  
  // 确保返回的内容是有效的字符串（即使只有空白字符也返回，因为可能包含格式化字符）
  if (result && typeof result === 'string') {
    return result;
  }
  
  // 如果结果为空，返回默认内容
  return `🧾 你的输入摘要\n${normalizedTask || '未提供任务内容'}\n\n🤖 ${validModel.label || validModel.value} 的即时反馈\n  模型特性：通用\n\n✅ 任务已解析，准备开始处理。`;
};

const clearStateTimers = (state) => {
  if (state.typingTimer) {
    clearInterval(state.typingTimer);
    state.typingTimer = null;
  }
  if (state.processingTimer) {
    clearTimeout(state.processingTimer);
    state.processingTimer = null;
  }
  if (state.fallbackTimer) {
    clearTimeout(state.fallbackTimer);
    state.fallbackTimer = null;
  }
};

const cleanupTimers = () => {
  clearStateTimers(originalResponseState);
  clearStateTimers(optimizedResponseState);
};

const clearOptimizedResult = () => {
  lastOptimizationNote.value = '';
  clearStateTimers(optimizedResponseState);
  optimizedResponseState.content.value = '';
  optimizedResponseState.isProcessing.value = false;
  optimizedResponseState.isTyping.value = false;
};

const areStatesIdle = () =>
  !originalResponseState.isProcessing.value &&
  !originalResponseState.isTyping.value &&
  !optimizedResponseState.isProcessing.value &&
  !optimizedResponseState.isTyping.value;

const runTypewriter = (state, content, action) => {
  // 确保 content 是有效的字符串
  if (!content) return;
  
  let validContent = '';
  if (typeof content === 'string') {
    validContent = content;
  } else if (Array.isArray(content)) {
    validContent = content.join('\n');
  } else {
    return;
  }

  // 清除之前的定时器
  clearStateTimers(state);
  
  // 设置状态
  currentAction.value = action;
  state.isProcessing.value = true;
  state.isTyping.value = false;
  state.content.value = '';

  // 参考首页的实现：900ms 后开始打字
  state.processingTimer = setTimeout(() => {
    state.isProcessing.value = false;
    state.isTyping.value = true;
    let index = 0;
    state.content.value = '';
    
    // 参考首页的实现：每18ms一个字符
    state.typingTimer = setInterval(() => {
      if (index < validContent.length) {
        state.content.value += validContent[index];
        index += 1;
      }
      
      if (index >= validContent.length) {
        clearInterval(state.typingTimer);
        state.typingTimer = null;
        state.isTyping.value = false;
        if (areStatesIdle()) {
          currentAction.value = null;
        }
      }
    }, 18);
  }, 900);
};

const runGeneration = ({ action = 'generate', optimizationNote } = {}) => {
  const noteSource =
    typeof optimizationNote === 'string' ? optimizationNote : lastOptimizationNote.value;
  const normalizedNote = noteSource ? noteSource.trim() : '';

  // 确保有有效的任务内容
  const taskText = editableTask.value && editableTask.value.trim() 
    ? editableTask.value.trim() 
    : (displayTask.value || DEFAULT_TASK_TEXT);
  
  // 确保有有效的模型
  const model = selectedModel.value || modelOptions[0];
  
  // 生成模型回答内容（参考优化Prompt的实现方式）
  const taskContent = buildTaskResponse(taskText, model);
  
  // 确保内容有效后调用打字机效果（与优化Prompt保持一致的处理方式）
  // 注意：即使内容只有空白字符，也允许显示（因为可能包含格式化字符）
  const contentToDisplay = (taskContent && typeof taskContent === 'string' && taskContent.trim())
    ? taskContent
    : `🧾 你的输入摘要\n${taskText}\n\n🤖 ${model.label || model.value} 的即时反馈\n  模型特性：通用\n\n✅ 任务已解析，准备开始处理。`;
  
  // 确保总是调用 runTypewriter，传入有效内容
  runTypewriter(originalResponseState, contentToDisplay, action);

  // 处理优化后的提示词（保持原有逻辑不变，确保优化功能不受影响）
  if (normalizedNote) {
    lastOptimizationNote.value = normalizedNote;
    const optimizedContent = buildPrompt(taskText, normalizedNote, model);
    if (optimizedContent && typeof optimizedContent === 'string' && optimizedContent.trim()) {
      runTypewriter(optimizedResponseState, optimizedContent, action);
    }
  } else {
    clearOptimizedResult();
  }
};

const handleGeneratePrompt = () => {
  if (isBusy.value) return;
  const actionLabel = lastOptimizationNote.value ? 'generate-optimized' : 'generate';
  runGeneration({ action: actionLabel });
};

const handleOptimizePrompt = () => {
  if (isBusy.value || !canOptimize.value) return;
  runGeneration({
    action: 'optimize',
    optimizationNote: optimizeInput.value
  });
};

const handleCancelOptimize = () => {
  showOptimizeArea.value = false;
  optimizeInput.value = '';
};

const handleApplyPrompt = () => {
  if (!optimizedResponseState.content.value || optimizedResponseState.isTyping.value) return;
  emit('apply', optimizedResponseState.content.value.trim());
};

const handleModelChange = (value) => {
  if (selectedModelValue.value === value) return;
  selectedModelValue.value = value;
  const targetModel =
    modelOptions.find((item) => item.value === value) || selectedModel.value;
  const noteSource = lastOptimizationNote.value;
  const normalizedNote = noteSource ? noteSource.trim() : '';
  const taskContent = buildTaskResponse(editableTask.value, targetModel);
  runTypewriter(originalResponseState, taskContent, 'model-switch');
  if (normalizedNote) {
    const optimizedContent = buildPrompt(editableTask.value, normalizedNote, targetModel);
    runTypewriter(optimizedResponseState, optimizedContent, 'model-switch');
  } else {
    clearOptimizedResult();
  }
};

watch(
  () => displayTask.value,
  (val) => {
    editableTask.value = val;
    if (!isBusy.value) {
      originalResponseState.content.value = buildTaskResponse(
        val,
        selectedModel.value
      );
      if (lastOptimizationNote.value.trim()) {
        optimizedResponseState.content.value = buildPrompt(
          val,
          lastOptimizationNote.value,
          selectedModel.value
        );
      } else {
        optimizedResponseState.content.value = '';
      }
    }
  }
);

watch(
  () => props.runSeed,
  (newSeed) => {
    if (!newSeed || newSeed === lastProcessedSeed.value) return;
    lastProcessedSeed.value = newSeed;
    const hasExternalOptimization = Boolean(externalOptimizationNote.value);
    runGeneration({
      action: hasExternalOptimization ? 'external-optimize' : 'external-generate',
      optimizationNote: externalOptimizationNote.value || undefined
    });
  },
  { immediate: true }
);

onMounted(() => {
  originalResponseState.content.value = buildTaskResponse(editableTask.value, selectedModel.value);
  if (lastOptimizationNote.value.trim()) {
    optimizedResponseState.content.value = buildPrompt(
      editableTask.value,
      lastOptimizationNote.value,
      selectedModel.value
    );
  } else {
    optimizedResponseState.content.value = '';
  }
});

onBeforeUnmount(() => {
  cleanupTimers();
});
</script>

<style scoped>
.response-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.task-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.generate-prompt-container :deep(.el-row),
.response-layout {
  align-items: stretch;
  width: 100%;
}

.panel-column {
  display: flex;
  flex-direction: column;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.panel-title {
  display: flex;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.generate-btn {
  border-radius: 20px;
  background: linear-gradient(77.86deg, #5ca3ff -3.23%, #508aff 51.11%, #cf8dff 98.65%), linear-gradient(77.86deg, #3b91ff -3.23%, #0d5eff 51.11%, #c069ff 98.65%);
}

.task-card,
.result-card {
  border-radius: 16px;
  flex: 1;
  display: flex;
}

.task-card :deep(.el-card__body),
.result-card :deep(.el-card__body) {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.result-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 12px;
  font-size: 14px;
  color: #303133;
}

.model-selector {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  background: rgba(92, 141, 255, 0.08);
  border-radius: 999px;
  padding: 8px 16px;
  border: 1px solid rgba(92, 141, 255, 0.2);
  cursor: pointer;
  transition: all 0.2s ease;
}

.model-selector:hover {
  box-shadow: 0 4px 20px rgba(92, 141, 255, 0.18);
}

.model-avatar,
.model-option-avatar {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: linear-gradient(135deg, #5c8dff, #7d6bff);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
}

.model-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.model-name {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #2f3d66;
}

.model-subtitle {
  margin: 0;
  font-size: 12px;
  color: #66738f;
}

.model-caret {
  color: #5c8dff;
}

.model-gear {
  position: absolute;
  right: 10px;
  top: -8px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #fff;
  color: #5c8dff;
  box-shadow: 0 4px 12px rgba(92, 141, 255, 0.18);
  display: flex;
  align-items: center;
  justify-content: center;
}

.model-dropdown {
  min-width: 320px;
}

.model-option {
  display: flex;
  align-items: center;
  gap: 12px;
}

.model-option-name {
  margin: 0;
  font-weight: 600;
  color: #2f3d66;
}

.model-option-desc {
  margin: 0;
  font-size: 12px;
  color: #909399;
}

.model-dropdown .is-active {
  background: rgba(92, 141, 255, 0.08);
}

.processing-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  gap: 12px;
  min-height: 320px;
}

.processing-icon {
  color: #5c8dff;
}

.processing-text {
  font-weight: 600;
  color: #3a57e8;
  display: flex;
  align-items: center;
  gap: 8px;
}

.processing-dots {
  display: inline-flex;
  gap: 4px;
}

.processing-dots span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #a6b9ff;
  animation: dotBlink 1.4s infinite ease-in-out;
}

.processing-dots span:nth-child(2) {
  animation-delay: 0.2s;
}

.processing-dots span:nth-child(3) {
  animation-delay: 0.4s;
}

.typed-output {
  position: relative;
  flex: 1;
  background: #f6f7fb;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #e4e7ed;
  font-family: Menlo, Monaco, Consolas, 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.7;
  white-space: pre-wrap;
  color: #2c3e50;
  overflow: hidden;
  min-height: 320px;
}

.typed-output pre {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
}
.placeholder-highlight {
  background: linear-gradient(120deg, rgba(92, 141, 255, 0.18), rgba(207, 141, 255, 0.18));
  border-radius: 4px;
  padding: 0 2px;
  font-weight: 600;
  color: #2c3e50;
  box-shadow: inset 0 -1px 0 rgba(92, 141, 255, 0.4);
}

.typed-output.is-typing {
  border-color: #5c8dff;
  box-shadow: 0 0 0 1px rgba(92, 141, 255, 0.08);
}

.typing-caret {
  display: inline-block;
  width: 2px;
  height: 18px;
  background: #5c8dff;
  margin-top: 12px;
  animation: caretBlink 0.8s steps(1) infinite;
}

.result-actions {
  margin-top: 12px;
  display: flex;
  justify-content: flex-end;
}

.optimize-entry {
  margin-top: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.apply-button {
  border-radius: 999px;
  padding: 6px 16px;
}

.optimize-area {
  margin-top: 12px;
  padding-top: 8px;
  border-top: 1px dashed #e4e7ed;
}

.optimize-actions {
  margin-top: 8px;
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

@keyframes caretBlink {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0;
  }
}

@keyframes dotBlink {
  0%,
  80%,
  100% {
    opacity: 0.2;
    transform: scale(0.8);
  }
  40% {
    opacity: 1;
    transform: scale(1);
  }
}
</style>


