<template>
  <PageSection
    title="5W1H 需求分析助手"
    description="在编写 Prompt 前先拆解 Who / What / Why / When / Where / How，自动拼装成结构化需求描述。"
    spacing="md"
  >
    <div class="assistant">
      <div class="assistant-chat">
        <div class="chat-log">
          <div
            v-for="(msg, index) in assistantConversation"
            :key="index"
            class="chat-bubble"
            :class="msg.role"
          >
            <p>{{ msg.content }}</p>
            <small>{{ msg.meta }}</small>
          </div>
        </div>
        <div class="chat-input">
          <el-input
            v-model="assistantAnswer"
            :placeholder="currentAssistantStep.question"
            @keyup.enter="submitAssistantAnswer"
          />
          <el-button type="primary" @click="submitAssistantAnswer">回答</el-button>
          <el-button text @click="resetAssistant">重新开始</el-button>
        </div>
      </div>
      <div class="assistant-summary">
        <h3>结构化 Prompt（实时生成）</h3>
        <el-empty description="请完成 5W1H 填写" v-if="!isAssistantComplete" />
        <el-card v-else class="summary-card" shadow="never">
          <pre>{{ assistantPrompt }}</pre>
          <div class="summary-actions">
            <el-button type="success" @click="copyAssistantPrompt">复制到剪贴板</el-button>
            <el-tag type="warning" effect="plain">根据 5W1H 自动拼装</el-tag>
          </div>
        </el-card>

        <div class="step-indicators">
          <div
            v-for="(step, index) in assistantSteps"
            :key="step.key"
            class="step-indicator"
            :class="{
              done: index < currentAssistantIndex,
              active: index === currentAssistantIndex
            }"
          >
            <strong>{{ step.label }}</strong>
            <span>{{ step.brief }}</span>
          </div>
        </div>
      </div>
    </div>
  </PageSection>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import PageSection from '@/components/layout/PageSection.vue';

const assistantSteps = [
  { key: 'who', label: 'Who', brief: '执行者/受众', question: '任务由谁执行、交付给谁？' },
  { key: 'what', label: 'What', brief: '要做什么', question: '希望模型完成的具体内容是什么？' },
  { key: 'why', label: 'Why', brief: '目标动机', question: '业务动机或衡量标准是什么？' },
  { key: 'when', label: 'When', brief: '时间节奏', question: '交付周期或时间限制？' },
  { key: 'where', label: 'Where', brief: '场景数据', question: '涉及哪些渠道、平台或数据来源？' },
  { key: 'how', label: 'How', brief: '执行方式', question: '需要遵循哪些步骤、格式或工具？' }
];

const assistantAnswers = reactive({
  who: '',
  what: '',
  why: '',
  when: '',
  where: '',
  how: ''
});

const assistantConversation = ref([
  { role: 'system', content: '欢迎来到 5W1H 分析助手，我会依次提问六个问题。', meta: '系统提示' }
]);

const currentAssistantIndex = ref(0);
const assistantAnswer = ref('');

const currentAssistantStep = computed(() => assistantSteps[currentAssistantIndex.value]);

const submitAssistantAnswer = () => {
  if (!assistantAnswer.value.trim()) {
    ElMessage.warning('请先回答当前问题');
    return;
  }

  const step = assistantSteps[currentAssistantIndex.value];
  assistantAnswers[step.key] = assistantAnswer.value.trim();

  assistantConversation.value.push({
    role: 'user',
    content: assistantAnswer.value.trim(),
    meta: `回答 · ${step.label}`
  });

  assistantAnswer.value = '';

  if (currentAssistantIndex.value < assistantSteps.length - 1) {
    currentAssistantIndex.value += 1;
    const nextStep = assistantSteps[currentAssistantIndex.value];
    assistantConversation.value.push({
      role: 'system',
      content: nextStep.question,
      meta: `问题 ${currentAssistantIndex.value + 1} / 6`
    });
  } else {
    assistantConversation.value.push({
      role: 'system',
      content: '已收集完 5W1H 信息，右侧已生成结构化 Prompt。',
      meta: '🎉 完成'
    });
  }
};

const isAssistantComplete = computed(() =>
  Object.values(assistantAnswers).every((answer) => answer && answer.length > 0)
);

const assistantPrompt = computed(() =>
  [
    `角色（Who）: ${assistantAnswers.who}`,
    `任务（What）: ${assistantAnswers.what}`,
    `目标（Why）: ${assistantAnswers.why}`,
    `时间（When）: ${assistantAnswers.when}`,
    `场景（Where）: ${assistantAnswers.where}`,
    `执行（How）: ${assistantAnswers.how}`,
    '请基于以上拆解生成结构化 Prompt，并以步骤 + 清单形式输出。'
  ].join('\n')
);

const copyAssistantPrompt = async () => {
  try {
    await navigator.clipboard.writeText(assistantPrompt.value);
    ElMessage.success('已复制到剪贴板');
  } catch (error) {
    ElMessage.error('复制失败，请手动选择文本');
  }
};

const resetAssistant = () => {
  Object.keys(assistantAnswers).forEach((key) => {
    assistantAnswers[key] = '';
  });
  assistantConversation.value = [
    { role: 'system', content: '欢迎来到 5W1H 分析助手，我会依次提问六个问题。', meta: '系统提示' }
  ];
  currentAssistantIndex.value = 0;
  assistantAnswer.value = '';
};
</script>

<style scoped>
.assistant {
  display: grid;
  grid-template-columns: minmax(320px, 0.55fr) minmax(320px, 0.45fr);
  gap: 24px;
}

.assistant-chat {
  border: 1px solid var(--border-light);
  border-radius: 24px;
  padding: 24px;
  background: #fff;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.chat-log {
  max-height: 420px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.chat-bubble {
  padding: 12px 16px;
  border-radius: 18px;
  position: relative;
}

.chat-bubble.system {
  background: #edf2ff;
  align-self: flex-start;
  color: #1e2a78;
}

.chat-bubble.user {
  background: #151a2d;
  color: #fff;
  align-self: flex-end;
}

.chat-bubble small {
  display: block;
  margin-top: 6px;
  opacity: 0.65;
}

.chat-input {
  display: flex;
  gap: 12px;
}

.assistant-summary {
  border: 1px solid var(--border-light);
  border-radius: 24px;
  padding: 24px;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.summary-card pre {
  margin: 0;
  white-space: pre-wrap;
  line-height: 1.6;
}

.summary-actions {
  margin-top: 16px;
  display: flex;
  gap: 12px;
  align-items: center;
}

.step-indicators {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 12px;
}

.step-indicator {
  padding: 12px;
  border-radius: 12px;
  border: 1px solid #cbd5f5;
  background: #fff;
  text-align: center;
}

.step-indicator.active {
  border-color: #6366f1;
  box-shadow: 0 8px 18px rgba(99, 102, 241, 0.2);
}

.step-indicator.done {
  border-color: #22c55e;
  background: #ecfdf5;
}

@media (max-width: 1024px) {
  .assistant {
    grid-template-columns: 1fr;
  }
}
</style>

