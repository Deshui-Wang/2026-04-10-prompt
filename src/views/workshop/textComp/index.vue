<template>
  <el-card class="main-task-card" shadow="hover">
    <div class="task-input-area">
      <!-- prompt -->
      <div class="prompt_wrap">
        <div class="_left">
          <h3 class="task-title">
            输入 Prompt
            <span @click="handleReset">重置</span>
          </h3>
          <el-input v-model="promptModel" type="textarea" :rows="10" placeholder="在此输入你的提示词..." class="prompt-textarea" :disabled="isBusy" />
        </div>
        <div class="_right" v-if="optimizeVisible">
          <h3 class="task-title">AI 优化建议</h3>
          <markdown-editor-wrap :content="optimizePrompts" :loading="optimizeLoading" />
        </div>
      </div>
      <!-- running -->
      <div class="running_btn">
        <el-button text class="optimize-trigger" @click="handleOptimize" :disabled="!promptModel || !optimizeFinished">✨ 优化你的 Prompt</el-button>
        <el-button type="primary" @click="handleSend" class="submit-button" size="large" :disabled="!promptModel || !optimizeFinished">运行</el-button>
      </div>
      <!-- chat -->
      <div class="chat_wrap" v-if="AnswersVisible">
        <div class="_left">
          <h3 class="task-title">模型回答--我输入的提示词</h3>
          <markdown-editor-wrap :content="modelAnswersPrompt" :loading="AnswersPromptLoading" />
        </div>
        <div class="_right" v-if="optimizePrompts && (modelAnswersAIPrompt || AnswersAIPromptLoading)">
          <h3 class="task-title">模型回答--AI优化后的提示词</h3>
          <markdown-editor-wrap :content="modelAnswersAIPrompt" :loading="AnswersAIPromptLoading" />
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount, nextTick } from 'vue';
import { ElMessageBox } from 'element-plus';

import markdownEditorWrap from '@/components/markdown/markdownEditorWarp.vue';
import { fetchSSE } from '@/utils/workflow';
import { useAuthStore } from '@/stores/auth';
const authStore = useAuthStore();

const props = defineProps({
  promptInput: { type: String, default: '' },
  curModel: { type: String,  default: '' },
});

const emit = defineEmits([
  'update:promptInput',
  'generate-back'
]);

// 1-prompt-工作台-开始优化 1promptgongzuotaikaishiyouhua
// 2-prompt-工作台-智能分析 2promptgongzuotaizhinengfenxi
// 3-prompt-提示词训练-提交评分 3prompttishicixunliantijiaopingfen


const optimizePrompts = ref(''); // 优化后的提示词
const optimizeVisible = ref(false); // 是否显示优化建议区域
const optimizeLoading = ref(false); // 优化加载状态
const optimizeFinished = ref(true); // 优化是否完成

const AnswersVisible = ref(false); // 是否显示模型回答区域
const modelAnswersPrompt = ref(''); // 模型回答-我输入的提示词
const AnswersPromptLoading = ref(false); // 模型回答-我输入的提示词加载状态
const modelAnswersAIPrompt = ref(''); // 模型回答-AI优化后的提示
const AnswersAIPromptLoading = ref(false); // 模型回答-AI优化后的提示加载状态

const btnLoading = ref(false)

// 触发优化提示词
const handleOptimize = () => {
  ElMessageBox.prompt("补充你的目标、风格或限制条件，我们将保留原始输入并给出改写建议。", "告诉AI想怎么优化", {
    confirmButtonText: "提交",
    cancelButtonText: "取消",
    inputValue: "",
    inputPlaceholder: "例如：进一步结构化；强调输出格式；参考某种写作风格等",
    inputType: "textarea",
    inputRows: 10,
  })
    .then(({ value }) => {
      console.log("用户输入的优化方向：", value);
      optimizeFn(value);
    })
    .catch(() => {
      
    });
};
// 优化提示词调用
const optimizeFn = async (str) => {
  const params = {
    inputs: {
      optimize: str,
      prompt: props.promptInput,
    },
    response_mode: 'streaming',
    user: authStore.userInfo?.userId || '',
    extend: {
      agentCode: '1promptgongzuotaikaishiyouhua',
    },
    isUsage: true,
  };

  const url = `${import.meta.env.VITE_APP_YCYT_API}/api-ai/bot/sse/botSSEWorkflows`;
  optimizePrompts.value = '';
  optimizeVisible.value = true;
  optimizeLoading.value = true;
  btnLoading.value = true;
  optimizeFinished.value = false;

  try {
    await fetchSSE(
      url,
      {
        ...params,
        onStart: () => {
          console.log('started');
        },
        onChunk: (chunk, parsed) => {
          if (!chunk) return;
          const wasEmpty = !optimizePrompts.value.trim();
          optimizePrompts.value += chunk;
          if (wasEmpty) {
            // 收到首个片段，关闭 loading 指示，但保持流式追加
            optimizeLoading.value = false;
            btnLoading.value = false;
          }
          // 每次追加后滚动到容器底部，确保最新内容可见
          scrollComparisonToBottom();
        },
        onFinish: () => {
          console.log('finished');
          optimizeLoading.value = false;
          btnLoading.value = false;
          optimizeFinished.value = true;
        },
        onError: (e) => {
          console.error(e);
          optimizeLoading.value = false;
          btnLoading.value = false;
          optimizeFinished.value = true;
        },
      },
      btnLoading
    );
  } catch (e) {
    console.error(e);
    optimizeLoading.value = false;
    btnLoading.value = false;
    optimizeFinished.value = true;
  }
};
// 运行
const handleSend = () => {
  AnswersVisible.value = true;
  // 如果有优化提示词
  if (optimizePrompts.value) {
    promptFn(props.promptInput, modelAnswersAIPrompt, AnswersAIPromptLoading);
  }
  promptFn(props.promptInput, modelAnswersPrompt, AnswersPromptLoading);
};
// 模型对话调用
const promptFn = async (str, promptRef, loadingRef) => {
  const params = {
    "extend": {
      "agentCode": "promp-zpzl-sx-chat"
    },
    "conversation_id": "",
    "inputs": {
      // "internet": "false",
      "model": props.curModel,
      // "file": "",
      // "note": "",
      // "kb_id": "",
      // "kb_key": "",
      // "extend": "[]"
    },
    "query": str,
    "user": `${authStore.userInfo?.userId}_${authStore.spaceid}` || '',
    // "files": [],
    "response_mode": "streaming",
  };

  const url = `${import.meta.env.VITE_APP_YCYT_API}/api-ai/bot/sse/botSSEChatMessages`;
  // reset target refs
  if (promptRef && typeof promptRef === 'object' && 'value' in promptRef) promptRef.value = '';
  if (loadingRef && typeof loadingRef === 'object' && 'value' in loadingRef) loadingRef.value = true;

  try {
    await fetchSSE(
      url,
      {
        ...params,
        onStart: () => {
          console.log('started');
        },
        onChunk: (chunk, parsed) => {
          if (!chunk) return;
          const wasEmpty = !(promptRef && promptRef.value && promptRef.value.trim());
          if (promptRef && typeof promptRef === 'object' && 'value' in promptRef) {
            promptRef.value += chunk;
          }
          if (wasEmpty && loadingRef && typeof loadingRef === 'object' && 'value' in loadingRef) {
            loadingRef.value = false;
          }
          // 每次追加后滚动到容器底部，确保最新内容可见
          scrollComparisonToBottom();
        },
        onFinish: () => {
          console.log('finished');
          if (loadingRef && typeof loadingRef === 'object' && 'value' in loadingRef) loadingRef.value = false;
        },
        onError: (e) => {
          console.error(e);
          if (loadingRef && typeof loadingRef === 'object' && 'value' in loadingRef) loadingRef.value = false;
        },
      },
      btnLoading
    );
  } catch (e) {
    console.error(e);
    if (loadingRef && typeof loadingRef === 'object' && 'value' in loadingRef) loadingRef.value = false;
  }
}
// 重置
const handleReset = () => {
  emit('update:promptInput', '');
  optimizePrompts.value = '';
  optimizeVisible.value = false;
  optimizeLoading.value = false;
  optimizeFinished.value = true;
  AnswersVisible.value = false;
  modelAnswersPrompt.value = '';
  AnswersPromptLoading.value = false;
  modelAnswersAIPrompt.value = '';
  AnswersAIPromptLoading.value = false;

};



const modelSearchKeyword = ref('');
const modelPopoverVisible = ref(false);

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

// 在 Markdown 渲染完成后滚动对比区到底部（使用两次 nextTick 更稳健）
const scrollComparisonToBottom = async () => {
  try {
    await nextTick();
    await nextTick();
    // try to scroll all comparison bodies in case multiple exist
    const els = document.querySelectorAll('.markdownEditor_wrap');
    els.forEach((el) => {
      try { el.scrollTop = el.scrollHeight; } catch (e) {}
    });
  } catch (e) {
    // noop
  }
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



const handleModelChange = (val) => {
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

<style scoped lang="scss">
/* 主要任务卡片 */
.main-task-card {
  border-radius: 16px;
  overflow: hidden;
  height: 100%;
}

.main-task-card :deep(.el-card__body) {
  padding: 24px;
  height: 100%;
  overflow: auto;
}

.task-input-area {
  display: flex;
  flex-direction: column;
  gap: 22px;
  min-height: 400px;

  .prompt_wrap{
    display: flex;
    height: 432px;
    gap: 20px;
    ._left, ._right{
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    ._left{
      :deep(.el-textarea__inner){
        resize: none;
      }
    }
 
  }

  .running_btn{
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 16px;
  }

  .chat_wrap{
    display: flex;
    height: 432px;
    gap: 20px;
    ._left, ._right{
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

  }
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

.task-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;

  span{
    font-size: 14px;
    margin-left: 16px;
    cursor: pointer;
    border: 1px solid #999;
    font-weight: 400;
    padding: 2px 8px;
    border-radius: 4px;
    color: #666;
  }
}

.mode-buttons {
  display: flex;
  gap: 12px;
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
  min-width: 280px;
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
  flex: 1;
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
  gap: 12px;
  justify-content: flex-end;
  align-items: center;
}

.start-optimize-btn {
  font-weight: 500;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
  transition: all 0.2s;
}

.start-optimize-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(99, 102, 241, 0.4);
}

.cancel-optimize-btn {
  color: #909399;
}

.cancel-optimize-btn:hover {
  color: #606266;
  background-color: transparent;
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