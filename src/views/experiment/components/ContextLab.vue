<template>
  <PageSection
    title="上下文 (Context) 模拟实验室"
    description="模拟不同模型的 Token 窗口限制，实时查看对话截断效果，并通过摘要链路压缩长上下文再注入 Prompt。"
    status="beta"
  >
    <div class="context-lab">
      <div class="context-config">
        <label class="section-label">Token 窗口限制</label>
        <el-slider
          v-model="maxTokenWindow"
          :min="1000"
          :max="32000"
          :step="1000"
          show-input
        />
        <div class="token-insights">
          <div>
            <p>累计 Tokens</p>
            <strong>{{ totalConversationTokens }}</strong>
          </div>
          <div>
            <p>窗口余量</p>
            <strong :class="{ 'text-danger': windowUsage.percent >= 100 }">
              {{ windowUsage.remaining }}
            </strong>
            <small>使用率 {{ windowUsage.percent }}%</small>
          </div>
          <div>
            <p>被截断消息</p>
            <strong>{{ truncatedCount }}</strong>
          </div>
        </div>
        <el-input
          v-model="newContextMessage"
          type="textarea"
          :rows="3"
          placeholder="输入新的上下文轮次，支持粘贴长文本……"
        />
        <div class="context-actions">
          <el-button @click="addContextMessage">追加轮次</el-button>
          <el-button type="primary" @click="generateContextSummary">一键摘要</el-button>
        </div>
        <el-alert
          v-if="contextSummary"
          type="success"
          show-icon
          :title="`压缩摘要 (${contextSummary.length} 字)`"
          :description="contextSummary"
        />
      </div>
      <div class="context-thread">
        <h4>对话轨迹（超限自动截断）</h4>
        <div class="context-list" v-if="truncatedMessages.length">
          <div
            v-for="message in truncatedMessages"
            :key="message.id"
            class="context-message"
          >
            <header>
              <el-tag :type="message.role === 'user' ? 'info' : 'success'">
                {{ message.role === 'user' ? 'User' : 'AI' }}
              </el-tag>
              <span>{{ message.tokens }} tokens</span>
            </header>
            <p>{{ message.content }}</p>
          </div>
        </div>
        <el-empty v-else description="暂无对话，请先追加轮次" />
        <el-tag type="danger" effect="plain" v-if="truncatedCount > 0" class="truncate-hint">
          已截断 {{ truncatedCount }} 条旧消息
        </el-tag>
      </div>
    </div>
  </PageSection>
</template>

<script setup>
import { ref, computed } from 'vue';
import { ElMessage } from 'element-plus';
import PageSection from '@/components/layout/PageSection.vue';

const maxTokenWindow = ref(4000);
const contextMessages = ref([
  { id: 1, role: 'system', content: '系统指令：你是 Prompt 教练，帮助学员优化提示词。', tokens: 80 },
  { id: 2, role: 'user', content: '学员：帮我写一个客服话术，语气专业亲切。', tokens: 120 },
  {
    id: 3,
    role: 'assistant',
    content: 'AI：可以，先确认渠道与客户痛点，请补充是否有 KPI 要求。',
    tokens: 160
  },
  {
    id: 4,
    role: 'user',
    content: '学员：渠道是小红书私信，要引导用户预约试听，重点突出限时优惠。',
    tokens: 180
  }
]);
const newContextMessage = ref('');
const contextSummary = ref('');

const totalConversationTokens = computed(() =>
  contextMessages.value.reduce((sum, item) => sum + item.tokens, 0)
);

const truncatedMessages = computed(() => {
  const limit = maxTokenWindow.value;
  const reversed = [...contextMessages.value].reverse();
  const kept = [];
  let consumed = 0;

  for (const message of reversed) {
    if (consumed + message.tokens <= limit) {
      kept.push(message);
      consumed += message.tokens;
    } else {
      break;
    }
  }

  return kept.reverse();
});

const truncatedCount = computed(() => contextMessages.value.length - truncatedMessages.value.length);
const windowUsage = computed(() => {
  const used = Math.min(totalConversationTokens.value, maxTokenWindow.value);
  const percent = Math.round((used / maxTokenWindow.value) * 100);
  return {
    remaining: Math.max(maxTokenWindow.value - used, 0),
    percent: Math.min(percent, 100)
  };
});

const estimateTokens = (text) => Math.max(20, Math.ceil(text.length / 4));

const addContextMessage = () => {
  if (!newContextMessage.value.trim()) {
    ElMessage.warning('请输入对话内容');
    return;
  }
  contextMessages.value.push({
    id: Date.now(),
    role: contextMessages.value.length % 2 === 0 ? 'assistant' : 'user',
    content: newContextMessage.value.trim(),
    tokens: estimateTokens(newContextMessage.value)
  });
  newContextMessage.value = '';
};

const generateContextSummary = () => {
  if (contextMessages.value.length === 0) {
    ElMessage.info('暂无对话可摘要');
    return;
  }

  const latest = truncatedMessages.value.slice(-3);
  contextSummary.value = latest
    .map((msg) => `${msg.role === 'user' ? '学员' : 'AI'}：${msg.content.slice(0, 80)}`)
    .join(' / ');
  ElMessage.success('已生成摘要，可复制到 Prompt 中');
};
</script>

<style scoped>
.context-lab {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
}

.context-config {
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 20px;
  padding: 20px;
  background: #fff;
  display: flex;
  flex-direction: column;
  gap: 16px;
  justify-content: space-between;
}

.section-label {
  font-weight: 600;
  color: var(--el-text-color-secondary);
}

.token-insights {
  display: flex;
  gap: 16px;
  align-items: flex-end;
  flex-wrap: wrap;
  justify-content: space-between;
}

.token-insights strong {
  font-size: 20px;
  color: var(--el-color-primary);
}

.text-danger {
  color: var(--el-color-danger);
}

.context-thread {
  border: 1px dashed var(--el-border-color);
  border-radius: 20px;
  padding: 20px;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.context-list {
  max-height: 320px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.context-message {
  padding: 12px;
  border-radius: 16px;
  background: #fff;
  border: 1px solid var(--el-border-color-lighter);
}

.context-message header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.context-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.truncate-hint {
  width: fit-content;
}
</style>

