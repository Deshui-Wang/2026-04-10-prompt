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
          <div v-else class="analysis-content">
            <div class="analysis-section">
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
                <div
                  v-for="item in analysisReport.quality"
                  :key="item.title"
                  class="insight-card"
                >
                  <p class="insight-title">{{ item.title }}</p>
                  <p class="insight-meta">
                    评分：<span :class="['score-badge', `score-${item.level}`]">{{ item.score }}</span>
                  </p>
                  <p class="insight-desc">{{ item.detail }}</p>
                </div>
              </div>
            </div>

            <div class="analysis-section">
              <div class="section-header">
                <h4>优化建议</h4>
                <span class="section-subtitle">随机建议帮助提升提示词表现</span>
              </div>
              <ul class="suggestion-list">
                <li v-for="(suggestion, index) in analysisReport.suggestions" :key="index">
                  <span class="suggestion-index">建议 {{ index + 1 }}</span>
                  <p class="suggestion-text">{{ suggestion }}</p>
                </li>
              </ul>
            </div>

            <div class="analysis-section">
              <div class="section-header">
                <h4>变量检测</h4>
                <span class="section-subtitle">随机抽取潜在变量并提示风险</span>
              </div>
              <div class="variable-list">
                <div
                  v-for="variable in analysisReport.variables"
                  :key="variable.name"
                  class="variable-item"
                >
                  <div>
                    <p class="variable-name">{{ variable.name }}</p>
                    <p class="variable-desc">{{ variable.hint }}</p>
                  </div>
                  <el-tag :type="variable.risk === '高' ? 'danger' : 'warning'">
                    风险：{{ variable.risk }}
                  </el-tag>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="测试工具" name="testing">
          <div class="testing-content">
            <!-- 第一部分：模型选择 -->
            <div class="testing-section">
              <h4 class="model-selection-title">模型选择</h4>
              <div class="model-selection-list">
                <div
                  v-for="model in testModels"
                  :key="model.value"
                  class="model-selection-item"
                  @click="toggleModelSelection(model.value)"
                >
                  <el-checkbox
                    :model-value="selectedTestModels.includes(model.value)"
                    @change="toggleModelSelection(model.value)"
                    @click.stop
                  />
                  <span class="model-selection-label">{{ model.label }}</span>
                </div>
              </div>
              <div class="testing-actions">
                <el-button
                  color="#6366f1"
                  :icon="VideoPlay"
                  :disabled="selectedTestModels.length === 0 || isRunningTest"
                  :loading="isRunningTest"
                  @click="runTest"
                  class="run-test-button"
                >
                  运行测试
                </el-button>
              </div>
            </div>

            <!-- 第二部分：对比视图 -->
            <transition name="fade">
              <div v-if="showComparison" class="testing-section comparison-section">
                <div class="section-header">
                  <h4>模型对比结果</h4>
                  <span class="section-subtitle">基于当前提示词的测试数据</span>
                </div>
                <div class="comparison-cards-wrapper">
                  <div
                    v-for="(row, index) in comparisonData"
                    :key="index"
                    class="model-comparison-card"
                  >
                    <div class="model-card-header">
                      <div class="model-cell">
                        <span class="model-badge">{{ row.badge }}</span>
                        <span class="model-name">{{ row.model }}</span>
                      </div>
                    </div>
                    <div class="model-metrics">
                      <div class="metric-item">
                        <span class="metric-label">响应时间</span>
                        <span :class="['metric-value', getResponseTimeClass(row.responseTime)]">
                          {{ row.responseTime }}ms
                        </span>
                      </div>
                      <div class="metric-item">
                        <span class="metric-label">Token消耗</span>
                        <span class="metric-value">{{ row.tokenUsage }}</span>
                      </div>
                      <div class="metric-item">
                        <span class="metric-label">成功率</span>
                        <div class="metric-progress">
                          <el-progress
                            :percentage="row.successRate"
                            :color="getSuccessRateColor(row.successRate)"
                            :stroke-width="8"
                          />
                        </div>
                      </div>
                      <div class="metric-item">
                        <span class="metric-label">质量评分</span>
                        <span :class="['score-badge', `score-${getQualityLevel(row.qualityScore)}`]">
                          {{ row.qualityScore }}
                        </span>
                      </div>
                      <div class="metric-item">
                        <span class="metric-label">平均延迟</span>
                        <span class="metric-value">{{ row.avgLatency }}ms</span>
                      </div>
                      <div class="metric-item">
                        <span class="metric-label">预估成本</span>
                        <span class="metric-value">${{ row.cost }}</span>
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
import { ref, watch } from 'vue';
import { Close, RefreshRight, MagicStick, VideoPlay } from '@element-plus/icons-vue';

const props = defineProps({
  contentModified: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['close', 'analysis-started']);

const activeTab = ref('analysis');

// 是否已执行分析
const hasAnalyzed = ref(false);

const analysisReport = ref({
  quality: [],
  suggestions: [],
  variables: []
});

const qualitySamples = [
  {
    title: '结构清晰度',
    detail: '提示词结构分明，信息层次较好，但可添加约束示例辅助模型理解。',
    score: 8.6,
    level: 'high'
  },
  {
    title: '目标精准度',
    detail: '目标描述明确但没有指出期望的输出格式，可能导致结果不稳定。',
    score: 7.8,
    level: 'medium'
  },
  {
    title: '上下文充分度',
    detail: '背景描述不足，建议增加用户场景和角色设定以提升准确性。',
    score: 6.9,
    level: 'medium'
  },
  {
    title: '变量约束力度',
    detail: '变量约束缺失，模型可能自行编造细节，建议添加常见异常说明。',
    score: 6.2,
    level: 'low'
  }
];

const suggestionSamples = [
  '补充输入与输出的示例对，提高模型对格式的遵循度。',
  '加入“不需要的内容”描述，限制模型生成冗余信息。',
  '明确任务角色（如专家身份），让模型保持特定语气与视角。',
  '拆分复杂需求为多步指令，并在提示词中标明执行顺序。',
  '提供关键变量的默认值和取值范围，避免模型随意臆造。'
];

const variableSamples = [
  { name: 'user_profile', hint: '缺少用户画像，模型难以理解目标人群。', risk: '高' },
  { name: 'tone', hint: '没有限定语气，输出风格可能与品牌不符。', risk: '中' },
  { name: 'channel', hint: '未指定发布渠道，模型无法优化内容长度。', risk: '中' },
  { name: 'forbidden_list', hint: '缺少禁用词，可能触发不当内容。', risk: '高' },
  { name: 'dataset_ref', hint: '引用数据集为空，导致事实依据不足。', risk: '中' }
];

const getRandomItems = (list, count) => {
  const copy = [...list];
  const result = [];
  for (let i = 0; i < count && copy.length; i += 1) {
    const index = Math.floor(Math.random() * copy.length);
    result.push(copy.splice(index, 1)[0]);
  }
  return result;
};

const regenerateAnalysis = () => {
  analysisReport.value = {
    quality: getRandomItems(qualitySamples, 3),
    suggestions: getRandomItems(suggestionSamples, 3),
    variables: getRandomItems(variableSamples, 2)
  };
  // 刷新分析后，通知父组件更新内容快照
  emit('analysis-started');
};

const handleStartAnalysis = () => {
  regenerateAnalysis();
  hasAnalyzed.value = true;
  // 通知父组件分析已开始
  emit('analysis-started');
};

// 测试工具相关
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
  margin-left: 4px;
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

