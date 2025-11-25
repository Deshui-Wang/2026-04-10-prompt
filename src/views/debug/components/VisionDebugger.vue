<template>
  <div class="vision-debugger">
    <section class="page-header">
      <div class="page-header-main">
        <div class="case-row">
          <div class="case-info">
            <div class="case-title-line">
              <h2>{{ currentCase.title }}</h2>
              <div class="case-title-actions">
                <div class="page-header-actions">
                  <el-tag type="success" effect="plain">V1</el-tag>
                </div>
                <div class="case-switch-trigger model-selector-trigger" role="button" tabindex="0"
                  @click="caseSelectorVisible = true" @keyup.enter="caseSelectorVisible = true">
                  <div class="model-selector-text">
                    <span class="model-selector-name">切换案例</span>
                  </div>
                </div>
              </div>
            </div>
            <p>{{ currentCase.subtitle }}</p>
          </div>
          <div class="case-stats">
            <div class="case-stat-item">
              <span class="case-stat-label">调试次数</span>
              <span class="case-stat-value">{{ currentCase.debugCount }}</span>
            </div>
            <div class="case-stat-divider" />
            <div class="case-stat-item">
              <span class="case-stat-label">调试分数</span>
              <span class="case-stat-value">{{ currentCase.debugScore }} 分</span>
            </div>
          </div>
        </div>
      </div>

    </section>

    <el-dialog v-model="caseSelectorVisible" title="选择项目案例" width="520px" destroy-on-close class="case-selector-dialog">
      <div class="case-selector-list">
        <div v-for="caseItem in caseList" :key="caseItem.id" class="case-selector-item"
          :class="{ active: caseItem.id === currentCase.id }" @click="handleSelectCase(caseItem)">
          <div class="case-selector-content">
            <div class="case-selector-text">
              <div class="case-selector-title">{{ caseItem.title }}</div>
              <div class="case-selector-meta">{{ caseItem.updatedAt }}</div>
            </div>
            <div class="case-selector-meta-info">
              <div class="case-selector-stats">
                <div class="case-selector-stat">
                  <span class="case-selector-stat-label">调试次数</span>
                  <span class="case-selector-stat-value">{{ caseItem.debugCount }}</span>
                </div>
                <div class="case-selector-stat-divider" />
                <div class="case-selector-stat">
                  <span class="case-selector-stat-label">调试分数</span>
                  <span class="case-selector-stat-value">{{ caseItem.debugScore }} 分</span>
                </div>
              </div>
              <el-tag v-if="caseItem.id === currentCase.id" type="success" size="small">
                当前
              </el-tag>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>

    <el-row :gutter="20">
      <!-- 左侧：Prompt 编辑 -->
      <el-col :span="12">
        <el-card class="prompt-editor-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <div class="card-header-left">
                <span>调试 Prompt</span>
              </div>
              <div class="card-header-actions">
                <el-button type="primary" size="small" class="run-button" :loading="isGenerating"
                  @click="generateResponse">
                  <el-icon class="run-button-icon">
                    <VideoPlay />
                  </el-icon>
                  <span>{{ isGenerating ? '生成中...' : '生成模型回答' }}</span>
                </el-button>
              </div>
            </div>
          </template>

          <div class="prompt-toolbar">
            <div class="prompt-toolbar-left">
              <el-button size="small" class="variable-fill-button" @click="openVariablePanel">
                填写变量
              </el-button>
            </div>
            <div class="prompt-toolbar-right">
              <span class="prompt-action-link prompt-action-optimize" @click="toggleOptimizeArea">
                优化你的 Prompt
              </span>
              <el-divider direction="vertical" />
              <span class="prompt-action-link prompt-action-review" @click="openQualityDialog">
                检查 Prompt 质量
              </span>
            </div>
          </div>

          <div class="prompt-main">
            <div class="prompt-main-left">
              <el-input v-model="promptText" type="textarea" :rows="22" class="prompt-textarea"
                placeholder="输入你的提示词，使用 {{变量名}} 作为占位符，例如 {{image}}"
                @input="extractVariables" />

              <transition name="fade">
                <div v-if="showOptimizeArea" class="optimize-area">
                  <div class="optimize-area-header">
                    <span class="optimize-area-title">补充你的优化诉求</span>
                    <el-link type="primary" :underline="false" @click="toggleOptimizeArea">
                      收起
                    </el-link>
                  </div>
                  <el-input v-model="optimizeInput" type="textarea" :rows="3"
                    placeholder="你希望如何优化当前 Prompt？例如：结构更清晰、补充示例、增加安全约束等。" />
                  <div class="optimize-actions">
                    <el-button type="primary" size="small" :disabled="!optimizeInput.trim() || isOptimizing"
                      :loading="isOptimizing" @click="handleOptimizePrompt">
                      发送
                    </el-button>
                  </div>
                </div>
              </transition>
            </div>

            <transition name="el-fade-in">
              <div v-if="showVariablePanel" class="inline-variable-panel">
                <div class="inline-variable-header">
                  <div class="inline-variable-header-left">
                    <span class="inline-variable-title">变量内容</span>
                  </div>
                  <el-button text size="small" @click="showVariablePanel = false">收起</el-button>
                </div>

                <div v-if="variables.length > 0" class="inline-variable-list">
                  <div v-for="variable in variables" :key="variable" class="inline-variable-item">
                    <div class="inline-variable-item-header">
                      <span class="inline-variable-name">{{ variable }}</span>
                      <el-tag size="small" type="info">必填</el-tag>
                    </div>
                    <div class="inline-variable-type">
                      <span class="inline-variable-type-label">内容类型</span>
                      <el-select
                        :model-value="getVariableMode(variable)"
                        size="small"
                        class="inline-variable-select"
                        @change="value => handleVariableModeChange(variable, value)"
                      >
                        <el-option label="文字" value="text" />
                        <el-option label="图片" value="image" />
                      </el-select>
                    </div>
                    <div v-if="getVariableMode(variable) === 'text'" class="inline-variable-input">
                      <el-input
                        v-model="variableValues[variable]"
                        type="textarea"
                        :rows="4"
                        :placeholder="`粘贴或输入 ${variable} 的内容`"
                        resize="none"
                      />
                    </div>
                    <div v-else class="inline-variable-input inline-variable-input--image">
                      <el-upload
                        class="variable-upload"
                        drag
                        action="#"
                        :show-file-list="false"
                        :auto-upload="false"
                        accept="image/*"
                        :before-upload="file => handleImageBeforeUpload(variable, file)"
                      >
                        <template v-if="variableImagePreviews[variable]">
                          <div class="variable-upload-preview">
                            <img :src="variableImagePreviews[variable].url" alt="变量图片" />
                          </div>
                          <div class="variable-upload-meta">
                            <span class="variable-upload-name">{{ variableImagePreviews[variable].name }}</span>
                            <el-button text size="small" @click.stop="removeVariableImage(variable)">重新上传</el-button>
                          </div>
                        </template>
                        <template v-else>
                          <div class="variable-upload-placeholder">
                            <el-icon class="variable-upload-icon">
                              <UploadFilled />
                            </el-icon>
                            <p>点击或拖拽上传图片</p>
                            <span class="variable-upload-hint">支持 JPG / PNG / WebP</span>
                          </div>
                        </template>
                      </el-upload>
                    </div>
                    <div class="inline-variable-actions">
                      <el-button size="small" class="ai-fill-button" @click="aiFillVariable(variable)">
                        <el-icon class="ai-fill-icon">
                          <MagicStick />
                        </el-icon>
                        <span>AI 帮写</span>
                      </el-button>
                    </div>
                  </div>
                </div>
                <el-empty v-else description="使用 {{变量名}} 声明占位符后，变量会自动出现在这里" />
              </div>
            </transition>
          </div>

        </el-card>
      </el-col>

      <!-- 右侧：结果和模型选择 -->
      <el-col :span="12">
        <el-card class="response-card" shadow="hover">
          <template #header>
            <div class="response-header">
              <div class="response-title-wrap">
                <span class="response-title">模型回答</span>
              </div>
              <div class="model-selector-trigger" role="button" tabindex="0" @click="modelSelectorVisible = true"
                @keyup.enter="modelSelectorVisible = true">
                <div class="model-selector-text">
                  <span class="model-selector-name">{{ currentModel.name }}</span>
                </div>
                <el-icon class="model-selector-icon">
                  <Setting />
                </el-icon>
              </div>
            </div>
          </template>

          <div v-if="modelResponse" class="response-content">
            <div class="response-text">{{ modelResponse }}</div>
            <el-divider />
            <div class="response-meta">
              <el-space>
                <el-tag type="success">
                  <el-icon>
                    <Clock />
                  </el-icon>
                  {{ responseTime }}ms
                </el-tag>
                <el-tag type="info">
                  <el-icon>
                    <Document />
                  </el-icon>
                  {{ responseTokens }} tokens
                </el-tag>
              </el-space>
            </div>
          </div>
          <el-empty v-else description="点击左侧「生成模型回答」后，大模型输出会显示在这里" />
        </el-card>

        <el-drawer v-model="modelSelectorVisible" title="模型选择" size="420px" direction="rtl">
          <div class="model-selector-drawer">
            <h4 class="model-selector-title">内置模型 · {{ modelOptions.length }}</h4>
            <el-scrollbar max-height="520px">
              <div v-for="model in modelOptions" :key="model.id" class="model-option-item"
                :class="{ active: currentModel.id === model.id }"
                @click="currentModel = model; modelSelectorVisible = false">
                <div class="model-main">
                  <div class="model-avatar" />
                  <div class="model-info">
                    <div class="model-name">{{ model.name }}</div>
                    <div class="model-subtitle">{{ model.id }}</div>
                  </div>
                  <el-icon v-if="currentModel.id === model.id" class="model-active-icon" color="#3b82f6">
                    <Check />
                  </el-icon>
                </div>
              </div>
            </el-scrollbar>
          </div>
        </el-drawer>

        <el-dialog v-model="qualityDialogVisible" title="Prompt 修改建议" width="960px" destroy-on-close>
          <div class="quality-dialog">
            <div class="quality-dialog-left">
              <h4 class="quality-title">当前 Prompt</h4>
              <div class="quality-prompt-box">
                <pre>{{ promptText }}</pre>
              </div>
            </div>
            <div class="quality-dialog-right">
              <h4 class="quality-title">修改建议</h4>
              <div class="quality-suggestion-list">
                <div v-for="(suggestion, index) in suggestions" :key="index" class="quality-suggestion-item">
                  <div class="suggestion-header">
                    <el-tag :type="suggestion.type" size="small">
                      {{ suggestion.category }}
                    </el-tag>
                    <span class="suggestion-title">{{ suggestion.title }}</span>
                  </div>
                  <div class="suggestion-content">{{ suggestion.content }}</div>
                </div>
              </div>
            </div>
          </div>
          <template #footer>
            <el-button @click="qualityDialogVisible = false">关闭</el-button>
          </template>
        </el-dialog>

        <el-card class="steps-card" shadow="hover">
          <h4>按以下步骤调试 Prompt：</h4>
          <ol>
            <li>填写 Prompt 并补充变量内容（支持 AI 自动生成）</li>
            <li>点击左侧「生成模型回答」，获取模型输出</li>
            <li>点击「检查 Prompt 质量」查看系统给出的修改建议</li>
          </ol>
          <el-alert type="warning" title="页面内容为调试示例，不代表平台立场" :closable="false" show-icon />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue';
import { ElMessage } from 'element-plus';
import {
  VideoPlay,
  Clock,
  Document,
  Setting,
  Check,
  MagicStick,
  UploadFilled,
} from '@element-plus/icons-vue';
import { visionVariableValues } from './constants/visionVariableValues';

const caseSelectorVisible = ref(false);
const caseList = ref([
  {
    id: 'case-complaint-reply',
    title: '发票自动识别并提取字段信息',
    subtitle: '视觉理解 · 客服投诉理解场景',
    sceneTag: '视觉理解调试',
    debugCount: 89,
    debugScore: 64,
    updatedAt: '2025-11-21 13:57:25'
  },
  {
    id: 'case-research-grant',
    title: '论文专利等科研项目生成',
    subtitle: '文本理解 · 科研项目梳理场景',
    sceneTag: '文本理解调试',
    debugCount: 86,
    debugScore: 91,
    updatedAt: '2025-11-21 13:52:13'
  },
  {
    id: 'case-ai-history-1',
    title: '阐述人工智能发展历程',
    subtitle: '文本生成 · 知识普及场景',
    sceneTag: '文本理解调试',
    debugCount: 54,
    debugScore: 88,
    updatedAt: '2025-11-19 18:15:53'
  },
  {
    id: 'case-ai-history-2',
    title: '阐述人工智能发展历程',
    subtitle: '文本生成 · 知识普及场景',
    sceneTag: '文本理解调试',
    debugCount: 32,
    debugScore: 85,
    updatedAt: '2025-11-19 18:02:53'
  }
]);
const selectedCaseId = ref(caseList.value[0]?.id ?? '');
const fallbackCase = {
  id: '',
  title: '--',
  subtitle: '',
  sceneTag: '',
  debugCount: 0,
  debugScore: 0,
  updatedAt: ''
};
const currentCase = computed(() => {
  return caseList.value.find(item => item.id === selectedCaseId.value) ?? caseList.value[0] ?? fallbackCase;
});

const promptText = ref('');
const variables = ref([]);
const variableValues = ref({});
const variableModes = ref({});
const variableImagePreviews = ref({});
const modelResponse = ref('');
const responseTime = ref(0);
const responseTokens = ref(0);
const isGenerating = ref(false);

const modelSelectorVisible = ref(false);

const modelOptions = [
  {
    id: 'deepseek-v3-0324',
    name: 'Deepseek-v3-0324'
  },
  {
    id: 'doubao-1.5-thinking-vision-pro-32k-250428',
    name: 'doubao-1.5-thinking-vision-pro-32k-250428'
  },
  {
    id: 'doubao-1.5-pro-32k-character-250228',
    name: 'doubao-1.5-pro-32k-character-250228'
  },
  {
    id: 'doubao-1.5-thinking-pro-32k-250415',
    name: 'doubao-1.5-thinking-pro-32k-250415'
  },
  {
    id: 'doubao-1.5-vision-pro-32k-250328',
    name: 'doubao-1.5-vision-pro-32k-250328'
  },
  {
    id: 'doubao-seed-1.6-thinking-250715',
    name: 'doubao-seed-1.6-thinking-250715'
  }
];

const currentModel = ref(modelOptions[0]);
const suggestions = ref([]);
const showVariablePanel = ref(false);
const showOptimizeArea = ref(false);
const optimizeInput = ref('');
const isOptimizing = ref(false);
let optimizeTypingTimer = null;
const qualityDialogVisible = ref(false);
const activeTab = ref('preview');
const handleSelectCase = caseItem => {
  if (caseItem.id === selectedCaseId.value) {
    caseSelectorVisible.value = false;
    return;
  }
  selectedCaseId.value = caseItem.id;
  caseSelectorVisible.value = false;
  ElMessage.success(`已切换到 ${caseItem.title}`);
};

const defaultVariableValues = { ...visionVariableValues };

const defaultVariableModes = {
  image: 'image'
};

const defaultPrompt = `你是一名视觉理解与客服合规写作专家，需基于客户上传的图片生成一封专业、真诚且可落地的投诉回复邮件。

请先仔细解读下方图片内容中的关键信息（例如：报错提示、金额、客户情绪）：

《客户上传的图片》
{{image}}
《客户上传的图片结束》

撰写邮件时需严格遵循以下要求：
一、语气要求：保持礼貌、真诚、专业、有同理心，避免使用防御性或指责性语言
二、结构要求：
  1. 开头感谢客户的反馈，明确表达对其遭遇的理解与诚恳致歉
  2. 中间 2–3 段结合图片信息说明问题原因、当前处理进度与补救方案，确保表述可验证、可执行
  3. 结尾给出明确的后续跟进方式（谁、在何时、以何种方式联系），并再次感谢客户理解
三、内容要求：
  - 全面覆盖图片体现的核心问题，不遗漏金额、步骤、客服承诺等重要细节
  - 使用清晰的小标题或序号，方便客户快速定位重点
  - 不夸大、不承诺无法兑现的内容，如需进一步信息要明确说明

请直接输出一封可发送给客户的中文邮件正文，不需要添加称呼中的客户姓名。`;

// 提取变量占位符
const extractVariables = () => {
  const regex = /\{\{(\w+)\}\}/g;
  const matches = [...promptText.value.matchAll(regex)];
  const newVariables = [...new Set(matches.map(m => m[1]))];

  variables.value = newVariables;

  newVariables.forEach(v => {
    if (!(v in variableValues.value)) {
      variableValues.value[v] = '';
    }
    if (!(v in variableModes.value)) {
      variableModes.value[v] = defaultVariableModes[v] ?? 'text';
    }
  });

  Object.keys(variableValues.value).forEach(key => {
    if (!newVariables.includes(key)) {
      delete variableValues.value[key];
      delete variableModes.value[key];
      delete variableImagePreviews.value[key];
    }
  });
};

// 控制变量面板展开
const openVariablePanel = () => {
  if (variables.value.length === 0) {
    ElMessage.info('尚未检测到变量，请先在 Prompt 中使用 {{变量名}} 格式，例如 {{image}}。');
    return;
  }
  showVariablePanel.value = true;
};

// 填充后的 Prompt
const filledPrompt = computed(() => {
  let result = promptText.value;
  Object.entries(variableValues.value).forEach(([key, value]) => {
    const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
    result = result.replace(regex, value || `[${key}]`);
  });
  return result;
});

const hasVariableValue = (key) => Boolean(variableValues.value[key]?.trim());

const getVariableMode = (key) => variableModes.value[key] ?? 'text';

const handleVariableModeChange = (key, mode) => {
  variableModes.value[key] = mode;
  if (mode === 'text') {
    variableValues.value[key] = typeof variableValues.value[key] === 'string' ? variableValues.value[key] : '';
    delete variableImagePreviews.value[key];
    return;
  }
  if (mode === 'image') {
    variableValues.value[key] = '';
  }
};

const handleImageBeforeUpload = (key, file) => {
  const reader = new FileReader();
  reader.onload = event => {
    const result = event.target?.result ?? '';
    variableValues.value[key] = result;
    variableImagePreviews.value[key] = {
      name: file.name,
      url: result
    };
  };
  reader.readAsDataURL(file);
  return false;
};

const removeVariableImage = (key) => {
  variableValues.value[key] = '';
  delete variableImagePreviews.value[key];
};

// 生成模型回答
const generateResponse = async () => {
  const emptyVars = variables.value.filter(v => !hasVariableValue(v));
  if (emptyVars.length > 0) {
    ElMessage.warning(`请填充以下变量：${emptyVars.join(', ')}`);
    return;
  }

  isGenerating.value = true;
  const startTime = Date.now();

  try {
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    modelResponse.value = `这是基于你的提示词生成的模拟回答。\n\n你的提示词已经包含了明确的指令和上下文信息。AI理解了你的需求，并按照要求生成了相应的内容。\n\n【模拟输出】\n根据你提供的提示词，我已经理解了任务要求。这个回答展示了AI如何根据提示词中的指令和变量值来生成针对性的内容。`;
    
    responseTime.value = Date.now() - startTime;
    responseTokens.value = Math.floor(Math.random() * 500) + 200;
    
    generateSuggestions();
    ElMessage.success('生成成功！');
  } catch (error) {
    ElMessage.error('生成失败：' + error.message);
  } finally {
    isGenerating.value = false;
  }
};

const toggleOptimizeArea = () => {
  showOptimizeArea.value = !showOptimizeArea.value;
};

const openQualityDialog = () => {
  qualityDialogVisible.value = true;
  if (suggestions.value.length === 0) {
    generateSuggestions();
  }
};

// 生成优化建议
const generateSuggestions = () => {
  suggestions.value = [
    {
      type: 'success',
      category: '结构设计',
      title: '步骤拆解清晰',
      content: '当前 Prompt 已将任务拆解为「阅读投诉 → 阅读解决方案 → 撰写邮件」三个步骤，有助于模型逐步理解与输出。',
    },
    {
      type: 'warning',
      category: '输出可控性',
      title: '进一步约束邮件结构',
      content: '可以为回复邮件增加更明确的小标题或项目符号格式要求，例如「一、理解投诉要点；二、致歉与共情；三、解决方案说明；四、后续跟进承诺」。',
    },
    {
      type: 'info',
      category: '鲁棒性',
      title: '补充异常情况说明',
      content: '可在 Prompt 中补充：当投诉信息不完整或方案库中没有直接匹配的方案时，模型应该如何回应（例如先澄清关键信息，再给出临时安抚措辞）。',
    }
  ];
};

// 根据优化诉求模拟「优化后的 Prompt」内容
const buildOptimizedPrompt = (source, wish) => {
  if (!wish.trim()) return source;

  return `${source}

----------------
【基于你的优化诉求，系统为 Prompt 做了结构化重写示例】

你的优化诉求：${wish}

在此基础上，建议你将 Prompt 拆解为「任务目标」「输入信息」「输出格式」「约束条件」四个部分，并用更规范的分段和编号方式呈现。

（以下为示例重写，仅作参考，请结合实际业务再做调整）

${source}`;
};

// 处理「发送」优化诉求：对左侧 Prompt 做打字机式重写展示
const handleOptimizePrompt = () => {
  if (!promptText.value.trim()) {
    ElMessage.warning('请先在左侧填写 Prompt 再进行优化～');
    return;
  }
  if (!optimizeInput.value.trim()) {
    ElMessage.info('请先补充你的优化诉求～');
    return;
  }

  if (optimizeTypingTimer) {
    clearInterval(optimizeTypingTimer);
    optimizeTypingTimer = null;
  }

  const source = promptText.value;
  const target = buildOptimizedPrompt(source, optimizeInput.value);

  isOptimizing.value = true;
  promptText.value = '';
  let index = 0;

  optimizeTypingTimer = window.setInterval(() => {
    promptText.value += target[index];
    index += 1;
    if (index >= target.length) {
      clearInterval(optimizeTypingTimer);
      optimizeTypingTimer = null;
      isOptimizing.value = false;
    }
  }, 18);
};

// 复制当前 Prompt
const copyPrompt = () => {
  navigator.clipboard.writeText(promptText.value);
  ElMessage.success('Prompt 已复制');
};

// 复制填充后的Prompt
const copyFilledPrompt = () => {
  navigator.clipboard.writeText(filledPrompt.value);
  ElMessage.success('已复制到剪贴板');
};

// 按变量维度模拟「AI 帮写」效果（打字机形式）
const typingTimers = {};

const aiFillVariable = (name) => {
  const content =
    defaultVariableValues[name] ||
    `这是为「${name}」模拟生成的示例内容，用于展示「AI 帮写」效果，你可以根据实际业务进行修改。`;

  if (typingTimers[name]) {
    clearInterval(typingTimers[name]);
  }

  variableValues.value[name] = '';
  let index = 0;

  typingTimers[name] = window.setInterval(() => {
    variableValues.value[name] += content[index];
    index += 1;
    if (index >= content.length) {
      clearInterval(typingTimers[name]);
      typingTimers[name] = null;
    }
  }, 30);
};

onBeforeUnmount(() => {
  Object.keys(typingTimers).forEach((key) => {
    if (typingTimers[key]) {
      clearInterval(typingTimers[key]);
    }
  });
  if (optimizeTypingTimer) {
    clearInterval(optimizeTypingTimer);
    optimizeTypingTimer = null;
  }
});

const snippets = {
  image: `《客户上传的图片》
{{image}}
《客户上传的图片结束》`
};

const insertSnippet = (type) => {
  const snippet = snippets[type];
  if (!snippet) return;
  if (promptText.value.includes(snippet)) {
    ElMessage.info('该段内容已存在');
    return;
  }
  promptText.value = `${promptText.value.trim()}\n\n${snippet}`;
  extractVariables();
  ElMessage.success('已插入模板段落');
};

const highlightVariables = () => {
  if (variables.value.length === 0) {
    ElMessage.info('尚未检测到变量，请先在 Prompt 中使用 {{变量名}} 格式');
    return;
  }
  ElMessage.success(`已识别 ${variables.value.length} 个变量，可点击「填写变量」在左侧浮窗中补充内容`);
};

// 清空
const clearAll = () => {
  promptText.value = '';
  variableValues.value = {};
  variables.value = [];
  modelResponse.value = '';
  suggestions.value = [];
  activeTab.value = 'preview';
};

// 初始化示例
const initExample = () => {
  promptText.value = defaultPrompt;
  extractVariables();
  variableValues.value = { ...defaultVariableValues };
  variableModes.value = { ...defaultVariableModes };
};

initExample();
</script>

<style scoped>
.vision-debugger {
  margin-top: 20px;
  --top-action-height: 44px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
  padding: 16px 24px;
  margin-bottom: 20px;
  border: 1px solid #ebeef5;
  border-radius: 12px;
  background: #fff;
}

.page-header-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.case-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
}

.case-info {
  flex: 1;
  min-width: 240px;
}

.case-title-line {
  display: flex;
  align-items: center;
  gap: 12px;
}

.case-title-line h2 {
  margin: 0;
  font-size: 20px;
  color: #303133;
}

.case-info p {
  margin: 4px 0 0;
  color: #909399;
  font-size: 13px;
}

.case-title-actions {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}

.case-switch-trigger {
  --model-selector-bg: #f4f7ff;
  --model-selector-border: #d7e3ff;
  --model-selector-hover-bg: #edf2ff;
  padding: 8px 14px;
  min-width: auto;
  white-space: nowrap;
}

.case-switch-trigger .model-selector-name {
  font-size: 13px;
}

.case-stats {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 18px;
  border-radius: 16px;
  background: #f4f7ff;
  min-width: 240px;
}

.case-stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  text-align: center;
  min-width: 96px;
}

.case-stat-label {
  font-size: 12px;
  color: #8a94a6;
}

.case-stat-value {
  font-size: 20px;
  font-weight: 600;
  color: #1f2a37;
}

.case-stat-divider {
  width: 1px;
  height: 42px;
  background: rgba(99, 123, 255, 0.3);
}

.scenario-pill {
  padding: 4px 12px;
  border-radius: 999px;
  background: #ecf5ff;
  color: #409eff;
  font-size: 12px;
  font-weight: 600;
  align-self: flex-start;
}

.page-header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.case-selector-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.case-selector-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px;
  border: 1px solid #ebeef5;
  border-radius: 12px;
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease;
}

.case-selector-item:hover {
  border-color: #a5b4fc;
  background: #f8faff;
}

.case-selector-item.active {
  border-color: #5c7cfa;
  background: #f0f5ff;
}

.case-selector-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
}

.case-selector-meta-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.case-selector-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.case-selector-title {
  font-size: 15px;
  color: #303133;
  font-weight: 600;
}

.case-selector-meta {
  font-size: 12px;
  color: #909399;
}

.case-selector-stats {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 6px 12px;
  border-radius: 999px;
  background: #f4f7ff;
}

.case-selector-stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 72px;
}

.case-selector-stat-label {
  font-size: 11px;
  color: #8a94a6;
}

.case-selector-stat-value {
  font-size: 14px;
  font-weight: 600;
  color: #1f2a37;
  white-space: nowrap;
}

.case-selector-stat-divider {
  width: 1px;
  height: 28px;
  background: rgba(99, 123, 255, 0.25);
}

.prompt-meta-card,
.prompt-editor-card,
.variable-card,
.response-card,
.suggestions-card,
.steps-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.card-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
}

.card-header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.prompt-tip {
  margin-bottom: 16px;
}

.prompt-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 13px;
  color: #606266;
}

.prompt-toolbar-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.variable-fill-button {
  --variable-button-bg: #f4f7ff;
  --variable-button-border: #d7e3ff;
  --variable-button-hover-bg: #edf2ff;
  --variable-button-text: #1d4ed8;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0 16px !important;
  min-height: var(--top-action-height);
  border-radius: 12px !important;
  border: 1px solid var(--variable-button-border) !important;
  background: var(--variable-button-bg) !important;
  color: var(--variable-button-text) !important;
  font-weight: 600;
  box-shadow: none;
  transition: all 0.2s ease;
}

.variable-fill-button:hover,
.variable-fill-button:focus-visible {
  border-color: #b4c7ff !important;
  background: var(--variable-button-hover-bg) !important;
  color: var(--variable-button-text) !important;
  box-shadow: 0 6px 14px rgba(59, 130, 246, 0.15);
}

.variable-fill-button:focus-visible {
  outline: none;
}

.prompt-toolbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.prompt-toolbar-right :deep(.el-divider--vertical) {
  margin: 0;
  height: 16px;
}

.prompt-main {
  display: flex;
  align-items: stretch;
  gap: 12px;
}

.prompt-main-left {
  flex: 1;
  min-width: 0;
}

.prompt-textarea :deep(.el-textarea__inner) {
  background: #f7f8fa;
  font-family: 'Menlo', 'SFMono-Regular', Consolas, monospace;
  line-height: 1.7;
  min-height: 320px;
}

.prompt-action-link {
  cursor: pointer;
  font-weight: 500;
  color: #7c4dff;
  transition: color 0.2s ease;
}

.prompt-action-link:hover {
  color: #5e35b1;
}

.prompt-action-optimize::before {
  content: '✨ ';
}

.optimize-area {
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid #e9d7ff;
  background: #f9f5ff;
}

.optimize-area-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.optimize-area-title {
  font-size: 13px;
  font-weight: 600;
  color: #5e35b1;
}

.optimize-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 8px;
}

.quality-dialog {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 16px;
}

.quality-title {
  margin: 0 0 8px;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.quality-prompt-box {
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #ebeef5;
  background: #f9fafb;
  max-height: 420px;
  overflow: auto;
}

.quality-prompt-box pre {
  margin: 0;
  white-space: pre-wrap;
  font-size: 13px;
  line-height: 1.7;
  color: #606266;
}

.quality-suggestion-list {
  max-height: 420px;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.quality-suggestion-item {
  padding: 12px;
  border-radius: 8px;
  background: #f9fafb;
  border-left: 4px solid #7c4dff;
}

.run-button {
  --run-gradient-start: #5c7cfa;
  --run-gradient-end: #8b5cf6;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 11px 22px;
  min-height: var(--top-action-height);
  border-radius: 12px;
  border: none;
  background-image: linear-gradient(120deg, var(--run-gradient-start), var(--run-gradient-end));
  color: #fff;
  font-weight: 600;
  letter-spacing: 0.02em;
  box-shadow: var(--run-button-shadow);
  transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
}

.run-button:hover:not(.is-disabled):not(.is-loading) {
  transform: translateY(-1px) scale(1.01);
  box-shadow: 0 18px 30px rgba(90, 88, 255, 0.4);
}

.run-button:active {
  transform: scale(0.99);
}

.run-button:focus-visible {
  outline: 3px solid rgba(91, 123, 250, 0.35);
  outline-offset: 3px;
}

.run-button.is-loading,
.run-button.is-disabled {
  opacity: 0.85;
  box-shadow: 0 10px 20px rgba(90, 88, 255, 0.25);
}

.run-button-icon {
  font-size: 16px;
}

/* 左侧浮动变量面板样式 */
.inline-variable-panel {
  width: 320px;
  padding: 12px 14px;
  border-radius: 8px;
  border: 1px solid #ebeef5;
  background: #f9fafb;
  overflow: auto;
  flex-shrink: 0;
}

.inline-variable-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.inline-variable-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.inline-variable-title {
  font-size: 13px;
  font-weight: 600;
  color: #303133;
}

.inline-variable-tip {
  margin-bottom: 8px;
}

.inline-variable-layout {
  display: flex;
  gap: 12px;
  min-height: 280px;
}

.variable-sidebar {
  width: 150px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.variable-sidebar-item {
  padding: 10px;
  border-radius: 8px;
  border: 1px solid #ebeef5;
  background: #fff;
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease;
}

.variable-sidebar-item:hover {
  border-color: #c7d2fe;
}

.variable-sidebar-item.active {
  border-color: #5c7cfa;
  background: #eef2ff;
}

.variable-sidebar-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.variable-sidebar-name {
  font-size: 13px;
  font-weight: 600;
  color: #303133;
}

.variable-sidebar-meta {
  font-size: 12px;
  color: #909399;
}

.variable-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.variable-content-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.variable-content-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.variable-type-group :deep(.el-radio-button__inner) {
  padding: 6px 12px;
}

.variable-text-section,
.variable-upload-section {
  padding: 12px;
  border-radius: 10px;
  border: 1px solid #ebeef5;
  background: #fff;
}

.variable-section-title {
  font-size: 12px;
  font-weight: 600;
  color: #909399;
  margin-bottom: 6px;
}

.variable-hint {
  font-size: 12px;
  color: #a0aec0;
}

.variable-content-empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.inline-variable-item {
  border: 1px solid #ebeef5;
  border-radius: 10px;
  padding: 12px;
  background: #fff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
}

.inline-variable-name {
  font-size: 13px;
  font-weight: 600;
  color: #303133;
}

.inline-variable-type {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 8px 0;
}

.inline-variable-type-label {
  font-size: 12px;
  color: #909399;
}

.inline-variable-select {
  flex: 1;
}

.inline-variable-input {
  background: #f7f9fc;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  padding: 6px;
}

.inline-variable-input :deep(.el-textarea__inner) {
  border: none;
  background: transparent;
  box-shadow: none;
  padding: 0;
}

.inline-variable-input--image {
  padding: 0;
}

.variable-upload {
  width: 100%;
}

.variable-upload :deep(.el-upload) {
  width: 100%;
}

.variable-upload :deep(.el-upload-dragger) {
  width: 100%;
  border: none;
  background: transparent;
  padding: 0;
}

.variable-upload-placeholder {
  border: 1px dashed #cbd5f5;
  border-radius: 10px;
  padding: 20px 12px;
  text-align: center;
  background: #f5f7ff;
  color: #5c6ac4;
}

.variable-upload-icon {
  font-size: 28px;
}

.variable-upload-placeholder p {
  margin: 8px 0 4px;
  font-size: 13px;
  font-weight: 600;
}

.variable-upload-hint {
  font-size: 12px;
  color: #94a3b8;
}

.variable-upload-preview {
  width: 100%;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid #e5e7eb;
}

.variable-upload-preview img {
  width: 100%;
  display: block;
  object-fit: cover;
}

.variable-upload-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 4px;
}

.variable-upload-name {
  font-size: 13px;
  color: #303133;
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.inline-variable-actions {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.ai-fill-button {
  --ai-fill-gradient-start: #5c7cfa;
  --ai-fill-gradient-end: #8b5cf6;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0px;
  border-radius: 6px !important;
  border: none !important;
  background-image: linear-gradient(
    120deg,
    var(--ai-fill-gradient-start),
    var(--ai-fill-gradient-end)
  ) !important;
  color: #fff !important;
  font-weight: 600;
  letter-spacing: 0.01em;
  transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
}

.ai-fill-button:hover {
  transform: translateY(-1px) scale(1.01);
  box-shadow: 0 18px 30px rgba(90, 88, 255, 0.45);
}

.ai-fill-button:active {
  transform: scale(0.99);
}

.ai-fill-button:focus-visible {
  outline: 3px solid rgba(91, 123, 250, 0.35);
  outline-offset: 2px;
}

.ai-fill-button.is-disabled {
  opacity: 0.8;
  box-shadow: 0 10px 18px rgba(90, 88, 255, 0.25);
}

.ai-fill-icon {
  font-size: 16px;
}

.variable-card {
  display: flex;
  flex-direction: column;
}

.variable-list {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.variable-item {
  border: 1px solid #ebeef5;
  border-radius: 8px;
  padding: 12px;
  background: #fdfdfd;
}

.variable-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-weight: 600;
  color: #303133;
}

.variable-actions {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.fill-button {
  width: 100%;
}

.response-card .el-card__header {
  padding: 12px 20px;
}

.response-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.response-title-wrap {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.response-title {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.response-subtitle {
  font-size: 12px;
  color: #9ca3af;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}

.model-selector-trigger {
  --model-selector-bg: #f4f7ff;
  --model-selector-border: #d7e3ff;
  --model-selector-hover-bg: #edf2ff;
  --model-selector-text: #1d4ed8;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  min-height: var(--top-action-height);
  border-radius: 12px;
  border: 1px solid var(--model-selector-border);
  background: var(--model-selector-bg);
  color: var(--model-selector-text);
  cursor: pointer;
  transition: all 0.2s ease;
}

.model-selector-trigger:hover,
.model-selector-trigger:focus-visible {
  border-color: #b4c7ff;
  background: var(--model-selector-hover-bg);
  box-shadow: 0 6px 14px rgba(59, 130, 246, 0.15);
  outline: none;
}

.model-selector-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  line-height: 1.2;
}

.model-selector-label {
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #64748b;
}

.model-selector-name {
  font-size: 14px;
  font-weight: 600;
  color: inherit;
}

.model-selector-icon {
  font-size: 16px;
}

.response-content {
  padding: 16px;
  background: #f9fafb;
  border-radius: 8px;
}

.response-text {
  line-height: 1.8;
  white-space: pre-wrap;
  color: #606266;
}

.response-meta {
  margin-top: 12px;
}

.filled-prompt {
  padding: 16px;
}

.suggestion-item {
  padding: 16px;
  margin-bottom: 12px;
  background: #f9fafb;
  border-radius: 8px;
  border-left: 4px solid #409eff;
}

.suggestion-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.suggestion-title {
  font-weight: 600;
  color: #303133;
}

.suggestion-content {
  color: #606266;
  line-height: 1.6;
}

.model-selector-drawer {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.model-selector-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #111827;
}

.model-option-item {
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  background: #fff;
  transition: all 0.2s ease;
  cursor: pointer;
  margin-bottom: 10px;
}

.model-option-item:last-child {
  margin-bottom: 0;
}

.model-option-item:hover {
  border-color: #bfdbfe;
  background: #f0f7ff;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);
}

.model-option-item.active {
  border-color: #60a5fa;
  background: linear-gradient(135deg, #ecf4ff, #f9fbff);
  box-shadow: 0 8px 18px rgba(59, 130, 246, 0.12);
}

.model-main {
  display: flex;
  align-items: center;
  gap: 12px;
}

.model-avatar {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: linear-gradient(135deg, #93c5fd, #c4b5fd);
}

.model-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.model-name {
  font-size: 15px;
  font-weight: 600;
  color: #111827;
}

.model-subtitle {
  font-size: 12px;
  color: #6b7280;
}

.model-active-icon {
  margin-left: auto;
  font-size: 18px;
}

.steps-card h4 {
  margin: 0;
  font-size: 15px;
  color: #303133;
}

.steps-card ol {
  margin: 12px 0;
  padding-left: 18px;
  color: #606266;
  line-height: 1.8;
}

.steps-card li {
  margin-bottom: 4px;
}
</style>
