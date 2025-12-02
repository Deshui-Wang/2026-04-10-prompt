<template>
  <div class="assistant-panel-container">
    <div class="assistant-panel-header">
      <div>
        <h3 class="assistant-title">辅助功能</h3>
        <p class="assistant-subtitle">实时洞察生成效果，后续工具陆续补充</p>
      </div>
      <div class="header-actions">
        <el-button
          text
          :icon="Close"
          @click="$emit('close')"
          class="close-button"
        />
      </div>
    </div>

    <div class="assistant-panel-content">
      <el-tabs v-model="activeTab" stretch>
        <el-tab-pane label="智能分析" name="analysis">
          <!-- 未分析状态：显示一键分析按钮 -->
          <div v-if="!hasAnalyzed" class="analysis-empty">
            <div class="empty-content">
              <p class="empty-text">点击下方按钮开始AI智能分析</p>
              <el-button
                color="#6366f1"
                size="large"
                :icon="MagicStick"
                @click="handleStartAnalysis"
                class="start-analysis-button"
              >
                一键AI智能分析
              </el-button>
            </div>
          </div>

          <!-- 已分析状态：显示分析内容 -->
          <div v-else class="analysis-content" v-loading="!analysisReport">
            <div class="analysis-section" v-if="analysisReport">
              <div class="section-header">
                <div class="section-header-top">
                  <div>
                    <h4>质量分析</h4>
                    <span class="section-subtitle">基于当前提示词的随机质量评估</span>
                  </div>
                  <el-button
                    v-if="props.contentModified"
                    text
                    size="small"
                    :icon="RefreshRight"
                    @click="regenerateAnalysis"
                    class="refresh-analysis-button"
                  >
                    刷新分析
                  </el-button>
                </div>
              </div>
              <div class="insight-grid">
                <!-- <div
                  v-for="item in analysisReport.quality_analysis"
                  :key="item.title"
                  class="insight-card"
                >
                  <p class="insight-title">{{ item.title }}</p>
                  <p class="insight-meta">
                    评分：<span :class="['score-badge', `score-${item.level}`]">{{ item.score }}</span>
                  </p>
                  <p class="insight-desc">{{ item.detail }}</p>
                </div> -->

                <div class="insight-card">
                  <p class="insight-title">结构清晰度</p>
                  <p class="insight-meta">
                    评分：
                    <span :class="['score-badge', `score-${filterLevel(analysisReport.quality_analysis.structure_clarity.scores)}`]">
                      {{ analysisReport.quality_analysis.structure_clarity.scores }}
                    </span>
                  </p>
                  <p class="insight-desc">{{ analysisReport.quality_analysis.structure_clarity.desc }}</p>
                </div>
                
                <div class="insight-card">
                  <p class="insight-title">上下文充分度</p>
                  <p class="insight-meta">
                    评分：
                    <span :class="['score-badge', `score-${filterLevel(analysisReport.quality_analysis.context_sufficiency.scores)}`]">
                      {{ analysisReport.quality_analysis.context_sufficiency.scores }}
                    </span>
                  </p>
                  <p class="insight-desc">{{ analysisReport.quality_analysis.context_sufficiency.desc }}</p>
                </div>
                
                <div class="insight-card">
                  <p class="insight-title">变量约束力度</p>
                  <p class="insight-meta">
                    评分：
                    <span :class="['score-badge', `score-${filterLevel(analysisReport.quality_analysis.variable_constraints.scores)}`]">
                      {{ analysisReport.quality_analysis.variable_constraints.scores }}
                    </span>
                  </p>
                  <p class="insight-desc">{{ analysisReport.quality_analysis.variable_constraints.desc }}</p>
                </div>
                
              </div>
            </div>

            <div class="analysis-section" v-if="analysisReport">
              <div class="section-header">
                <h4>优化建议</h4>
                <span class="section-subtitle">随机建议帮助提升提示词表现</span>
              </div>
              <ul class="suggestion-list">
                <li v-for="(suggestion, index) in analysisReport.optimization_suggestions" :key="index">
                  <span class="suggestion-index">建议 {{ index + 1 }}</span>
                  <p class="suggestion-text">{{ suggestion }}</p>
                </li>
              </ul>
            </div>

            <div class="analysis-section" v-if="analysisReport">
              <div class="section-header">
                <h4>变量检测</h4>
                <span class="section-subtitle">随机抽取潜在变量并提示风险</span>
              </div>
              <div class="variable-list">
                <div
                  v-for="variable in analysisReport.variable_risks"
                  :key="variable.word"
                  class="variable-item"
                >
                  <div>
                    <p class="variable-name">{{ variable.word }}</p>
                    <p class="variable-desc">{{ variable.risk_desc }}</p>
                  </div>
                  <el-tag :type="variable.risk_level === '高' ? 'danger' : 'warning'">
                    风险：{{ variable.risk_level }}
                  </el-tag>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="测试工具" name="testing">
          <div class="testing-content">
            <!-- 第一部分：模型选择 -->
            <model-select v-model="curModel" multiple :limit="4" :width="`100%`" />

            <!-- 第二部分：对比视图 -->
            <transition name="fade">
              <div v-if="curModelReply.length" class="testing-section comparison-section">
                <div class="section-header">
                  <h4>模型对比结果</h4>
                  <span class="section-subtitle">基于当前提示词的测试数据</span>
                </div>
                <div class="comparison-cards-wrapper">
                  <div
                    v-for="(row, index) in curModelReply"
                    :key="index"
                    class="model-comparison-card"
                    v-loading="row.aiReplyLoading"
                  >
                    <div class="model-card-header">
                      <div class="model-cell">
                        <img :src="iconMap[row.model]" alt="">
                        <span class="model-name">{{ row.model }}</span>
                      </div>
                    </div>
                    <div class="model-metrics">
                      <div class="metric-item">
                        <span class="metric-label">响应时间</span>
                        <span :class="['metric-value', getResponseTimeClass(row.aiReply.latency)]">
                          {{ Math.floor((row.aiReply.latency) * 1000) }}ms
                        </span>
                      </div>
                      <div class="metric-item">
                        <span class="metric-label">Token消耗</span>
                        <span class="metric-value">{{ row.aiReply.total_tokens }}</span>
                      </div>
                      <div class="metric-item">
                        <span class="metric-label">预估成本</span>
                        <span class="metric-value">{{ row.aiReply.total_price }} {{ row.aiReply.currency }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </transition>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue';
import { Close, RefreshRight, MagicStick, VideoPlay } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import axios from 'axios';
import modelSelect from "@/views/workshop/components/modelSelect.vue";
import { fetchSSE, scrollComparisonToBottom } from '@/utils/workflow';
import { iconMap } from '@/constants/model';

import { useAuthStore } from '@/stores/auth';
import { ms } from 'element-plus/es/locale/index.mjs';
const authStore = useAuthStore();

const props = defineProps({
  promptInput: {
    type: String,
    required: true
  },
  contentModified: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['close', 'analysis-started']);

const activeTab = ref('analysis');

// 是否已执行分析
const hasAnalyzed = ref(false);
const analysisReport = ref(null);
// 评分等级过滤函数
const filterLevel = (score) => {
  if (score >= 8) return 'high';
  if (score >= 5) return 'medium';
  return 'low';
};
// 智能分析-ai
const AIAnalysisFn = async () => {
  analysisReport.value = null;
  const params = {
    inputs: {
      prompt: props.promptInput
    },
    response_mode: "blocking",
    user: `${authStore.userInfo?.userId}_${authStore.spaceid}` || '',
    extend: {
      agentCode: "2promptgongzuotaizhinengfenxi",
    },
  };

  const url = `${import.meta.env.VITE_APP_YCYT_API}/api-ai/bot/sync/botSyncWorkflows`;

  axios.request({
    url: url,
    method: "POST",
    data: params,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${authStore.token || ""}`,
    },
  }).then((response) => {
    const resData = response.data.data?.outputs?.result || null;
    const resultData = JSON.parse(resData || '{}');
    console.log("AI智能分析：", resultData);
    
    analysisReport.value = resultData
    // 刷新分析后，通知父组件更新内容快照
    emit('analysis-started');

  }).catch((error) => {
    console.error("AI智能分析错误：", error);
    ElMessage.error("AI智能分析异常，请稍后重试");
  });
};
// 重新生成分析
const regenerateAnalysis = () => {
  if(props.promptInput.trim() === ''){
    ElMessage.warning("提示词内容为空，无法进行分析");
    return;
  }
  AIAnalysisFn();
};
// 开始分析
const handleStartAnalysis = () => {
  if(props.promptInput.trim() === ''){
    ElMessage.warning("提示词内容为空，无法进行分析");
    return;
  }
  AIAnalysisFn();
  hasAnalyzed.value = true;
  // 通知父组件分析已开始
  emit('analysis-started');
};

// 测试工具相关
const curModel = ref([]); // 当前选择的模型
const curModelReply = ref([]); // 当前模型回答列表


// 模型对话调用
const promptFn = async (model, str, promptRef, loadingRef) => {
  const params = {
    "extend": {
      "agentCode": "promp-zpzl-sx-chat"
    },
    "conversation_id": "",
    "inputs": {
      "model": model,
    },
    "query": str,
    "user": `${authStore.userInfo?.userId}_${authStore.spaceid}` || '',
    "response_mode": "streaming",
  };

  const url = `${import.meta.env.VITE_APP_YCYT_API}/api-ai/bot/sse/botSSEChatMessages`;
  // 重置目标 refs（清空内容并标记 loading）
  if (promptRef && typeof promptRef === 'object' && 'value' in promptRef) promptRef.value = '';
  if (loadingRef && typeof loadingRef === 'object' && 'value' in loadingRef) loadingRef.value = true;

  try {
    await fetchSSE(
      url,
      {
        ...params,
        onStart: () => {
          console.log('started', params.inputs?.model);
          try { if (loadingRef && typeof loadingRef === 'object' && 'value' in loadingRef) loadingRef.value = true; } catch (e) {}
        },
        onMessage: (msg) => {
          if(msg?.event === "message_end"){
            promptRef.value = {
              total_price: msg?.metadata.usage.total_price,//预估成本
              total_tokens: msg?.metadata.usage.total_tokens,//token消耗
              latency: msg?.metadata.usage.latency,//响应时间
              currency: msg?.metadata.usage.currency,//货币单位
            }
          }
        },
        onFinish: () => {
          console.log('finished', params.inputs?.model);
          try { if (loadingRef && typeof loadingRef === 'object' && 'value' in loadingRef) loadingRef.value = false; } catch (e) {}
        },
        onError: (e) => {
          console.error('fetchSSE error', e);
          try { if (loadingRef && typeof loadingRef === 'object' && 'value' in loadingRef) loadingRef.value = false; } catch (err) {}
        },
      },
    );
  } catch (e) {
    console.error(e);
    if (loadingRef && typeof loadingRef === 'object' && 'value' in loadingRef) loadingRef.value = false;
  }
}
// 获取模型回答
const getModelReply = async (modelValues) => {
  // 为每个 model 创建并发任务，等待所有 promptFn 完成后再返回
  const tasks = modelValues.map(async (model) => {
    const existing = curModelReply.value.find((item) => item.model === model);
    if (existing) return;

    const modelReplyObj = {
      model: model,
      aiReply: ref(''),
      aiReplyLoading: ref(true),
    };
    curModelReply.value.push(modelReplyObj);
    // 确保DOM更新，以便显示骨架/加载
    await nextTick();

    // 同时触发参考答案和我的修正回答，请求并行执行
    await Promise.all([
      promptFn(
        model,
        props.promptInput,
        modelReplyObj.aiReply,
        modelReplyObj.aiReplyLoading
      )
    ]);
  });

  await Promise.all(tasks);
  return curModelReply.value;
};
watch(
  () => curModel.value,
  async (newVal) => {
    console.log("当前选择的模型：", newVal);
    curModelReply.value = [];
    if (!newVal || newVal.length === 0) {
      return;
    }
    if(props.promptInput.trim() === ''){
      ElMessage.warning("提示词内容为空，无法进行测试");
      return;
    }
    // 模型变更时获取对应回答，等待完成后保存结果
    try {
      await getModelReply(newVal);
      // await saveModelReplies();
    } catch (e) {
      console.error('getModelReply/saveModelReplies error', e);
    }
  }
);


const testModels = [
  { value: 'gpt-4', label: 'GPT-4', description: 'OpenAI GPT-4', badge: 'GPT' },
  { value: 'gpt-5', label: 'GPT-5', description: 'OpenAI GPT-5', badge: 'GPT' },
  { value: 'claude-3.5', label: 'Claude 3.5', description: 'Anthropic Claude 3.5', badge: 'CL' },
  { value: 'claude-4', label: 'Claude 4', description: 'Anthropic Claude 4', badge: 'CL' },
  { value: 'claude-4.5', label: 'Claude 4.5', description: 'Anthropic Claude 4.5', badge: 'CL' },
  { value: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro', description: 'Google Gemini 2.5 Pro', badge: 'GM' },
  { value: 'gemini-3-pro', label: 'Gemini 3 Pro', description: 'Google Gemini 3 Pro', badge: 'GM' },
  { value: 'doubao', label: '豆包', description: '字节跳动豆包', badge: '豆' },
  { value: 'qianwen', label: '千问', description: '阿里云通义千问', badge: '千' },
  { value: 'deepseek', label: 'DeepSeek', description: 'DeepSeek AI', badge: 'DS' },
  { value: 'zhipu', label: '智谱', description: '智谱AI', badge: '智' }
];

const selectedTestModels = ref([]);
const showComparison = ref(false);
const isRunningTest = ref(false);
const comparisonData = ref([]);

const toggleModelSelection = (modelValue) => {
  const index = selectedTestModels.value.indexOf(modelValue);
  if (index > -1) {
    selectedTestModels.value.splice(index, 1);
  } else {
    selectedTestModels.value.push(modelValue);
  }
};

const generateComparisonData = (models) => {
  // 生成模拟的对比数据
  const data = models.map((modelValue) => {
    const model = testModels.find((m) => m.value === modelValue);
    // 生成随机但合理的测试数据
    const baseResponseTime = Math.floor(Math.random() * 2000) + 500;
    const baseTokenUsage = Math.floor(Math.random() * 5000) + 1000;
    const baseSuccessRate = Math.floor(Math.random() * 20) + 80;
    const baseQualityScore = (Math.random() * 2 + 7).toFixed(1);
    const baseAvgLatency = Math.floor(Math.random() * 500) + 200;
    const baseCost = (Math.random() * 0.05 + 0.01).toFixed(4);

    return {
      model: model.label,
      badge: model.badge,
      responseTime: baseResponseTime,
      tokenUsage: baseTokenUsage.toLocaleString(),
      successRate: baseSuccessRate,
      qualityScore: baseQualityScore,
      avgLatency: baseAvgLatency,
      cost: baseCost
    };
  });
  return data;
};

const runTest = () => {
  if (selectedTestModels.value.length === 0) return;
  
  isRunningTest.value = true;
  showComparison.value = false;
  
  // 模拟测试运行过程
  setTimeout(() => {
    comparisonData.value = generateComparisonData(selectedTestModels.value);
    showComparison.value = true;
    isRunningTest.value = false;
  }, 1500);
};

const resetTest = () => {
  showComparison.value = false;
  comparisonData.value = [];
  selectedTestModels.value = [];
};

const getResponseTimeClass = (time) => {
  if (time < 1000) return 'response-fast';
  if (time < 2000) return 'response-medium';
  return 'response-slow';
};

const getSuccessRateColor = (rate) => {
  if (rate >= 95) return '#67c23a';
  if (rate >= 85) return '#e6a23c';
  return '#f56c6c';
};

const getQualityLevel = (score) => {
  const num = parseFloat(score);
  if (num >= 8.5) return 'high';
  if (num >= 7.5) return 'medium';
  return 'low';
};
</script>

<style scoped>
.assistant-panel-container {
  height: 100%;
  background: #fff;
  border-radius: 12px;
  border: 1px solid #e4e7ed;
  display: flex;
  flex-direction: column;
}

.assistant-panel-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid #e4e7ed;
}

.assistant-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.assistant-subtitle {
  margin: 4px 0 0;
  font-size: 13px;
  color: #909399;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.close-button {
  padding: 4px;
}

.assistant-panel-content {
  flex: 1;
  min-height: 0;
  padding: 0 20px 20px;
  display: flex;
  flex-direction: column;
}

.assistant-panel-content :deep(.el-tabs) {
  height: 100%;
}

.assistant-panel-content :deep(.el-tabs__content) {
  overflow: auto;
}

.analysis-empty {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
  padding: 40px 20px;
}

.empty-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
}

.empty-text {
  font-size: 15px;
  color: #909399;
  margin: 0;
}

.start-analysis-button {
  padding: 12px 32px;
  font-size: 15px;
  font-weight: 500;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
  transition: all 0.2s;
}

.start-analysis-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(99, 102, 241, 0.4);
}

.run-test-button {
  font-weight: 500;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
  transition: all 0.2s;
}

.run-test-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(99, 102, 241, 0.4);
}

.analysis-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding-top: 12px;
  min-height: 300px;
}

.analysis-section {
  border: 1px solid #ebeef5;
  border-radius: 12px;
  padding: 16px;
  background: #f9fbff;
}

.section-header {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 12px;
}

.section-header-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.refresh-analysis-button {
  flex-shrink: 0;
  margin-top: -4px;
}

.section-header h4 {
  margin: 0;
  font-size: 16px;
  color: #303133;
}

.section-subtitle {
  font-size: 13px;
  color: #909399;
}

.insight-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 12px;
}

.insight-card {
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 10px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.insight-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.insight-meta {
  margin: 0;
  font-size: 12px;
  color: #909399;
}

.score-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
}

.score-high {
  background: rgba(103, 194, 58, 0.15);
  color: #67c23a;
}

.score-medium {
  background: rgba(230, 162, 60, 0.15);
  color: #e6a23c;
}

.score-low {
  background: rgba(245, 108, 108, 0.15);
  color: #f56c6c;
}

.insight-desc {
  margin: 0;
  font-size: 13px;
  color: #606266;
  line-height: 1.4;
}

.suggestion-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.suggestion-list li {
  background: #fff;
  border: 1px dashed #dcdfe6;
  border-radius: 10px;
  padding: 10px 12px;
}

.suggestion-index {
  font-size: 12px;
  color: #909399;
}

.suggestion-text {
  margin: 4px 0 0;
  color: #303133;
  line-height: 1.4;
}

.variable-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.variable-item {
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 10px;
  padding: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.variable-name {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.variable-desc {
  margin: 4px 0 0;
  font-size: 13px;
  color: #606266;
}

.placeholder-wrapper {
  padding: 40px 0;
  display: flex;
  justify-content: center;
}

/* 测试工具样式 */
.testing-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding-top: 12px;
}

.testing-section {
  border: 1px solid #ebeef5;
  border-radius: 12px;
  padding: 16px;
  background: #f9fbff;
}

.testing-section:not(.comparison-section) {
  padding: 12px 16px;
}

.comparison-section {
  margin-top: 12px;
}

.model-selection-title {
  font-size: 14px;
  font-weight: 500;
  color: #909399;
  margin: 0 0 12px 0;
}

.model-selection-list {
  display: flex;
  flex-wrap: wrap;
  gap: 5px 15px;
  margin-bottom: 16px;
}

.model-selection-item {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  user-select: none;
}

.model-selection-item :deep(.el-checkbox) {
  margin-right: 0;
}

.model-selection-item :deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
  background-color: #5c8dff;
  border-color: #5c8dff;
}

.model-selection-label {
  font-size: 14px;
  color: #5c8dff;
  font-weight: 500;
}

.testing-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  padding-top: 12px;
  border-top: 1px solid #ebeef5;
}

.comparison-cards-wrapper {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.model-comparison-card {
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.model-card-header {
  padding-bottom: 12px;
  border-bottom: 1px solid #ebeef5;
}

.model-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.model-cell img {
  height: 20px;
}

.model-badge {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: linear-gradient(135deg, #5c8dff, #7d6bff);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  flex-shrink: 0;
}

.model-name {
  font-weight: 600;
  color: #303133;
  font-size: 15px;
}

.model-metrics {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

@media (max-width: 600px) {
  .model-metrics {
    grid-template-columns: 1fr;
  }
}

.metric-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.metric-label {
  font-size: 13px;
  color: #909399;
  font-weight: 500;
}

.metric-value {
  font-weight: 600;
  color: #303133;
  font-size: 14px;
}

.metric-progress {
  width: 100%;
}

.response-fast {
  color: #67c23a;
}

.response-medium {
  color: #e6a23c;
}

.response-slow {
  color: #f56c6c;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>

