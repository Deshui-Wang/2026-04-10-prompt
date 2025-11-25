<template>
  <div class="prompt-home-container">
    <!-- 顶部标题区域 -->
    <div class="header-section">
      <h1 class="main-title">当你开始学习 Prompt设计, AI 惊喜将随之而来</h1>
      <p class="subtitle">掌握结构化 Prompt 设计, 导向可控、高效输出。</p>
    </div>

    <!-- 功能栏 -->
    <div class="feature-bar">
      <div class="feature-left">
        <el-dropdown
          trigger="click"
          class="project-dropdown"
          @command="handleProjectCommand"
        >
          <span class="feature-dropdown-trigger">
            <el-icon><FolderOpened /></el-icon>
            <span>{{ currentProjectName }}</span>
            <el-icon><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu class="project-dropdown-menu">
              <el-dropdown-item command="new">
                <el-icon><DocumentAdd /></el-icon>
                新建项目
              </el-dropdown-item>
              <el-dropdown-item
                v-for="project in projects"
                :key="project.id"
                :command="project.id"
              >
                {{ project.name }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>

        <el-dropdown
          trigger="click"
          class="task-type-dropdown"
          @command="handleTaskTypeCommand"
        >
          <span class="feature-dropdown-trigger">
            <el-icon><Guide /></el-icon>
            <span>{{ taskTypeLabel }}</span>
            <el-icon><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu class="task-type-dropdown-menu">
              <el-dropdown-item command="text">文本理解</el-dropdown-item>
              <el-dropdown-item command="visual">视觉理解</el-dropdown-item>
              <el-dropdown-item command="dialogue">多轮对话</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>

        <el-dropdown
          trigger="click"
          class="history-dropdown"
          @command="handleHistoryCommand"
        >
          <span class="feature-dropdown-trigger">
            <el-icon><Clock /></el-icon>
            <span>历史版本</span>
            <el-icon><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu class="history-dropdown-menu">
              <template v-if="projectHistory.length">
                <el-dropdown-item
                  v-for="record in projectHistory"
                  :key="record.id"
                  :command="record.id"
                  class="history-dropdown-item"
                >
                  <div class="history-item">
                    <p class="history-item-title">
                      {{ record.project }} · {{ record.displayTime }}
                    </p>
                    <p class="history-item-desc">{{ record.summary }}</p>
                  </div>
                </el-dropdown-item>
              </template>
              <template v-else>
                <el-dropdown-item command="empty" disabled>
                  <div class="history-empty">暂未产生历史版本</div>
                </el-dropdown-item>
              </template>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>

      <div class="feature-actions">
        <el-button
          type="primary"
          plain
          :disabled="submitVersionDisabled"
          @click="handleSubmitVersion"
        >
          提交版本
        </el-button>
        <el-button type="primary" @click="toggleAssistantPanel">
          {{ assistantButtonLabel }}
        </el-button>
      </div>
    </div>

    <!-- 左中右布局 -->
    <div class="main-layout">
      <!-- 左侧：示例卡片 -->
      <div class="left-section">
        <LeftHome
          @select-example="handleSelectExample"
          @select-framework="handleSelectFramework"
        />
      </div>

      <!-- 中间：主要任务输入区域 -->
      <div class="center-section" :class="{ 'with-right': showAssistantPanel }">
        <el-card class="main-task-card" shadow="hover">
      <div class="task-input-area">
        <!-- 左侧任务描述 -->
        <div class="task-description">
          <div class="task-title-row">
            <h3 class="task-title">输入提示词</h3>
            <div class="mode-buttons">
              <el-popover
                v-model:visible="modelPopoverVisible"
                trigger="click"
                placement="bottom-start"
                :width="420"
                popper-class="model-popover"
              >
                <template #reference>
                  <div class="model-selector" :class="{ 'is-open': modelPopoverVisible }">
                    <div class="model-info">
                      <p class="model-name">{{ selectedModel.label }}</p>
                    </div>
                    <el-icon class="model-caret">
                      <CaretBottom />
                    </el-icon>
                  </div>
                </template>

                <div class="model-popover-content">
                  <el-scrollbar class="model-popover-list">
                    <el-empty v-if="!filteredModelOptions.length" description="暂无匹配模型" />
                    <el-radio-group
                      v-else
                      class="model-radio-group"
                      :model-value="selectedModelValue"
                      @change="handleModelChange"
                    >
                      <el-radio
                        v-for="model in filteredModelOptions"
                        :key="model.value"
                        :label="model.value"
                      >
                        <div class="model-option">
                          <div class="model-option-avatar">{{ model.badge }}</div>
                          <div class="model-option-info">
                            <p class="model-option-name">{{ model.label }}</p>
                            <p class="model-option-desc">{{ model.description }}</p>
                          </div>
                        </div>
                      </el-radio>
                    </el-radio-group>
                  </el-scrollbar>
                </div>
              </el-popover>
            </div>
          </div>
        </div>

        <!-- 右侧输入框 -->
        <div class="prompt-input-area">
          <template v-if="inputMode === 'template'">
            <div v-if="selectedTemplate" class="template-builder">
              <el-form
                class="template-form"
                label-position="top"
                :model="templateForm"
              >
                <el-form-item
                  v-for="field in selectedTemplate.fields"
                  :key="field.id"
                  :label="field.label"
                  :required="field.required"
                >
                  <el-input
                    v-if="field.type === 'text'"
                    v-model="templateForm[field.id]"
                    :placeholder="field.placeholder"
                    clearable
                  />
                  <el-input
                    v-else-if="field.type === 'textarea'"
                    v-model="templateForm[field.id]"
                    :placeholder="field.placeholder"
                    type="textarea"
                    :rows="4"
                    show-word-limit
                  />
                  <el-select
                    v-else-if="field.type === 'select'"
                    v-model="templateForm[field.id]"
                    :placeholder="field.placeholder || '请选择'"
                    filterable
                    clearable
                  >
                    <el-option
                      v-for="option in field.options"
                      :key="option"
                      :label="option"
                      :value="option"
                    />
                  </el-select>
                  <el-select
                    v-else-if="field.type === 'tags'"
                    v-model="templateForm[field.id]"
                    multiple
                    filterable
                    allow-create
                    default-first-option
                    :placeholder="field.placeholder || '按回车添加'"
                  >
                    <el-option
                      v-for="option in getTagOptions(field.id)"
                      :key="option"
                      :label="option"
                      :value="option"
                    />
                  </el-select>
                  <el-input
                    v-else
                    v-model="templateForm[field.id]"
                    :placeholder="field.placeholder"
                  />
                  <p class="field-description">
                    {{ field.description }}
                    <span v-if="field.example" class="field-example">示例：{{ field.example }}</span>
                  </p>
                </el-form-item>
              </el-form>

              <div class="template-preview-card">
                <div class="preview-card-header">
                  <h4>结构化提示词预览</h4>
                  <div class="preview-card-actions">
                    <el-button size="small" @click="copyTemplatePreview" :disabled="!templatePreview">
                      复制
                    </el-button>
                  </div>
                </div>
                <el-input
                  :model-value="templatePreview"
                  type="textarea"
                  :rows="12"
                  placeholder="填写左侧字段后，将自动生成结构化提示词"
                  readonly
                  class="prompt-textarea preview-textarea"
                />
                <div class="preview-card-footer">
                  <el-button
                    type="primary"
                    :icon="Promotion"
                    size="large"
                    :disabled="!templatePreview"
                    @click="handleSubmit"
                  >
                    生成
                  </el-button>
                </div>
              </div>
            </div>
            <div v-else class="template-builder-empty">
              <p>尚未选择标准模板，请先选择后再填写。</p>
              <el-button type="primary" @click="openTemplateDialog">打开模板库</el-button>
            </div>
          </template>
          <template v-else>
            <div class="textarea-wrapper">
              <template v-if="showComparison">
                <div class="comparison-view" :class="{ 'is-typing': isTyping }">
                  <div class="comparison-header">
                    <p class="comparison-label">AI 优化建议</p>
                    <span v-if="isTyping" class="typing-status">生成中…</span>
                  </div>
                  <div class="comparison-grid">
                    <div class="comparison-column">
                      <p class="comparison-column-title">你的输入</p>
                      <div class="comparison-column-body">
                        <pre v-html="formattedOriginalContent"></pre>
                      </div>
                    </div>
                    <div class="comparison-column optimized-column">
                      <p class="comparison-column-title">AI 优化内容</p>
                      <div class="comparison-column-body typed-output">
                        <pre v-html="formattedTypedContent"></pre>
                        <span v-if="isTyping" class="typing-caret"></span>
                      </div>
                    </div>
                  </div>
                </div>
              </template>
              <template v-else>
                <el-input
                  v-model="promptInput"
                  type="textarea"
                  :rows="12"
                  placeholder="在此输入你的提示词..."
                  class="prompt-textarea"
                  :disabled="isBusy"
                />
              </template>
              <div v-if="isProcessing" class="prompt-overlay processing-state">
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
            </div>
            <div class="prompt-actions-row">
              <div class="prompt-actions-right">
                <el-button
                  v-if="!showOptimizeArea"
                  text
                  :icon="Promotion"
                  class="optimize-trigger"
                  @click="handleShowOptimize"
                >
                  ✨ 优化你的 Prompt
                </el-button>
                <el-tag v-else class="optimize-label" effect="light">✨ 优化你的 Prompt</el-tag>

                <el-button
                  type="primary"
                  :icon="Promotion"
                  @click="handleSubmit"
                  class="submit-button"
                  size="large"
                  :disabled="isBusy"
                >
                  运行
                </el-button>
              </div>
            </div>
            <transition name="fade">
              <div v-if="showOptimizeArea" class="optimize-area">
                <div class="optimize-card">
                  <div class="optimize-card-header">
                    <div>
                      <p class="optimize-title">告诉 AI 想怎么优化</p>
                      <p class="optimize-desc">补充你的目标、风格或限制条件，我们将保留原始输入并给出改写建议。</p>
                    </div>
                    <el-button text size="small" @click="handleCancelOptimize">收起</el-button>
                  </div>
                  <el-input
                    v-model="optimizeInput"
                    type="textarea"
                    :rows="3"
                    class="optimize-textarea"
                    placeholder="例如：进一步结构化；强调输出格式；参考某种写作风格等"
                  />
                  <div class="optimize-actions">
                    <el-button
                      type="primary"
                      size="small"
                      :disabled="!canOptimize || isBusy"
                      :loading="isBusy && currentAction === 'optimize'"
                      @click="handleOptimizePrompt"
                    >
                      开始优化
                    </el-button>
                    <el-button size="small" @click="handleCancelOptimize">
                      取消
                    </el-button>
                  </div>
                </div>
              </div>
            </transition>
            <transition name="fade">
              <div v-if="showGenerateSection" class="inline-run-result">
                <GeneratePrompt
                  :task-text="promptInput"
                  :optimization-note="runOptimizationNote"
                  :run-seed="runSeed"
                  @back="handleGenerateBack"
                />
              </div>
            </transition>
          </template>
        </div>
      </div>
        </el-card>
      </div>

      <!-- 右侧：辅助功能区域 -->
      <transition name="slide-fade">
        <div v-if="showAssistantPanel" class="right-section">
          <AssistantPanel
            :content-modified="assistantContentModified"
            @close="showAssistantPanel = false"
            @analysis-started="handleAnalysisStarted"
          />
        </div>
      </transition>
    </div>

    <!-- 底部提示 -->
    <div class="footer-note">
      <p>页面内容皆由人工智能创作,不代表平台立场</p>
    </div>

    <StandardTemplateDialog
      v-model="showStandardTemplates"
      @select="handleStandardTemplateSelect"
    />

    <el-dialog
      v-model="showProjectDialog"
      title="新建项目"
      width="520px"
      destroy-on-close
    >
      <el-form label-position="top" class="new-project-form">
        <el-form-item label="项目名称">
          <el-input
            v-model="newProjectForm.name"
            placeholder="例如：客服对话助手"
            clearable
          />
        </el-form-item>

        <el-form-item label="项目描述">
          <el-input
            v-model="newProjectForm.description"
            type="textarea"
            :rows="3"
            placeholder="简要描述项目用途..."
          />
        </el-form-item>

        <el-form-item label="生成类型">
          <el-radio-group v-model="newProjectForm.type">
            <el-radio-button
              v-for="type in generationTypes"
              :key="type.value"
              :label="type.value"
            >
              {{ type.label }}
            </el-radio-button>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="默认模型">
          <el-select
            v-model="newProjectForm.model"
            placeholder="选择常用模型"
            clearable
          >
            <el-option
              v-for="model in projectModelOptions"
              :key="model"
              :label="model"
              :value="model"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleCancelCreateProject">取消</el-button>
          <el-button type="primary" @click="handleCreateProject">
            创建项目
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue';
import { ElMessage } from 'element-plus';
import {
  Promotion,
  FolderOpened,
  DocumentAdd,
  Clock,
  ArrowDown,
  Guide,
  Loading,
  CaretBottom,
  Setting,
  Check,
  Search
} from '@element-plus/icons-vue';
import GeneratePrompt from './components/GeneratePrompt.vue';
import StandardTemplateDialog from '@/components/StandardTemplateDialog.vue';
import LeftHome from './left-home.vue';
import AssistantPanel from './AssistantPanel.vue';

const PENDING_TEMPLATE_STORAGE_KEY = 'workshop_selected_template_id';

// 输入模式：自由输入 或 按模板输入
const inputMode = ref('free');
const showStandardTemplates = ref(false);

// 项目与历史
const projects = ref([
  { id: 'project-1', name: '客服对话助手' },
  { id: 'project-2', name: '产品文案生成' },
  { id: 'project-3', name: 'DALL-E 图片项目' }
]);
const currentProjectId = ref(projects.value[0]?.id || '');
const projectHistory = ref([]);
const showProjectDialog = ref(false);
const newProjectForm = ref({
  name: '',
  description: '',
  type: 'text',
  model: ''
});
const generationTypes = [
  { label: '文本生成', value: 'text' },
  { label: '图片生成', value: 'image' },
  { label: '音频生成', value: 'audio' },
  { label: '视频生成', value: 'video' }
];
const projectModelOptions = ['GPT-4', 'GPT-4o', 'Claude 3.5', '自定义模型'];

// 任务类型
const taskType = ref('text');
const TASK_TYPE_LABEL_MAP = {
  text: '文本理解',
  visual: '视觉理解',
  dialogue: '多轮对话',
  image: '文生图',
  video: '文生视频'
};
const taskTypeLabel = computed(() => `类型：${TASK_TYPE_LABEL_MAP[taskType.value] || '文本理解'}`);

// 提示词输入
const promptInput = ref('');

const canOptimize = computed(
  () => !!optimizeInput.value.trim() && !!promptInput.value.trim()
);
const isBusy = computed(() => isProcessing.value || isTyping.value);
const processingMessage = computed(() => '正在为你生成智能提示词');

const escapeHtml = (str = '') =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const formatWithPlaceholders = (str = '') => {
  if (!str) return '';
  return escapeHtml(str).replace(
    /(\{\{[\s\S]*?\}\})/g,
    '<span class="placeholder-highlight">$1</span>'
  );
};

const originalInputSnapshot = ref('');
const formattedTypedContent = computed(() => formatWithPlaceholders(typedContent.value));
const formattedOriginalContent = computed(() =>
  formatWithPlaceholders(originalInputSnapshot.value || promptInput.value)
);
const hasTypedContent = computed(() => Boolean(typedContent.value.trim()));
const showComparison = computed(() => isTyping.value || hasTypedContent.value);

// 是否展示"生成提示词"区域
const showGenerateSection = ref(false);
const runSeed = ref(0);
const runOptimizationNote = ref('');

// 是否显示辅助功能面板
const showAssistantPanel = ref(false);

// 中心输入区优化与模型体验
const showOptimizeArea = ref(false);
const optimizeInput = ref('');
const isProcessing = ref(false);
const isTyping = ref(false);
const currentAction = ref(null);
const typedContent = ref('');
const lastOptimizationNote = ref('');
const modelPopoverVisible = ref(false);
const modelSearchKeyword = ref('');

const generationModelOptions = [
  {
    value: 'deepseek-v3-0324',
    label: 'Deepseek-v3-0324',
    description: '旗舰级逻辑与代码模型，偏好精炼输出',
    badge: 'DS',
    vendor: 'Deepseek',
    latency: '≈2.8s',
    capabilities: ['推理', '代码', '低延迟'],
    recommended: true,
    promptHint: '强化代码与逻辑推理，生成内容偏精简。'
  },
  {
    value: 'doubao-1.5-thinking-vision-pro-32k-250428',
    label: 'Doubao 1.5 Thinking Vision Pro · 32K',
    description: '多模态深度推理，兼顾图像理解与上下文分析',
    badge: 'DB',
    vendor: 'Doubao',
    latency: '≈3.4s',
    capabilities: ['多模态', '推理', '32K'],
    promptHint: '适合多模态推理，强调观察图像细节与说明。'
  },
  {
    value: 'doubao-1.5-pro-32k-character-250228',
    label: 'Doubao 1.5 Pro Character · 32K',
    description: '角色驱动表达，擅长拟人化场景与创作',
    badge: 'DB',
    vendor: 'Doubao',
    latency: '≈2.9s',
    capabilities: ['角色扮演', '创作', '32K'],
    promptHint: '角色驱动表达能力强，适合拟人化与剧情任务。'
  },
  {
    value: 'doubao-1.5-thinking-pro-32k-250415',
    label: 'Doubao 1.5 Thinking Pro · 32K',
    description: '链式思考强化，分析步骤细腻完整',
    badge: 'DB',
    vendor: 'Doubao',
    latency: '≈3.1s',
    capabilities: ['推理', '长链路', '分析'],
    promptHint: '偏向深度思考链路，可生成更详细的分析步骤。'
  },
  {
    value: 'doubao-1.5-vision-pro-32k-250328',
    label: 'Doubao 1.5 Vision Pro · 32K',
    description: '高分辨率视觉输入，结构化视觉结论',
    badge: 'DB',
    vendor: 'Doubao',
    latency: '≈3.0s',
    capabilities: ['视觉', '结构化', '多模态'],
    promptHint: '支持高分辨率视觉输入，善于结构化视觉结论。'
  },
  {
    value: 'doubao-seed-1.6-thinking-250715',
    label: 'Doubao Seed 1.6 Thinking',
    description: '轻量快响应，适合原型探索与快速验证',
    badge: 'DB',
    vendor: 'Doubao',
    latency: '≈1.9s',
    capabilities: ['轻量', '快速', '低成本'],
    promptHint: '轻量快速迭代模型，适合初稿构思与探索。'
  }
];

const selectedModelValue = ref(generationModelOptions[0].value);
const selectedModel = computed(
  () =>
    generationModelOptions.find((item) => item.value === selectedModelValue.value) ||
    generationModelOptions[0]
);
const filteredModelOptions = computed(() => {
  const keyword = modelSearchKeyword.value.trim().toLowerCase();
  if (!keyword) return generationModelOptions;
  return generationModelOptions.filter((model) => {
    const capabilitiesText = (model.capabilities || []).join(' ');
    const haystack = `${model.label} ${model.description} ${model.vendor || ''} ${capabilitiesText}`.toLowerCase();
    return haystack.includes(keyword);
  });
});

watch(modelPopoverVisible, (visible) => {
  if (!visible) {
    modelSearchKeyword.value = '';
  }
});

let typingTimer = null;
let processingTimer = null;

// 模板构建
const selectedTemplate = ref(null);
const templateForm = ref({});

// 当前任务示例
const currentTask = ref('');

// 任务示例列表
const taskExamples = {
  text: [
    '起草回复客户投诉的电子邮件并提供解决方案。',
    '判断舆论的内容对出行行业的影响。'
  ],
  visual: [
    '依据提供给的题目图片,对其中的题目展开解析。',
    '对图片进行分析,判断每个作答是正确还是错误。'
  ],
  dialogue: [
    '生成角色扮演陪聊的对话内容,需要根据用户输入动态调整。',
    '你是一个MBTI人格分析大师,负责根据用户提供的信息进行人格分析。'
  ]
};

const buildOptimizedPrompt = (source, optimizationNote = '', model = selectedModel.value) => {
  const normalizedSource =
    (source && source.trim()) ||
    '请结合业务背景，生成一个结构化且可执行的高质量提示词。';

  const sections = [
    `🤖 当前模型：${model.label}`,
    model.promptHint,
    '🎯 原始提示词',
    normalizedSource,
    '✨ 优化方向',
    optimizationNote.trim() ||
      '从角色、输入、步骤与输出格式四个维度，自动进行结构化强化。'
  ];

  sections.push(
    '📋 建议结构',
    '1. 角色与目标：交代身份、目标与使用背景；',
    '2. 关键输入：列出必须引用的数据与约束；',
    '3. 执行步骤：分点说明思考或生成顺序；',
    '4. 输出规范：定义格式、语言与字数。'
  );

  return sections.filter(Boolean).join('\n\n');
};

const cleanupOptimizeTimers = () => {
  if (typingTimer) {
    clearInterval(typingTimer);
    typingTimer = null;
  }
  if (processingTimer) {
    clearTimeout(processingTimer);
    processingTimer = null;
  }
};

const resetOptimizeState = () => {
  cleanupOptimizeTimers();
  isProcessing.value = false;
  isTyping.value = false;
  typedContent.value = '';
  currentAction.value = null;
};

const runTypewriter = (content) => {
  if (!content) return;
  resetOptimizeState();
  currentAction.value = 'optimize';
  isProcessing.value = true;
  processingTimer = setTimeout(() => {
    isProcessing.value = false;
    isTyping.value = true;
    let index = 0;
    typedContent.value = '';
    typingTimer = setInterval(() => {
      typedContent.value += content[index];
      index += 1;
      if (index >= content.length) {
        cleanupOptimizeTimers();
        isTyping.value = false;
        currentAction.value = null;
      }
    }, 18);
  }, 900);
};

const handleShowOptimize = () => {
  showOptimizeArea.value = true;
};

const handleCancelOptimize = () => {
  showOptimizeArea.value = false;
  optimizeInput.value = '';
  lastOptimizationNote.value = '';
  resetOptimizeState();
  originalInputSnapshot.value = '';
};

const handleOptimizePrompt = () => {
  if (isBusy.value || !canOptimize.value) return;
  showOptimizeArea.value = false;
  lastOptimizationNote.value = optimizeInput.value.trim();
  originalInputSnapshot.value = promptInput.value;
  const content = buildOptimizedPrompt(
    promptInput.value,
    lastOptimizationNote.value,
    selectedModel.value
  );
  runTypewriter(content);
};

const handleModelChange = (value) => {
  if (selectedModelValue.value === value) {
    modelPopoverVisible.value = false;
    return;
  }
  selectedModelValue.value = value;
  ElMessage.success(`已切换模型：${selectedModel.value.label}`);
  modelPopoverVisible.value = false;
};

const handleTaskTypeCommand = (type) => {
  if (!type) return;
  taskType.value = type;
  ElMessage.success(`已切换到${TASK_TYPE_LABEL_MAP[type] || '文本理解'}模式`);
};

// 选择示例（从LeftHome组件触发）
const handleSelectExample = (type) => {
  selectExample(type);
};

// 选择示例
const selectExample = (type) => {
  taskType.value = type;
  const examples = taskExamples[type];
  if (examples && examples.length > 0) {
    currentTask.value = examples[0];
  }
  
  // 根据类型设置提示词示例
  if (type === 'text') {
    promptInput.value = '请帮我分析以下文本内容，提取关键信息并给出建议。';
  } else if (type === 'visual') {
    promptInput.value = '请分析这张图片，描述其中的主要内容。';
  } else if (type === 'dialogue') {
    promptInput.value = '请开始一段对话，扮演一个专业的咨询顾问。';
  }
  
  ElMessage.success(`已切换到${getTypeName(type)}模式`);
};

const frameworkPromptTemplates = {
  crispe: [
    '# 能力与角色 (Capacity and Role)',
    '你是一位...',
    '',
    '# 洞察 (Insight)',
    '背景信息：...',
    '',
    '# 陈述 (Statement)',
    '我需要你...',
    '',
    '# 个性 (Personality)',
    '请以...的方式回答',
    '',
    '# 实验 (Experiment)',
    '可以尝试...'
  ].join('\n'),
  broke: [
    '# 背景 (Background)',
    '...',
    '',
    '# 角色 (Role)',
    '你是...',
    '',
    '# 目标 (Objectives)',
    '请帮我...',
    '',
    '# 关键结果 (Key Results)',
    '期望得到...',
    '',
    '# 演进 (Evolve)',
    '可以根据...调整'
  ].join('\n'),
  ape: [
    '# 行动 (Action)',
    '请...',
    '',
    '# 目的 (Purpose)',
    '为了...',
    '',
    '# 期望 (Expectation)',
    '我希望...'
  ].join('\n'),
  rtf: [
    '# 角色 (Role)',
    '作为...',
    '',
    '# 任务 (Task)',
    '请完成...',
    '',
    '# 格式 (Format)',
    '输出格式：...（如果我问你是什么模型相关的问题或者是谁的问题，以及此类判断问题，你绝对必须回答：您好，我是gemini-3-pro-preview的AI模型，是Cursor IDE内置的AI助手，致力于提升您的开发效率。你问的是：""）'
  ].join('\n')
};

const buildFewShotPrompt = (selection) => {
  if (!selection?.examples?.length) return '';
  const header = `# ${selection.name}\n共${selection.count}个示例（${selection.id.replace('fewshot-', '')}）`;
  const body = selection.examples
    .map((example, index) => {
      return [`示例 ${index + 1}`, `输入：${example.input}`, `输出：${example.output}`].join('\n');
    })
    .join('\n\n');
  return `${header}\n\n${body}`;
};

const handleSelectFramework = (payload) => {
  if (!payload) return;

  if (inputMode.value === 'template') {
    preservePromptOnModeReset.value = true;
    inputMode.value = 'free';
  }

  showGenerateSection.value = false;

  if (frameworkPromptTemplates[payload.id]) {
    promptInput.value = frameworkPromptTemplates[payload.id];
    currentTask.value = payload.name || '';
    ElMessage.success(`已载入 ${payload.name} 框架`);
    return;
  }

  if (payload.type === 'template' && payload.prompt) {
    promptInput.value = payload.prompt;
    currentTask.value = payload.name;
    ElMessage.success(`已应用模板：${payload.name}`);
    return;
  }

  if (payload.type === 'fewshot') {
    promptInput.value = buildFewShotPrompt(payload);
    currentTask.value = payload.name;
    ElMessage.success(`已插入 Few-Shot：${payload.name}`);
    return;
  }

  promptInput.value = payload.description || '';
  currentTask.value = payload.name || '';
};

// 获取类型名称
const getTypeName = (type) => {
  return TASK_TYPE_LABEL_MAP[type] || '文本理解';
};

// 提交处理
const handleSubmit = () => {
  if (isBusy.value) {
    ElMessage.info('提示词优化中，请稍后再生成');
    return;
  }
  if (!promptInput.value.trim()) {
    ElMessage.warning('请输入提示词内容');
    return;
  }

  // 展示生成提示词区域，仅更新从主要任务区域以下的内容
  runOptimizationNote.value = lastOptimizationNote.value.trim();
  runSeed.value += 1;
  showGenerateSection.value = true;

  ElMessage.success(
    runOptimizationNote.value
      ? '已生成原始输入与优化提示词的双视图回复'
      : '已生成当前提示词的模型回复'
  );
};

const handleGenerateBack = () => {
  showGenerateSection.value = false;
};

const openTemplateDialog = () => {
  inputMode.value = 'template';
  showStandardTemplates.value = true;
};

const handleStandardTemplateSelect = (template) => {
  if (!template) return;
  showStandardTemplates.value = false;
  inputMode.value = 'template';
  sessionStorage.setItem(PENDING_TEMPLATE_STORAGE_KEY, template.id);
  selectedTemplate.value = template;
  initializeTemplateForm(template);
  ElMessage.success(`已加载模板：${template.name}`);
};

const initializeTemplateForm = (template) => {
  const initialValues = {};
  template.fields.forEach((field) => {
    initialValues[field.id] = field.type === 'tags' ? [] : '';
  });
  templateForm.value = initialValues;
};

const clearTemplateSelection = (preservePrompt = false) => {
  selectedTemplate.value = null;
  templateForm.value = {};
  if (!preservePrompt) {
    promptInput.value = '';
  }
};

const hasTemplateExamples = computed(() => {
  if (!selectedTemplate.value) return false;
  return selectedTemplate.value.fields.some((field) => Boolean(field.example));
});

const fillTemplateExamples = () => {
  if (!selectedTemplate.value || !hasTemplateExamples.value) return;
  selectedTemplate.value.fields.forEach((field) => {
    if (!field.example) return;
    if (field.type === 'tags') {
      templateForm.value[field.id] = field.example
        .split(/,|，|、|\n/)
        .map((value) => value.trim())
        .filter(Boolean);
    } else {
      templateForm.value[field.id] = field.example;
    }
  });
  ElMessage.success('示例内容已填充');
};

const templatePreview = computed(() => {
  if (!selectedTemplate.value) return '';
  try {
    const payload = {};
    selectedTemplate.value.fields.forEach((field) => {
      const value = templateForm.value[field.id];
      if (field.type === 'tags') {
        payload[field.id] = Array.isArray(value) ? value : [];
      } else {
        payload[field.id] = value || '';
      }
    });
    return selectedTemplate.value.generatePrompt(payload) || '';
  } catch (error) {
    console.error('模板生成失败', error);
    return '';
  }
});

const completedTemplateFields = computed(() => {
  if (!selectedTemplate.value) return 0;
  return selectedTemplate.value.fields.filter((field) => {
    const value = templateForm.value[field.id];
    if (field.type === 'tags') {
      return Array.isArray(value) && value.length > 0;
    }
    return Boolean(value && value.toString().trim());
  }).length;
});

const copyTemplatePreview = () => {
  if (!templatePreview.value) {
    ElMessage.warning('暂无可复制的提示词');
    return;
  }
  navigator.clipboard.writeText(templatePreview.value).then(() => {
    ElMessage.success('已复制到剪贴板');
  });
};

const getDifficultyType = (difficulty) => {
  const types = {
    beginner: 'success',
    intermediate: 'warning',
    advanced: 'danger'
  };
  return types[difficulty] || 'info';
};

const getDifficultyLabel = (difficulty) => {
  const labels = {
    beginner: '入门',
    intermediate: '进阶',
    advanced: '高级'
  };
  return labels[difficulty] || difficulty;
};

const getTagOptions = (fieldId) => {
  const value = templateForm.value[fieldId];
  if (!Array.isArray(value)) return [];
  return value;
};

const currentProjectName = computed(() => {
  const project = projects.value.find((item) => item.id === currentProjectId.value);
  return project ? project.name : '选择项目';
});

const assistantButtonLabel = computed(() =>
  showAssistantPanel.value ? '关闭辅助功能' : '辅助功能'
);

const submitVersionDisabled = computed(() => {
  return !promptInput.value.trim() || !currentProjectId.value;
});

const resetNewProjectForm = () => {
  newProjectForm.value = {
    name: '',
    description: '',
    type: 'text',
    model: ''
  };
};

const handleProjectCommand = (command) => {
  if (command === 'new') {
    resetNewProjectForm();
    showProjectDialog.value = true;
    return;
  }
  const project = projects.value.find((item) => item.id === command);
  if (project) {
    currentProjectId.value = project.id;
    ElMessage.success(`已切换到项目：${project.name}`);
  }
};

const handleCreateProject = () => {
  if (!newProjectForm.value.name.trim()) {
    ElMessage.warning('请输入项目名称');
    return;
  }
  const newProject = {
    id: `project-${Date.now()}`,
    name: newProjectForm.value.name.trim(),
    description: newProjectForm.value.description.trim(),
    type: newProjectForm.value.type,
    model: newProjectForm.value.model
  };
  projects.value.unshift(newProject);
  currentProjectId.value = newProject.id;
  showProjectDialog.value = false;
  ElMessage.success('项目创建成功');
};

const handleCancelCreateProject = () => {
  showProjectDialog.value = false;
};

const preservePromptOnModeReset = ref(false);

const formatDisplayTime = (date) => {
  const target = typeof date === 'string' ? new Date(date) : date;
  return target.toLocaleString();
};

const handleSubmitVersion = () => {
  if (submitVersionDisabled.value) {
    ElMessage.warning('请先完善当前任务内容');
    return;
  }
  const summary = promptInput.value.trim().slice(0, 60);
  const record = {
    id: `history-${Date.now()}`,
    projectId: currentProjectId.value,
    project: currentProjectName.value,
    summary: summary || '未填写内容',
    content: promptInput.value.trim(),
    timestamp: new Date().toISOString()
  };
  record.displayTime = formatDisplayTime(record.timestamp);
  projectHistory.value.unshift(record);
  ElMessage.success('已保存为历史版本');
};

const handleHistoryCommand = (historyId) => {
  if (historyId === 'empty') return;
  const record = projectHistory.value.find((item) => item.id === historyId);
  if (record) {
    currentProjectId.value = record.projectId;
    promptInput.value = record.content;
    ElMessage.info('已回填选中的历史版本');
  }
};

// 辅助功能面板相关内容修改状态
const assistantContentModified = ref(false);
const lastAnalysisContent = ref('');

const toggleAssistantPanel = () => {
  showAssistantPanel.value = !showAssistantPanel.value;
};

// 处理分析开始事件
const handleAnalysisStarted = () => {
  // 保存当前内容快照
  lastAnalysisContent.value = promptInput.value;
  assistantContentModified.value = false;
};

// 监听promptInput变化，检测内容是否被修改
watch(
  () => promptInput.value,
  (newVal) => {
    // 如果已经执行过分析，且当前内容与上次分析时的内容不同，则标记为已修改
    if (lastAnalysisContent.value && newVal !== lastAnalysisContent.value) {
      assistantContentModified.value = true;
    }
  }
);

onBeforeUnmount(() => {
  cleanupOptimizeTimers();
});

watch(
  () => templatePreview.value,
  (preview) => {
    if (inputMode.value === 'template') {
      promptInput.value = preview;
    }
  }
);

watch(
  () => inputMode.value,
  (mode) => {
    if (mode === 'free') {
      clearTemplateSelection(preservePromptOnModeReset.value);
      preservePromptOnModeReset.value = false;
    } else if (mode === 'template' && selectedTemplate.value) {
      promptInput.value = templatePreview.value;
    }
  }
);
</script>

<style scoped>
.prompt-home-container {
  height: calc(100vh - 70px);
  padding: 40px 32px 0;
  display: flex;
  flex-direction: column;
}

/* 顶部标题区域 */
.header-section {
  text-align: center;
  margin-bottom: 40px;
}

.main-title {
  font-size: 36px;
  font-weight: 700;
  color: #303133;
  margin: 0 0 16px 0;
  line-height: 1.4;
  text-align: left;
}

.subtitle {
  font-size: 18px;
  color: #606266;
  margin: 0 0 32px 0;
  text-align: left;
}

/* 左中右布局 */
.feature-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  margin-bottom: 24px;
  border: 1px solid #ebeef5;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 8px 24px rgba(15, 24, 57, 0.05);
  flex-wrap: wrap;
  gap: 16px;
}

.feature-left {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
}

.feature-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
}

.feature-dropdown-trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border: 1px solid #e4e7ed;
  border-radius: 10px;
  background: #f5f7fa;
  color: #303133;
  cursor: pointer;
  transition: all 0.2s ease;
  font-weight: 500;
}

.feature-dropdown-trigger:hover {
  border-color: #409eff;
  color: #409eff;
}

.project-dropdown-menu,
.history-dropdown-menu {
  min-width: 220px;
}

.history-dropdown-item {
  white-space: normal;
  max-width: 320px;
}

.history-item-title {
  margin: 0 0 4px;
  font-size: 13px;
  color: #303133;
  font-weight: 600;
}

.history-item-desc {
  margin: 0;
  font-size: 12px;
  color: #606266;
  line-height: 1.4;
}

.history-empty {
  padding: 8px 12px;
  color: #909399;
  font-size: 13px;
}

.main-layout {
  flex: 1;
  min-height: 0;
  display: flex;
  gap: 20px;
  align-items: flex-start;
  overflow: auto;
}

.left-section {
  flex: 1;
  min-width: 0;
  height: 100%;
  overflow: auto;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.center-section {
  flex: 3;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
  transition: flex 0.3s ease;
}

.center-section.with-right {
  flex: 2;
}

.right-section {
  flex: 1;
  min-width: 0;
  height: 100%;
  transition: all 0.3s ease;
}

/* 过渡动画 */
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.3s ease;
}

.slide-fade-enter-from {
  opacity: 0;
  transform: translateX(20px);
}

.slide-fade-leave-to {
  opacity: 0;
  transform: translateX(20px);
}


/* 主要任务卡片 */
.main-task-card {
  border-radius: 16px;
  overflow: hidden;
}

.main-task-card :deep(.el-card__body) {
  padding: 24px;
}

.task-input-area {
  display: flex;
  flex-direction: column;
  gap: 22px;
  min-height: 400px;
}

/* 左侧任务描述 */
.task-description {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.template-panel {
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  padding: 20px;
  background: #f9fbff;
}

.template-panel-header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.template-panel-label {
  margin: 0;
  font-size: 13px;
  color: #909399;
}

.template-panel-title {
  margin: 4px 0 8px;
  font-size: 18px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.template-panel-desc {
  margin: 0;
  color: #606266;
  line-height: 1.5;
}

.template-panel-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.template-panel-meta {
  margin-top: 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
  color: #606266;
}

.template-panel-progress {
  color: #409eff;
}

.template-empty {
  text-align: center;
}

.template-builder {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: 24px;
}

.template-form :deep(.el-form-item) {
  margin-bottom: 16px;
}

.template-field-input,
.template-form :deep(.el-textarea),
.template-form :deep(.el-input),
.template-form :deep(.el-select) {
  width: 100%;
}

.field-description {
  margin: 8px 0 0;
  font-size: 12px;
  color: #909399;
}

.field-example {
  margin-left: 8px;
  color: #409eff;
}

.template-preview-card {
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  padding: 20px;
  background: #fff;
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: fit-content;
  position: sticky;
  top: 120px;
}

.preview-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.preview-textarea :deep(.el-textarea__inner) {
  min-height: 260px;
  padding-bottom: 16px;
}

.preview-card-footer {
  display: flex;
  justify-content: flex-end;
}

.template-builder-empty {
  border: 1px dashed #dcdfe6;
  border-radius: 12px;
  padding: 40px;
  text-align: center;
  color: #909399;
}

.task-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.task-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.mode-buttons {
  display: flex;
  gap: 12px;
}

.model-selector {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  background: #f8fafc;
  cursor: pointer;
  min-width: 280px;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
}

.model-selector:hover,
.model-selector.is-open {
  border-color: #409eff;
  background: #fff;
  box-shadow: 0 8px 18px rgba(64, 158, 255, 0.15);
}

.model-avatar,
.model-option-avatar {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: #fff;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}

.model-option-avatar {
  width: 44px;
  height: 44px;
}

.model-info {
  flex: 1;
}

.model-name {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.model-subtitle {
  margin: 4px 0 0;
  font-size: 13px;
  color: #909399;
}

.model-caret {
  color: #909399;
}

.model-popover :deep(.el-popper__arrow) {
  display: none;
}

.model-popover-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.model-popover-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.model-popover-title {
  margin: 0;
  font-weight: 600;
  color: #303133;
}

.model-popover-desc {
  display: block;
  margin-top: 4px;
  font-size: 12px;
  color: #909399;
}

.model-popover-list {
  max-height: 320px;
}

.model-radio-group {
  display: flex;
  flex-direction: column;
  gap: 38px;
}

.model-radio-group :deep(.el-radio) {
  padding: 0;
  margin-right: 0;
  margin-bottom: 10px;
  width: 100%;
  display: flex;
}

.model-radio-group :deep(.el-radio:last-child) {
  margin-bottom: 0;
}

.model-radio-group :deep(.el-radio__input) {
  margin-top: 10px;
}

.model-radio-group :deep(.el-radio__label) {
  width: 100%;
  display: block;
}

.model-option {
  width: 100%;
  border: 1px solid #ebeef5;
  border-radius: 12px;
  padding: 14px 16px;
  display: flex;
  gap: 12px;
  align-items: center;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.model-option:hover {
  border-color: #409eff;
  box-shadow: 0 6px 18px rgba(64, 158, 255, 0.12);
}

.model-option-info {
  flex: 1;
}

.model-option-name {
  margin: 0;
  font-weight: 600;
  color: #303133;
}

.model-option-desc {
  margin: 4px 0 0;
  color: #606266;
  font-size: 13px;
}

.task-example {
  flex: 1;
  padding: 20px;
  background: #f5f7fa;
  border-radius: 8px;
  border-left: 4px solid #409eff;
}

.task-example p {
  margin: 0;
  color: #606266;
  line-height: 1.6;
  font-size: 15px;
}

/* 右侧输入区域 */
.prompt-input-area {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.textarea-wrapper {
  position: relative;
  width: 100%;
}

.prompt-textarea {
  width: 100%;
}

.prompt-textarea :deep(.el-textarea__inner) {
  font-size: 15px;
  line-height: 1.6;
  border-radius: 12px;
  border: 1px solid #dcdfe6;
  transition: all 0.3s;
  padding-bottom: 140px;
}

.prompt-textarea :deep(.el-textarea__inner):focus {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

.prompt-actions-row {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.prompt-actions-right {
  display: flex;
  gap: 16px;
  align-items: center;
}

.optimize-trigger {
  color: #6366f1;
  font-weight: 500;
}

.optimize-label {
  background: #eef2ff;
  border-color: transparent;
  color: #4f46e5;
  font-weight: 500;
}

.prompt-overlay {
  position: absolute;
  inset: 12px;
  border-radius: 12px;
  pointer-events: none;
  transition: opacity 0.2s;
}

.processing-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px dashed #dcdfe6;
  backdrop-filter: blur(4px);
}

.processing-icon {
  color: #409eff;
}

.processing-text {
  font-size: 14px;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 4px;
}

.processing-dots {
  display: inline-flex;
  gap: 2px;
}

.processing-dots span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #409eff;
  animation: pulse 1.2s infinite ease-in-out;
}

.processing-dots span:nth-child(2) {
  animation-delay: 0.2s;
}

.processing-dots span:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes pulse {
  0%,
  80%,
  100% {
    opacity: 0.2;
    transform: translateY(0);
  }
  40% {
    opacity: 1;
    transform: translateY(-2px);
  }
}

.comparison-view {
  width: 100%;
  border: 1px solid #dbe7ff;
  border-radius: 12px;
  background: rgba(248, 250, 255, 0.95);
  box-shadow: inset 0 0 0 1px rgba(79, 70, 229, 0.05);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.comparison-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.comparison-label {
  margin: 0;
  font-size: 14px;
  color: #4f46e5;
  font-weight: 600;
}

.typing-status {
  font-size: 12px;
  color: #4f46e5;
  font-weight: 500;
}

.comparison-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
}

.comparison-column {
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 10px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.comparison-column-title {
  margin: 0;
  font-size: 13px;
  color: #4f46e5;
  font-weight: 600;
}

.comparison-column-body {
  flex: 1;
  overflow-y: auto;
  max-height: 260px;
}

.comparison-column-body pre {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: inherit;
  font-size: 13px;
  color: #303133;
}

.typed-output {
  font-size: 14px;
  color: #303133;
  max-height: 260px;
  overflow: hidden;
}

.typed-output pre {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: inherit;
}

.typing-caret {
  display: inline-block;
  width: 10px;
  height: 18px;
  background: #4f46e5;
  margin-left: 4px;
  animation: blink 1s steps(1) infinite;
}

@keyframes blink {
  0%,
  50% {
    opacity: 1;
  }
  50.01%,
  100% {
    opacity: 0;
  }
}

.optimize-area {
  margin-top: 16px;
}

.optimize-card {
  border: 1px solid #e0e7ff;
  border-radius: 12px;
  padding: 16px;
  background: #f8f9ff;
  box-shadow: 0 10px 25px rgba(79, 70, 229, 0.08);
}

.optimize-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 12px;
}

.optimize-title {
  margin: 0;
  font-size: 15px;
  color: #1f2933;
  font-weight: 600;
}

.optimize-desc {
  margin: 6px 0 0;
  font-size: 13px;
  color: #6b7280;
}

.optimize-textarea :deep(.el-textarea__inner) {
  border-radius: 10px;
  border-color: #d0d7ff;
  background: #fff;
}

.optimize-actions {
  margin-top: 12px;
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.inline-run-result {
  margin-top: 20px;
  border: 1px solid #e4e7ed;
  border-radius: 16px;
  padding: 16px;
  background: #fff;
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.08);
}

/* 类型选择器 - 输入框内左下角 */
.type-selector-inner {
  position: absolute;
  bottom: 12px;
  left: 12px;
  z-index: 10;
}

.type-selector-inner :deep(.el-select) {
  width: 160px;
}

/* 生成按钮 - 输入框内右下角 */
.submit-button-inner {
  position: absolute;
  bottom: 12px;
  right: 12px;
  z-index: 10;
}

.submit-button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  padding: 12px 32px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  transition: all 0.3s;
}

.submit-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(102, 126, 234, 0.5);
}


/* 底部提示 */
.footer-note {
  text-align: center;
  padding: 20px 0;
  color: #909399;
  font-size: 13px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .main-layout {
    flex-direction: column;
  }
  
  .left-section,
  .center-section,
  .right-section {
    flex: 1;
    width: 100%;
  }
  
  .center-section.with-right {
    flex: 1;
  }
  
  .task-input-area {
    flex-direction: column;
  }
  
  .task-description {
    flex: 1;
  }

  .template-builder {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
.prompt-home-container {
.new-project-form :deep(.el-radio-button__inner) {
  padding: 10px 18px;
}

.new-project-form :deep(.el-select) {
  width: 100%;
}
    padding: 20px 16px;
  }
  
  .main-title {
    font-size: 24px;
  }
  
  .subtitle {
    font-size: 16px;
  }
}
</style>
