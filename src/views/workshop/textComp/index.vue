<template>
  <el-card class="main-task-card" shadow="hover">
    <div class="task-input-area">
      <!-- 左侧任务描述 -->
      <div class="task-description">
        <div class="task-title-row">
          <h3 class="task-title">输入提示词</h3>
          <div class="mode-buttons">
            <el-popover
              :visible="modelPopoverVisible"
              @visible-change="(val) => (modelPopoverVisible = val)"
              trigger="click"
              placement="bottom-start"
              :width="420"
              popper-class="model-popover"
            >
              <template #reference>
                <div
                  class="model-selector"
                  :class="{ 'is-open': modelPopoverVisible }"
                >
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
                  <el-empty
                    v-if="!filteredModelOptions.length"
                    description="暂无匹配模型"
                  />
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
                        <div class="model-option-avatar">
                          {{ model.badge }}
                        </div>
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
            <el-form class="template-form" label-position="top" :model="templateForm">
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
                  <el-button size="small" @click="copyTemplatePreview" :disabled="!templatePreview">复制</el-button>
                </div>
              </div>
              <el-input :model-value="templatePreview" type="textarea" :rows="12" placeholder="填写左侧字段后，将自动生成结构化提示词" readonly class="prompt-textarea preview-textarea" />
                    <div class="preview-card-footer">
                      <el-button type="primary" :icon="Promotion" size="large" :disabled="!templatePreview" @click="submit">生成</el-button>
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
              <el-input v-model="promptModel" type="textarea" :rows="12" placeholder="在此输入你的提示词..." class="prompt-textarea" :disabled="isBusy" />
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
              <el-button v-if="!showOptimizeArea" text :icon="Promotion" class="optimize-trigger" @click="showOptimizeArea = true">✨ 优化你的 Prompt</el-button>
              <el-tag v-else class="optimize-label" effect="light">✨ 优化你的 Prompt</el-tag>

              <el-button type="primary" :icon="Promotion" @click="submit" class="submit-button" size="large" :disabled="isBusy">运行</el-button>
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
                  <el-button text size="small" @click="cancelOptimize">收起</el-button>
                </div>
                <el-input v-model="optimizeInputModel" type="textarea" :rows="3" class="optimize-textarea" placeholder="例如：进一步结构化；强调输出格式；参考某种写作风格等" />
                <div class="optimize-actions">
                  <el-button type="primary" size="small" :disabled="!canOptimize || isBusy" :loading="isBusy && currentAction === 'optimize'" @click="startOptimize">开始优化</el-button>
                  <el-button size="small" @click="cancelOptimize">取消</el-button>
                </div>
              </div>
            </div>
          </transition>
          <transition name="fade">
            <div v-if="showGenerateSection" class="inline-run-result">
              <GeneratePrompt :task-text="promptModel" :optimization-note="runOptimizationNote" :run-seed="runSeed" @back="generateBack" />
            </div>
          </transition>
        </template>
      </div>
    </div>
  </el-card>
</template>

<script setup>
import { Promotion, Loading, CaretBottom } from '@element-plus/icons-vue';
import GeneratePrompt from '../components/GeneratePrompt.vue';

const props = defineProps({
  // keep only template-related props and minimal external control
  inputMode: { type: String, default: 'free' },
  selectedTemplate: { type: Object, default: null },
  templateForm: { type: Object, default: () => ({}) },
  templatePreview: { type: String, default: '' },
  getTagOptions: { type: Function, default: () => (() => []) },
  // external prompt is still two-way bound
  promptInput: { type: String, default: '' }
});

const emit = defineEmits([
  'update:promptInput',
  'open-template-dialog',
  'copy-template-preview',
  'submit',
  'generate-back'
]);

import { ref, computed, watch, onBeforeUnmount } from 'vue';

// internal state: models, selection, optimize & typing
const modelSearchKeyword = ref('');
const modelPopoverVisible = ref(false);
const generationModelOptions = ref([
  { value: 'deepseek-v3-0324', label: 'Deepseek-v3-0324', description: '旗舰级逻辑与代码模型，偏好精炼输出', badge: 'DS', promptHint: '强化代码与逻辑推理，生成内容偏精简。' },
  { value: 'doubao-1.5-thinking-vision-pro-32k-250428', label: 'Doubao 1.5 Thinking Vision Pro · 32K', description: '多模态深度推理，兼顾图像理解与上下文分析', badge: 'DB', promptHint: '适合多模态推理，强调观察图像细节与说明。' },
  { value: 'doubao-seed-1.6-thinking-250715', label: 'Doubao Seed 1.6 Thinking', description: '轻量快响应，适合原型探索与快速验证', badge: 'DB', promptHint: '轻量快速迭代模型，适合初稿构思与探索。' }
]);

const selectedModelValue = ref(generationModelOptions.value[0].value);
const selectedModel = computed(() => generationModelOptions.value.find(m => m.value === selectedModelValue.value) || generationModelOptions.value[0]);
const filteredModelOptions = computed(() => {
  const keyword = modelSearchKeyword.value.trim().toLowerCase();
  if (!keyword) return generationModelOptions.value;
  return generationModelOptions.value.filter(m => (m.label + m.description).toLowerCase().includes(keyword));
});

// optimize / processing / typing internal
const showOptimizeArea = ref(false);
const optimizeInput = ref('');
const isProcessing = ref(false);
const isTyping = ref(false);
const typedContent = ref('');
const typingTimer = ref(null);
const processingTimer = ref(null);
const showGenerateSection = ref(false);
const runOptimizationNote = ref('');
const runSeed = ref(0);
const currentAction = ref(null);

const canOptimize = computed(() => !!optimizeInput.value.trim() && !!(props.promptInput || '').trim());
const isBusy = computed(() => isProcessing.value || isTyping.value);
const showComparison = computed(() => isTyping.value || !!typedContent.value.trim());

const processingMessage = computed(() => '正在为你生成智能提示词');

const escapeHtml = (str = '') =>
  str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const formatWithPlaceholders = (str = '') => {
  if (!str) return '';
  return escapeHtml(str).replace(/(\{\{[\s\S]*?\}\})/g, '<span class="placeholder-highlight">$1</span>');
};

const formattedTypedContent = computed(() => formatWithPlaceholders(typedContent.value));
const formattedOriginalContent = computed(() => formatWithPlaceholders(props.promptInput || ''));

const cleanupOptimizeTimers = () => {
  if (typingTimer.value) {
    clearInterval(typingTimer.value);
    typingTimer.value = null;
  }
  if (processingTimer.value) {
    clearTimeout(processingTimer.value);
    processingTimer.value = null;
  }
};

const resetOptimizeState = () => {
  cleanupOptimizeTimers();
  isProcessing.value = false;
  isTyping.value = false;
  typedContent.value = '';
};

const runTypewriter = (content) => {
  if (!content) return;
  resetOptimizeState();
  isProcessing.value = true;
  processingTimer.value = setTimeout(() => {
    isProcessing.value = false;
    isTyping.value = true;
    let index = 0;
    typedContent.value = '';
    typingTimer.value = setInterval(() => {
      typedContent.value += content[index] || '';
      index += 1;
      if (index >= content.length) {
        cleanupOptimizeTimers();
        isTyping.value = false;
      }
    }, 16);
  }, 700);
};

onBeforeUnmount(() => {
  cleanupOptimizeTimers();
});

// build optimized prompt (simple local version)
const buildOptimizedPrompt = (source, optimizationNote = '') => {
  const normalizedSource = (source && source.trim()) || '请结合业务背景，生成一个结构化且可执行的高质量提示词。';
  const sections = [
    `🤖 当前模型：${selectedModel.value.label}`,
    selectedModel.value.promptHint || '',
    '🎯 原始提示词',
    normalizedSource,
    '✨ 优化方向',
    optimizationNote.trim() || '从角色、输入、步骤与输出格式四个维度，自动进行结构化强化。'
  ];
  sections.push('📋 建议结构', '1. 角色与目标：交代身份、目标与使用背景；', '2. 关键输入：列出必须引用的数据与约束；', '3. 执行步骤：分点说明思考或生成顺序；', '4. 输出规范：定义格式、语言与字数。');
  return sections.filter(Boolean).join('\n\n');
};

// local actions
const openTemplateDialog = () => {
  emit('open-template-dialog');
};

const copyTemplatePreview = () => {
  emit('copy-template-preview');
};

const handleModelChange = (val) => {
  selectedModelValue.value = val;
  modelPopoverVisible.value = false;
};

const startOptimize = () => {
  if (!optimizeInput.value.trim() || !props.promptInput.trim()) return;
  const content = buildOptimizedPrompt(props.promptInput, optimizeInput.value.trim());
  runTypewriter(content);
  showOptimizeArea.value = false;
  runOptimizationNote.value = optimizeInput.value.trim();
  runSeed.value += 1;
  showGenerateSection.value = true;
};

const cancelOptimize = () => {
  showOptimizeArea.value = false;
  optimizeInput.value = '';
  resetOptimizeState();
};

const submit = () => {
  emit('submit');
};

const generateBack = () => {
  emit('generate-back');
};

const promptModel = computed({
  get: () => props.promptInput,
  set: (v) => emit('update:promptInput', v)
});

const optimizeInputModel = computed({
  get: () => optimizeInput.value,
  set: (v) => (optimizeInput.value = v)
});
</script>

<style scoped>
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

/* 生成按钮 - 输入框内右下角 */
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

@media (max-width: 1200px) {
  .template-builder {
    grid-template-columns: 1fr;
  }
}

</style>