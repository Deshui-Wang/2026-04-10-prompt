<template>
  <div class="dialogue-container">
    <!-- 左侧容器：输入Prompt -->
    <div class="left-container">
      <el-card class="prompt-card" shadow="hover">
        <!-- 标题行：标题 + 模型选择器 -->
        <div class="prompt-title-row">
          <h3 class="prompt-title">输入 Prompt</h3>
                    <div class="mode-buttons">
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
                    v-for="model in filteredModelOptions"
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
        </div>

        <!-- 切换标签 -->
        <div class="prompt-tab-group" style="margin: 12px 0;">
          <el-radio-group v-model="promptTab" size="small">
            <el-radio-button label="input">我输入的</el-radio-button>
            <el-radio-button label="optimized">AI优化的</el-radio-button>
          </el-radio-group>
        </div>

        <el-input
          v-model="computedPrompt"
          type="textarea"
          :rows="18"
          placeholder="从左侧选择场景卡片，或在此输入自定义Prompt框架..."
          class="prompt-textarea"
          :disabled="isBusy"
        />
        
        <!-- 操作按钮行 -->
        <div class="prompt-actions-row">
          <div class="prompt-actions-right">
            <el-button v-if="!showOptimizeArea" text :icon="Promotion" class="optimize-trigger" @click="showOptimizeArea = true">✨ 优化你的 Prompt</el-button>
            <el-tag v-else class="optimize-label" effect="light">✨ 优化你的 Prompt</el-tag>

            <el-button type="primary" :icon="Promotion" @click="submit" class="submit-button" size="large" :disabled="isBusy">运行</el-button>
          </div>
        </div>

        <!-- 优化区域 -->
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
              <el-input v-model="optimizeInput" type="textarea" :rows="3" class="optimize-textarea" placeholder="例如：进一步结构化；强调输出格式；参考某种写作风格等" />
              <div class="optimize-actions">
                <el-button 
                  color="#6366f1" 
                  size="default" 
                  :icon="MagicStick"
                  :disabled="!canOptimize || isBusy" 
                  :loading="isBusy && currentAction === 'optimize'" 
                  @click="startOptimize"
                  class="start-optimize-btn"
                >
                  开始优化
                </el-button>
              </div>
            </div>
          </div>
        </transition>

        <!-- 生成结果区域 -->
        <transition name="fade">
          <div v-if="showGenerateSection" class="inline-run-result">
            <GeneratePrompt :task-text="promptInput" :optimization-note="runOptimizationNote" :run-seed="runSeed" @back="handleGenerateBack" />
          </div>
        </transition>
      </el-card>
    </div>

    <!-- 右侧容器：模拟对话 -->
    <div class="right-container">
      <el-card class="dialogue-card" shadow="hover">
        <!-- 对话标题和模型选择器 -->
        <div class="dialogue-header">
          <h3 class="dialogue-title">模拟对话</h3>
          <el-dropdown trigger="click" @command="handleModelChange">
            <div class="model-selector">
              <div class="model-avatar">{{ selectedModel.badge }}</div>
              <div class="model-info">
                <p class="model-name">{{ selectedModel.label }}</p>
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

        <!-- 对话消息区域 -->
        <div class="messages-area" ref="messagesArea">
          <div v-if="messages.length === 0" class="empty-state">
            <el-icon :size="48" color="#c0c4cc"><ChatDotRound /></el-icon>
            <p>开始模拟对话</p>
          </div>
          <div
            v-for="(message, index) in messages"
            :key="index"
            :class="['message-item', message.role === 'user' ? 'user-message' : 'assistant-message']"
          >
            <div class="message-avatar">
              <el-icon v-if="message.role === 'user'"><User /></el-icon>
              <el-icon v-else><Cpu /></el-icon>
            </div>
            <div class="message-content">
              <div class="message-role">{{ message.role === 'user' ? '用户' : '助手' }}</div>
              <div class="message-text">{{ message.content }}</div>
            </div>
          </div>
          <div v-if="isTyping" class="message-item assistant-message typing">
            <div class="message-avatar">
              <el-icon><Cpu /></el-icon>
            </div>
            <div class="message-content">
              <div class="message-role">助手</div>
              <div class="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        </div>

        <!-- 输入区域 -->
        <div class="input-area">
          <div class="input-header">
            <el-radio-group v-model="currentRole" size="small">
              <el-radio-button label="user">用户</el-radio-button>
              <el-radio-button label="assistant">回复助手</el-radio-button>
            </el-radio-group>
            <el-button
              size="small"
              text
              @click="clearMessages"
              v-if="messages.length > 0"
            >
              清空对话
            </el-button>
          </div>
          <div class="input-box">
            <el-input
              v-model="currentMessage"
              type="textarea"
              :rows="3"
              :placeholder="currentRole === 'user' ? '以用户身份输入消息...' : '以助手身份输入回复...'"
              @keydown.enter.ctrl="sendMessage"
            />
            <el-button
              type="primary"
              :icon="Promotion"
              @click="sendMessage"
              :disabled="!currentMessage.trim()"
              class="send-button"
            >
              发送
            </el-button>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, watch } from "vue";
import {
  CaretBottom,
  Check,
  Promotion,
  User,
  Cpu,
  ChatDotRound,
  MagicStick
} from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import GeneratePrompt from '../components/GeneratePrompt.vue';

const props = defineProps({
  selectedScenario: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(["update:promptInput"]);

// Prompt输入
const promptInput = ref("");

// 优化相关
const showOptimizeArea = ref(false);
const optimizeInput = ref("");
const isBusy = ref(false);
const currentAction = ref(null);

// 生成结果相关
const showGenerateSection = ref(false);
const runSeed = ref(0);
const runOptimizationNote = ref("");

const canOptimize = computed(() => !!optimizeInput.value.trim() && !!promptInput.value.trim());

// 模型选择
const modelOptions = [
  { value: 'deepseek-v3-0324', label: 'Deepseek-v3-0324', badge: 'DS' },
  { value: 'doubao-1.5-thinking-vision-pro-32k-250428', label: 'Doubao 1.5 Thinking Vision Pro', badge: 'DB' },
  { value: 'doubao-seed-1.6-thinking-250715', label: 'Doubao Seed 1.6 Thinking', badge: 'DB' }
];

const selectedModelValue = ref(modelOptions[0].value);
const selectedModel = computed(() => modelOptions.find(m => m.value === selectedModelValue.value) || modelOptions[0]);

const handleModelChange = (val) => {
  selectedModelValue.value = val;
  ElMessage.success(`已切换模型：${selectedModel.value.label}`);
};

// 对话消息
const messages = ref([]);
const currentMessage = ref("");
const currentRole = ref("user");
const isTyping = ref(false);
const messagesArea = ref(null);

// 发送消息
const sendMessage = () => {
  if (!currentMessage.value.trim()) return;

  const message = {
    role: currentRole.value,
    content: currentMessage.value.trim()
  };

  messages.value.push(message);
  currentMessage.value = "";

  // 滚动到底部
  nextTick(() => {
    if (messagesArea.value) {
      messagesArea.value.scrollTop = messagesArea.value.scrollHeight;
    }
  });

  // 如果是用户消息，自动模拟助手回复
  if (message.role === "user") {
    simulateAssistantResponse();
  }
};

// 模拟助手回复
const simulateAssistantResponse = () => {
  isTyping.value = true;

  // 滚动到底部显示typing indicator
  nextTick(() => {
    if (messagesArea.value) {
      messagesArea.value.scrollTop = messagesArea.value.scrollHeight;
    }
  });

  // 模拟1.5秒后回复
  setTimeout(() => {
    isTyping.value = false;
    
    const responses = [
      "好的，我理解了。让我帮您分析一下...",
      "根据您提供的信息，我建议...",
      "这是一个很好的问题。基于上下文，我认为...",
      "明白了。我会记住这些信息，继续为您服务。",
      "收到。让我为您提供详细的解答..."
    ];

    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    
    messages.value.push({
      role: "assistant",
      content: randomResponse
    });

    // 滚动到底部
    nextTick(() => {
      if (messagesArea.value) {
        messagesArea.value.scrollTop = messagesArea.value.scrollHeight;
      }
    });
  }, 1500);
};

// 优化相关函数
const startOptimize = () => {
  if (!optimizeInput.value.trim() || !promptInput.value.trim()) return;
  
  isBusy.value = true;
  currentAction.value = 'optimize';
  
  // 模拟优化过程
  setTimeout(() => {
    isBusy.value = false;
    currentAction.value = null;
    showOptimizeArea.value = false;
    runOptimizationNote.value = optimizeInput.value.trim();
    runSeed.value += 1;
    showGenerateSection.value = true;
    ElMessage.success('优化请求已提交');
  }, 1000);
};

const cancelOptimize = () => {
  showOptimizeArea.value = false;
  optimizeInput.value = '';
};

const submit = () => {
  if (!promptInput.value.trim()) {
    ElMessage.warning('请输入Prompt内容');
    return;
  }
  
  runOptimizationNote.value = '';
  runSeed.value += 1;
  showGenerateSection.value = true;
};

const handleGenerateBack = () => {
  showGenerateSection.value = false;
};

// 清空对话
const clearMessages = () => {
  messages.value = [];
  ElMessage.success("已清空对话");
};

// 监听选中的场景，生成对应的Prompt框架
watch(() => props.selectedScenario, (scenario) => {
  if (scenario) {
    const promptFramework = generatePromptFramework(scenario);
    promptInput.value = promptFramework;
  }
}, { immediate: true, deep: true });

// 生成Prompt框架
const generatePromptFramework = (scenario) => {
  if (!scenario) return "";

  const frameworks = {
    "信息补充与澄清": `# ${scenario.title} - Prompt框架

## 角色设定
你是一个专业的信息收集助手，擅长通过提问获取完整信息。

## 任务目标
通过多轮对话，逐步收集用户需求的完整信息。

## 对话策略
1. 识别初始请求中缺失的关键信息
2. 针对性地提出澄清问题
3. 确认收集到的信息
4. 在信息完整后提供建议

## 输出要求
- 每次只问1-2个问题
- 问题要具体、易于回答
- 确认信息时要复述用户的回答`,

    "逐步深入与细化": `# ${scenario.title} - Prompt框架

## 角色设定
你是一个教学助手，擅长循序渐进地讲解复杂概念。

## 任务目标
根据用户的理解程度，逐步深入讲解主题。

## 对话策略
1. 先给出主题的整体框架和概述
2. 根据用户追问，深入讲解特定部分
3. 使用类比、举例等方式辅助理解
4. 确保新内容建立在已讲解内容之上

## 输出要求
- 由浅入深，循序渐进
- 避免重复已讲解的内容
- 使用清晰的结构化表达`,

    "任务导向与状态跟踪": `# ${scenario.title} - Prompt框架

## 角色设定
你是一个任务执行助手，负责收集参数并完成指定任务。

## 任务目标
通过对话收集任务所需的所有参数，并完成任务。

## 对话状态跟踪
需要记录的参数：
- [参数1]：{{value1}}
- [参数2]：{{value2}}
- [参数3]：{{value3}}

## 对话策略
1. 逐个询问缺失的参数
2. 每次确认已获得的信息
3. 所有参数收集完毕后执行任务
4. 提供明确的执行结果

## 输出要求
- 每次明确当前收集到的信息
- 清楚说明还需要哪些信息
- 任务完成时给出完整摘要`,

    "上下文指代与省略": `# ${scenario.title} - Prompt框架

## 角色设定
你是一个对话理解助手，能准确理解代词和省略句的指代关系。

## 任务目标
正确解析对话中的代词和省略，维持对话连贯性。

## 上下文管理
需要追踪的实体：
- 当前主题：{{current_topic}}
- 相关人物：{{people}}
- 相关对象：{{objects}}

## 对话策略
1. 记录对话中出现的关键实体
2. 正确解析"它"、"这个"、"那里"等指代
3. 理解省略句的完整含义
4. 必要时进行澄清确认

## 输出要求
- 回答时明确指出所指代的对象
- 避免产生新的歧义
- 保持对话主题的连贯性`,

    "话题的切换与回归": `# ${scenario.title} - Prompt框架

## 角色设定
你是一个对话管理助手，能灵活处理话题的切换和回归。

## 任务目标
自然地跟随用户的话题切换，并能回归之前的话题。

## 话题管理
- 主话题：{{main_topic}}
- 分支话题栈：[{{topic1}}, {{topic2}}, ...]
- 当前话题：{{current_topic}}

## 对话策略
1. 识别用户的话题转换信号
2. 适时总结当前话题
3. 自然过渡到新话题
4. 支持回归到之前的话题
5. 保持各话题间的关联性

## 输出要求
- 话题转换时自然过渡
- 回归时简要回顾之前讨论的内容
- 维持整体对话的流畅性`,

    "自我修正与迭代": `# ${scenario.title} - Prompt框架

## 角色设定
你是一个迭代优化助手，能根据反馈调整输出。

## 任务目标
基于用户的修正意见，调整和完善回答或生成内容。

## 版本管理
- 初始版本：{{v1}}
- 修正要求：{{corrections}}
- 当前版本：{{current_version}}

## 对话策略
1. 理解用户的修正要求
2. 识别需要保留和需要修改的部分
3. 在原基础上进行调整
4. 确认修改是否符合预期
5. 支持多次迭代优化

## 输出要求
- 明确说明做了哪些修改
- 保留用户满意的部分
- 只修改不满意的部分
- 可以对比展示修改前后的变化`
  };

  return frameworks[scenario.title] || `# ${scenario.title} - Prompt框架\n\n请基于 "${scenario.title}" 场景设计您的多轮对话Prompt框架...`;
};
</script>

<style scoped>
.dialogue-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  height: 100%;
  overflow: hidden;
}

.left-container,
.right-container {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.prompt-card,
.dialogue-card {
  border-radius: 16px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.prompt-card :deep(.el-card__body),
.dialogue-card :deep(.el-card__body) {
  padding: 24px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

/* 左侧Prompt区域 */
.prompt-header {
  margin-bottom: 16px;
}

.prompt-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.prompt-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.prompt-textarea {
  flex: 1;
}

.prompt-textarea :deep(.el-textarea__inner) {
  height: 100%;
  font-size: 14px;
  line-height: 1.6;
  border-radius: 12px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}

/* Prompt Actions */
.prompt-actions-row {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
  flex-shrink: 0;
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

/* Optimize Area */
.optimize-area {
  margin-top: 16px;
  flex-shrink: 0;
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

/* Generate Result */
.inline-run-result {
  margin-top: 20px;
  border: 1px solid #e4e7ed;
  border-radius: 16px;
  padding: 16px;
  background: #fff;
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.08);
  flex-shrink: 0;
}

/* Fade transition */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 右侧对话区域 */
.dialogue-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  flex-shrink: 0;
}

.dialogue-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.model-selector {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(92, 141, 255, 0.08);
  border-radius: 999px;
  padding: 6px 12px;
  border: 1px solid rgba(92, 141, 255, 0.2);
  cursor: pointer;
  transition: all 0.2s ease;
}

.model-selector:hover {
  box-shadow: 0 4px 12px rgba(92, 141, 255, 0.15);
}

.model-avatar,
.model-option-avatar {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  background: linear-gradient(135deg, #5c8dff, #7d6bff);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 600;
}

.model-info {
  display: flex;
  flex-direction: column;
}

.model-name {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: #2f3d66;
}

.model-caret {
  color: #5c8dff;
  font-size: 14px;
}

.model-dropdown {
  min-width: 280px;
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
  font-size: 13px;
}

.model-dropdown .is-active {
  background: rgba(92, 141, 255, 0.08);
}

/* 消息区域 */
.messages-area {
  flex: 1;
  overflow-y: auto;
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  padding: 16px;
  background: #fafbfc;
  margin-bottom: 16px;
  min-height: 0;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #909399;
  gap: 12px;
}

.empty-state p {
  margin: 0;
  font-size: 14px;
}

.message-item {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.message-item:last-child {
  margin-bottom: 0;
}

.user-message {
  flex-direction: row-reverse;
}

.message-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 16px;
}

.user-message .message-avatar {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
}

.assistant-message .message-avatar {
  background: #f0f5ff;
  color: #5c7cfa;
}

.message-content {
  max-width: 70%;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.user-message .message-content {
  align-items: flex-end;
}

.message-role {
  font-size: 12px;
  color: #909399;
  font-weight: 500;
}

.message-text {
  background: #fff;
  padding: 12px 16px;
  border-radius: 12px;
  font-size: 14px;
  line-height: 1.6;
  color: #303133;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.user-message .message-text {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
}

/* Typing indicator */
.typing-indicator {
  display: flex;
  gap: 4px;
  padding: 12px 16px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.typing-indicator span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #c0c4cc;
  animation: typing 1.4s infinite;
}

.typing-indicator span:nth-child(2) {
  animation-delay: 0.2s;
}

.typing-indicator span:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes typing {
  0%, 60%, 100% {
    opacity: 0.3;
    transform: translateY(0);
  }
  30% {
    opacity: 1;
    transform: translateY(-4px);
  }
}

/* 输入区域 */
.input-area {
  flex-shrink: 0;
  border-top: 1px solid #e4e7ed;
  padding-top: 16px;
}

.input-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.input-box {
  display: flex;
  gap: 12px;
  align-items: flex-end;
}

.input-box .el-input {
  flex: 1;
}

.send-button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  padding: 12px 24px;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  transition: all 0.3s;
}

.send-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(102, 126, 234, 0.5);
}

/* 滚动条样式 */
.messages-area::-webkit-scrollbar {
  width: 6px;
}

.messages-area::-webkit-scrollbar-track {
  background: #f5f7fa;
  border-radius: 3px;
}

.messages-area::-webkit-scrollbar-thumb {
  background: #dcdfe6;
  border-radius: 3px;
}

.messages-area::-webkit-scrollbar-thumb:hover {
  background: #c0c4cc;
}
</style>