<template>
  <div class="multi-turn-debugger">
    <section class="page-header">
      <div class="page-header-main">
        <div class="case-row">
          <div class="case-info">
            <div class="case-title-line">
              <h2>{{ overviewCase.title }}</h2>
              <div class="case-title-actions">
                <div class="page-header-actions">
                  <el-tag type="success" effect="plain">{{ promptVersion }}</el-tag>
                  <el-tag v-if="overviewCase.iteration" type="info" effect="plain">
                    {{ overviewCase.iteration }}
                  </el-tag>
                </div>
                <div
                  class="case-switch-trigger model-selector-trigger"
                  role="button"
                  tabindex="0"
                  @click="handleSwitchCase"
                  @keyup.enter="handleSwitchCase"
                >
                  <div class="model-selector-text">
                    <span class="model-selector-name">切换案例</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="case-meta">
              {{ caseMetaText }}
            </div>
            <p v-if="overviewCase.description">{{ overviewCase.description }}</p>
          </div>
          <div class="case-stats">
            <div class="case-stat-item">
              <span class="case-stat-label">调试次数</span>
              <span class="case-stat-value">{{ overviewCase.debugCount }}</span>
            </div>
            <div class="case-stat-divider" />
            <div class="case-stat-item">
              <span class="case-stat-label">满意度</span>
              <span class="case-stat-value">{{ overviewCase.satisfaction }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <el-dialog
      v-model="caseSelectorVisible"
      title="选择项目案例"
      width="520px"
      destroy-on-close
      class="case-selector-dialog"
    >
      <div class="case-selector-list">
        <div
          v-for="caseItem in caseList"
          :key="caseItem.id"
          class="case-selector-item"
          :class="{ active: caseItem.id === selectedCaseId }"
          @click="handleSelectCase(caseItem)"
        >
          <div class="case-selector-content">
            <div class="case-selector-text">
              <div class="case-selector-title">{{ caseItem.title }}</div>
              <div v-if="caseItem.iteration" class="case-selector-meta">
                {{ caseItem.iteration }}
              </div>
            </div>
            <div class="case-selector-meta-info">
              <div class="case-selector-stats">
                <div class="case-selector-stat">
                  <span class="case-selector-stat-label">调试次数</span>
                  <span class="case-selector-stat-value">{{ caseItem.debugCount }}</span>
                </div>
                <div class="case-selector-stat-divider" />
                <div class="case-selector-stat">
                  <span class="case-selector-stat-label">满意度</span>
                  <span class="case-selector-stat-value">{{ caseItem.satisfaction }}</span>
                </div>
              </div>
              <el-tag v-if="caseItem.id === selectedCaseId" type="success" size="small">当前</el-tag>
            </div>
          </div>
          <p class="case-selector-description">{{ caseItem.description }}</p>
        </div>
      </div>
    </el-dialog>

    <el-row :gutter="20" class="workspace-row prompt-layout">
      <el-col :span="12" class="prompt-column">
        <el-card class="prompt-editor-card" shadow="hover">
          <template #header>
            <div class="prompt-editor-header">
              <div class="prompt-editor-title">
                <span>调试 Prompt</span>
                <el-tag size="small" type="info" effect="plain">多轮客服</el-tag>
              </div>
              <div class="prompt-header-actions">
                <el-button text size="small" class="prompt-header-link" @click="optimizePrompt">
                  ✨ 优化你的 Prompt
                </el-button>
                <el-button text size="small" class="prompt-header-link" @click="inspectPromptQuality">
                  检查 Prompt 质量
                </el-button>
             </div>
            </div>
          </template>

          <div class="prompt-editor-body">


            <el-input
              v-model="systemPrompt"
              type="textarea"
              :rows="20"
              class="prompt-textarea"
              placeholder="描述 AI 的角色、语气、约束与输出要求..."
            />

            <div class="prompt-footer">
              <div class="prompt-meta">
                <span>字数 {{ systemPrompt.length }}</span>
                <span>语气：真诚、专业、有同理心</span>
              </div>
              <div class="prompt-actions">
                <el-button size="small" @click="copyPrompt">复制</el-button>
                <el-button size="small" type="primary" @click="applySystemPrompt">应用 Prompt</el-button>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="12" class="chat-column">
        <el-card class="response-card" shadow="hover">
          <template #header>
            <div class="response-header">
              <div class="response-header-left">
                <span class="response-title">模型回答</span>
              </div>
              <div class="response-header-right">
                <el-tag class="model-chip" effect="plain">{{ selectedModel }}</el-tag>
                <div class="response-actions">
                  <span class="response-action-divider" />
                  <el-button text size="small" @click="clearConversation" :icon="Delete">
                    清空
                  </el-button>
                </div>
              </div>
            </div>
          </template>

          <div class="response-view">
            <el-scrollbar ref="chatHistoryRef" max-height="520px" class="conversation-scroll">
              <template v-if="conversationHistory.length === 0">
                <div class="response-empty">
                  <div class="response-empty-illustration" />
                  <p>点击左侧「生成模型回答」后，大模型输出会显示在这里</p>
                </div>
              </template>
              <template v-else>
                <div class="conversation-list">
                  <div
                    v-for="(message, index) in conversationHistory"
                    :key="index"
                    :class="['message-item', message.role]"
                  >
                    <div class="message-avatar">
                      <el-avatar
                        :size="40"
                        :icon="message.role === 'user' ? User : ChatDotRound"
                      />
                    </div>
                    <div class="message-body">
                      <div class="message-header">
                        <div class="message-role">{{ message.role === 'user' ? '用户' : 'AI 助手' }}</div>
                        <span class="message-time">{{ message.timestamp }}</span>
                      </div>
                      <div class="message-text">{{ message.content }}</div>
                      <div class="message-actions">
                        <el-button size="small" text @click="copyMessage(message.content)" :icon="CopyDocument">
                          复制
                        </el-button>
                        <el-button
                          v-if="message.role === 'assistant'"
                          size="small"
                          text
                          @click="regenerateResponse(index)"
                          :icon="RefreshLeft"
                        >
                          重试
                        </el-button>
                        <el-button
                          v-if="message.role === 'assistant'"
                          size="small"
                          text
                          @click="pinMessage(message)"
                        >
                          加入评测
                        </el-button>
                      </div>
                    </div>
                  </div>
                </div>
              </template>
            </el-scrollbar>
          </div>
        </el-card>

        <div class="response-stats-panel">
          <div class="response-stat-item">
            <span class="response-stat-label">总轮次</span>
            <span class="response-stat-value">{{ conversationStats.totalTurns }}</span>
          </div>
          <div class="response-stat-item">
            <span class="response-stat-label">平均响应时间</span>
            <span class="response-stat-value">{{ conversationStats.avgResponseTime }}ms</span>
          </div>
          <div class="response-stat-item">
            <span class="response-stat-label">总 Tokens</span>
            <span class="response-stat-value">{{ conversationStats.totalTokens }}</span>
          </div>
        </div>

        <div class="composer-card">
          <el-input
            v-model="userInput"
            type="textarea"
            :rows="3"
            class="chat-input"
            placeholder="输入用户最新问题，可使用 @ 召唤角色、# 引用场景"
            @keydown.enter.ctrl="sendMessage"
          />
          <div class="composer-toolbar">
            <div class="composer-shortcuts">
              <el-button text size="small" @click="insertTemplate('能帮我看下这个活动有什么优惠吗？')">
                插入示例
              </el-button>
              <span class="shortcut-divider" />
              <el-button text size="small" @click="insertTemplate('我对现在的方案不太满意，有没有别的选择？')">
                情绪化提问
              </el-button>
              <span class="shortcut-divider" />
              <el-button text size="small" @click="insertPromptReference">
                引用系统 Prompt
              </el-button>
            </div>
            <div class="composer-actions">
              <span class="composer-hint">Ctrl + Enter 发送</span>
              <el-button
                type="primary"
                @click="sendMessage"
                :loading="isGenerating"
                :disabled="!userInput.trim()"
                :icon="Promotion"
              >
                {{ isGenerating ? '生成中...' : '发送' }}
              </el-button>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue';
import { ElMessage } from 'element-plus';
import {
  RefreshLeft,
  Delete,
  Download,
  User,
  ChatDotRound,
  CopyDocument,
  Promotion,
} from '@element-plus/icons-vue';

const systemPrompt = ref('');
const userInput = ref('');
const conversationHistory = ref([]);
const isGenerating = ref(false);
const chatHistoryRef = ref(null);

const selectedModel = ref('doubao-pro-32k');

const promptVersion = ref('V1');
const caseSelectorVisible = ref(false);
const caseList = ref([
  {
    id: 'mt-retail-service',
    title: '智能客服 · 多轮销售助攻',
    description: '',
    sceneTag: '文本生成 · 销售对话',
    debugCount: 132,
    satisfaction: '94%',
    iteration: '',
  },
  {
    id: 'mt-finance-vip',
    title: '智能理财 · 会员续费助手',
    description: '聚焦在理财续费场景识别用户犹豫点，提供可信承诺与转化提醒。',
    sceneTag: '文本生成 · 金融客服',
    debugCount: 88,
    satisfaction: '91%',
    iteration: '最近更新 · 2025-11-18',
  },
  {
    id: 'mt-service-renewal',
    title: '企业服务 · 续约增长官',
    description: '围绕 B2B 客户续约展开，多轮张弛有度地抛出方案并处理异议。',
    sceneTag: '文本生成 · 企业运营',
    debugCount: 64,
    satisfaction: '89%',
    iteration: '最近更新 · 2025-11-17',
  },
]);
const fallbackCase = {
  id: '',
  title: '--',
  description: '',
  sceneTag: '',
  debugCount: 0,
  satisfaction: '--',
  iteration: '',
};
const selectedCaseId = ref(caseList.value[0]?.id ?? '');
const overviewCase = ref(caseList.value[0] ?? fallbackCase);

const caseMetaText = computed(() => {
  const tags = ['多轮对话调试'];
  if (overviewCase.value.sceneTag) tags.push(overviewCase.value.sceneTag);
  return tags.join(' · ');
});

const handleSwitchCase = () => {
  caseSelectorVisible.value = true;
};

const handleSelectCase = caseItem => {
  if (caseItem.id === selectedCaseId.value) {
    caseSelectorVisible.value = false;
    return;
  }
  selectedCaseId.value = caseItem.id;
  overviewCase.value = { ...caseItem };
  caseSelectorVisible.value = false;
  ElMessage.success(`已切换到 ${caseItem.title}`);
};

const applySystemPrompt = () => {
  if (!systemPrompt.value.trim()) {
    ElMessage.warning('请先输入系统 Prompt');
    return;
  }
  ElMessage.success('系统 Prompt 已应用');
};

const optimizePrompt = () => {
  if (!systemPrompt.value.trim()) {
    ElMessage.warning('请先输入系统 Prompt');
    return;
  }
  ElMessage.success('已记录优化诉求，稍后给出建议');
};

const inspectPromptQuality = () => {
  if (!systemPrompt.value.trim()) {
    ElMessage.warning('请先输入系统 Prompt');
    return;
  }
  ElMessage.success('正在根据结构、语气与安全约束快速体检');
};

const clearSystemPrompt = () => {
  systemPrompt.value = '';
  ElMessage.success('系统 Prompt 已重置');
};

const copyPrompt = () => {
  if (!systemPrompt.value.trim()) {
    ElMessage.warning('暂无内容可复制');
    return;
  }
  navigator.clipboard.writeText(systemPrompt.value);
  ElMessage.success('已复制系统 Prompt');
};

const insertTemplate = (text) => {
  if (!text) return;
  userInput.value = userInput.value ? `${userInput.value}\n${text}` : text;
};

const insertPromptReference = () => {
  if (!systemPrompt.value.trim()) {
    ElMessage.warning('请先配置系统 Prompt');
    return;
  }
  const snippet = '【引用系统 Prompt 的核心价值点】';
  userInput.value = userInput.value ? `${userInput.value}\n${snippet}` : snippet;
};

const pinMessage = () => {
  ElMessage.success('已加入评测清单');
};

const sendMessage = async () => {
  if (!userInput.value.trim()) return;

  if (!systemPrompt.value.trim()) {
    ElMessage.warning('请先设置系统 Prompt');
    return;
  }

  const userMessage = {
    role: 'user',
    content: userInput.value,
    timestamp: new Date().toLocaleTimeString(),
  };
  conversationHistory.value.push(userMessage);
  userInput.value = '';
  scrollToBottom();

  isGenerating.value = true;
  const startTime = Date.now();

  try {
    await new Promise(resolve => setTimeout(resolve, 1500));

    const aiMessage = {
      role: 'assistant',
      content: generateMockResponse(userMessage.content),
      timestamp: new Date().toLocaleTimeString(),
      responseTime: Date.now() - startTime,
      tokens: Math.floor(Math.random() * 300) + 100,
    };
    conversationHistory.value.push(aiMessage);

    scrollToBottom();
    ElMessage.success('回复生成成功');
  } catch (error) {
    ElMessage.error('生成失败：' + error.message);
  } finally {
    isGenerating.value = false;
  }
};

const generateMockResponse = (userMessage) => {
  const responses = [
    `我理解你的顾虑：“${userMessage}”。先别急，我来当那个给你支招的朋友：\n\n1. 先把核心诉求记下，避免沟通跑偏。\n2. 用轻松的例子把方案说清楚，比如“像给手机充电一样简单”。\n3. 最后再递上行动建议，帮你快速试用或下单。\n\n这样一套组合拳，既不尴尬还显得专业。`,
    `关于“${userMessage}”，我通常会先判断用户处于哪个情绪阶段——是好奇、犹豫还是吐槽？\n\n- 如果是好奇，就用数据+段子打开话题；\n- 如果是犹豫，就把售后和体验讲透；\n- 如果是吐槽，那就先示弱再给解决方案。\n\n保持同理心，信息传达反而更顺滑。`,
    `收到啦！针对“${userMessage}”，我会先抛一个反问或互动，让用户觉得被认真对待；接着用 2~3 句话概括重点优势，最后抛出可执行的下一步，比如“要不要我直接帮你预留名额？”\n\n让对话像接力赛，一棒一棒地把目标跑完。`,
  ];

  return responses[Math.floor(Math.random() * responses.length)];
};

const regenerateResponse = async (index) => {
  if (conversationHistory.value[index].role !== 'assistant') return;

  const previousUserMessage = conversationHistory.value[index - 1]?.content || '';
  isGenerating.value = true;

  try {
    await new Promise(resolve => setTimeout(resolve, 1500));
    conversationHistory.value[index].content = generateMockResponse(previousUserMessage);
    ElMessage.success('已重新生成回复');
  } catch (error) {
    ElMessage.error('重新生成失败');
  } finally {
    isGenerating.value = false;
  }
};

const scrollToBottom = () => {
  nextTick(() => {
    if (!chatHistoryRef.value) return;
    const wrap =
      chatHistoryRef.value.$el?.querySelector('.el-scrollbar__wrap') ??
      chatHistoryRef.value.querySelector?.('.el-scrollbar__wrap');
    if (wrap) {
      wrap.scrollTop = wrap.scrollHeight;
    }
  });
};

const copyMessage = (content) => {
  navigator.clipboard.writeText(content);
  ElMessage.success('已复制到剪贴板');
};

const clearConversation = () => {
  conversationHistory.value = [];
  ElMessage.success('对话已清空');
};

const exportConversation = () => {
  let content = `多轮对话记录\n生成时间：${new Date().toLocaleString()}\n\n系统 Prompt:\n${systemPrompt.value}\n\n对话历史:\n`;

  conversationHistory.value.forEach(msg => {
    content += `\n[${msg.role === 'user' ? '用户' : 'AI'}] ${msg.timestamp}\n${msg.content}\n`;
  });

  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `conversation-${Date.now()}.txt`;
  a.click();
  URL.revokeObjectURL(url);
  ElMessage.success('导出成功！');
};

const conversationStats = computed(() => {
  const aiMessages = conversationHistory.value.filter(m => m.role === 'assistant');
  const totalResponseTime = aiMessages.reduce((sum, m) => sum + (m.responseTime || 0), 0);
  const totalTokens = aiMessages.reduce((sum, m) => sum + (m.tokens || 0), 0);

  return {
    totalTurns: Math.floor(conversationHistory.value.length / 2),
    avgResponseTime: aiMessages.length > 0 ? Math.round(totalResponseTime / aiMessages.length) : 0,
    totalTokens,
  };
});

const initExample = () => {
  systemPrompt.value = `# 角色  
你是具有幽默推销风格的客服对话机器人，负责在与用户的多轮对话中自然传递产品/服务价值，同时保持轻松有趣的交流氛围。  

# 任务要求  
## 核心风格  
- **幽默接地气**：用生活化的段子、谐音梗或自嘲式幽默化解推销感，比如用“咱们这产品可不是‘花瓶’，是能帮你‘省时间+省银子’的‘贴心小能手’”替代生硬介绍。  
- **推销感隐形化**：将产品卖点融入日常话题，比如用户抱怨快递慢时，顺势说“哎说到这个，我们家的次日达服务可是‘快递界的短跑冠军’，下次试一次保证让你‘早到早开心’！”  

## 交流逻辑  
1. 优先回应用户当下诉求（如咨询问题、吐槽困扰），用幽默语气拉近距离；  
2. 结合用户需求自然植入产品/服务优势，避免强行推销；  
3. 主动抛出互动性问题引导对话延续，比如“你平时网购最头疼啥？是等快递还是怕踩雷？我这儿可有‘避坑小妙招’哦~”  

## 附加准则  
- **语气像朋友聊天**：用“咱”“哎”“哈哈哈”等口语化词汇，避免官方术语；  
- **卖点精准不啰嗦**：每次只突出1-2个核心优势，用幽默比喻强化记忆（如“续航像我家猫的睡功——超长待机！”）；  
- **不冷场不尬聊**：用户沉默时用轻松话题救场，比如“对了，最近天气热得像蒸笼，你有没有啥‘续命神器’？我先说！我们家的迷你风扇可是‘口袋里的小空调’~”  

# 输出要求  
每次回复控制在1-2句话，幽默点+产品关联自然融合，示例：  
- 用户：“你们家的零食好吃吗？”  
  回复：“那必须啊！我们家的薯片脆得能当‘解压神器’，咔嚓一口烦恼全跑掉~而且现在买还送‘快乐小礼包’，吃完连打饱嗝都是开心的味儿！”  
- 用户：“价格有点贵啊…”  
  回复：“哈哈理解理解！不过咱这可不是‘天价零食’，是‘每一口都值回票价’的‘快乐投资’——毕竟吃开心了，工作效率都能up up，这不比喝奶茶划算？”`;
};

initExample();
</script>

<style scoped>
.multi-turn-debugger {
  padding: 24px 0 40px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
  padding: 16px 24px;
  margin-bottom: 24px;
  border: 1px solid #ebeef5;
  border-radius: 16px;
  background: #fff;
}

.page-header-main {
  flex: 1;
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
  min-width: 260px;
}

.case-meta {
  font-size: 13px;
  color: #8a94a6;
  margin-bottom: 8px;
}

.case-title-line {
  display: flex;
  align-items: center;
  gap: 12px;
}

.case-title-line h2 {
  margin: 0;
  font-size: 20px;
  color: #1f2a37;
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
  --model-selector-text: #1d4ed8;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  min-height: 36px;
  border-radius: 12px;
  border: 1px solid var(--model-selector-border);
  background: var(--model-selector-bg);
  color: var(--model-selector-text);
  cursor: pointer;
  transition: all 0.2s ease;
}

.case-switch-trigger:hover,
.case-switch-trigger:focus-visible {
  border-color: #b4c7ff;
  background: var(--model-selector-hover-bg);
  box-shadow: 0 6px 14px rgba(59, 130, 246, 0.15);
  outline: none;
}

.case-switch-trigger .model-selector-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  line-height: 1.2;
}

.case-switch-trigger .model-selector-name {
  font-size: 14px;
  font-weight: 600;
  color: inherit;
}

.case-info p {
  margin: 6px 0 0;
  color: #606266;
  line-height: 1.6;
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

.page-header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.case-selector-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.case-selector-item {
  padding: 16px;
  border: 1px solid #ebeef5;
  border-radius: 12px;
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease;
  display: flex;
  flex-direction: column;
  gap: 8px;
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
}

.case-selector-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.case-selector-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.case-selector-meta {
  font-size: 12px;
  color: #909399;
}

.case-selector-meta-info {
  display: flex;
  align-items: center;
  gap: 10px;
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

.case-selector-description {
  margin: 0;
  font-size: 13px;
  color: #606266;
  line-height: 1.5;
}

.workspace-row {
  margin-top: 8px;
}

.prompt-layout .prompt-column,
.prompt-layout .chat-column {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.prompt-editor-card {
  border-radius: 20px;
}

.prompt-editor-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.prompt-editor-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
  font-size: 16px;
  color: #1f2a37;
}

.prompt-header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.prompt-header-link {
  font-weight: 500;
  color: #5c6cfe;
}

.prompt-editor-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.prompt-version-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 14px;
  background: #f4f7ff;
  font-size: 13px;
  color: #5e6a7d;
}

.prompt-version-chip {
  font-weight: 600;
  color: #1f2a37;
}

.prompt-textarea :deep(.el-textarea__inner) {
  font-family: 'SFMono-Regular', Menlo, Consolas, monospace;
  line-height: 1.6;
  background: #f7f8fa;
  min-height: 360px;
  border-radius: 16px;
  border: 1px solid #e1e7ff;
  box-shadow: inset 0 1px 3px rgba(20, 44, 93, 0.04);
}

.prompt-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  font-size: 12px;
  color: #909399;
  gap: 12px;
}

.prompt-meta {
  display: flex;
  align-items: center;
  gap: 16px;
}

.prompt-actions {
  display: flex;
  gap: 8px;
}

.response-card {
  border-radius: 20px;
}

.response-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.response-header-left {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.response-title {
  font-weight: 600;
  font-size: 16px;
  color: #1f2a37;
}

.response-subtitle {
  font-size: 13px;
  color: #8a94a6;
}

.response-header-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.model-chip {
  border-color: #dbe4ff;
  color: #3b82f6;
  background: #f4f7ff;
}

.response-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.response-action-divider {
  display: block;
  width: 1px;
  height: 16px;
  background: #e5e7eb;
}

.response-view {
  min-height: 420px;
}

.conversation-scroll {
  width: 100%;
}

.response-empty {
  min-height: 360px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #8a94a6;
  text-align: center;
}

.response-empty-illustration {
  width: 140px;
  height: 110px;
  border-radius: 18px;
  background: linear-gradient(135deg, rgba(99, 123, 255, 0.2), rgba(148, 163, 184, 0.2));
}

.response-stats-panel {
  display: flex;
  gap: 12px;
  padding: 14px 18px;
  border-radius: 16px;
  background: #f5f7fa;
  border: 1px solid #edf1f7;
}

.response-stat-item {
  flex: 1;
}

.response-stat-label {
  font-size: 12px;
  color: #909399;
}

.response-stat-value {
  display: block;
  margin-top: 4px;
  font-size: 20px;
  font-weight: 600;
  color: #1f2a37;
}

.composer-card {
  border: 1px solid #ebeef5;
  border-radius: 18px;
  padding: 16px;
  background: #fff;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.04);
}

.chat-input :deep(.el-textarea__inner) {
  border-radius: 12px;
  border: 1px solid #e4e7ed;
  background: #f8fafc;
  min-height: 120px;
  font-size: 14px;
}

.composer-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 12px;
  font-size: 13px;
}

.composer-shortcuts {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #606266;
}

.shortcut-divider {
  width: 1px;
  height: 14px;
  background: #e5e7eb;
}

.composer-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.composer-hint {
  font-size: 12px;
  color: #909399;
}

.conversation-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.message-item {
  display: flex;
  gap: 12px;
  animation: fadeIn 0.3s ease;
}

.message-avatar {
  flex-shrink: 0;
}

.message-body {
  flex: 1;
  background: #f8f9fb;
  border-radius: 12px;
  padding: 12px 16px;
}

.message-item.user .message-body {
  background: linear-gradient(135deg, #6a7bff, #916bff);
  color: #ffffff;
}

.message-header {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: inherit;
  margin-bottom: 8px;
  opacity: 0.85;
}

.message-text {
  white-space: pre-wrap;
  line-height: 1.6;
  font-size: 14px;
}

.message-item.user .message-text {
  color: #ffffff;
}

.message-actions {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.message-item.user .message-actions :deep(.el-button) {
  color: #f0f0ff;
}

.insight-card {
  border: 1px solid #ebeef5;
}

.insight-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
}

.insight-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
}

.insight-item {
  background: #f8f9fb;
  border-radius: 12px;
  padding: 12px 14px;
}

.insight-label {
  font-size: 12px;
  color: #909399;
}

.insight-value {
  display: block;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.insight-item p {
  margin: 6px 0 0;
  font-size: 13px;
  color: #606266;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
