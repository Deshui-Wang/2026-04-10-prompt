<template>
  <PageSection
    title="思维链 (CoT) 调试器"
    description="一键对比 Zero-shot / Few-shot CoT，不同推理链输出差异可视化，帮助快速定位推理缺口。"
  >
    <div class="cot-lab">
      <div class="cot-controls">
        <div class="cot-switches">
          <el-switch v-model="zeroShotCot" active-text="Zero-shot CoT" />
          <el-switch v-model="fewShotEnabled" active-text="Few-shot 样本" />
        </div>
        <el-input
          v-model="cotQuestion"
          type="textarea"
          :rows="3"
          placeholder="输入需要推理的问题，例如：'为什么订单同比增长 20% 但利润下降？'"
        />
        <div class="cot-output-grid">
          <el-card shadow="never">
            <template #header>
              <span>未启用 CoT</span>
            </template>
            <pre>{{ cotBaseOutput }}</pre>
          </el-card>
          <el-card shadow="never">
            <template #header>
              <span>当前设定</span>
              <el-tag size="small" type="success">CoT {{ zeroShotCot ? 'ON' : 'OFF' }}</el-tag>
            </template>
            <pre>{{ cotEnhancedOutput }}</pre>
          </el-card>
        </div>
      </div>
      <div class="fewshot-panel">
        <h4>Few-shot 样本编辑器</h4>
        <el-form :model="newFewShotSample" label-position="top" class="fewshot-form">
          <el-form-item label="问题">
            <el-input v-model="newFewShotSample.question" placeholder="请输入示例问题" />
          </el-form-item>
          <el-form-item label="推理过程">
            <el-input
              v-model="newFewShotSample.reasoning"
              type="textarea"
              :rows="2"
              placeholder="逐步说明思考过程"
            />
          </el-form-item>
          <el-form-item label="答案">
            <el-input v-model="newFewShotSample.answer" placeholder="示例输出" />
          </el-form-item>
          <div class="fewshot-actions">
            <el-button type="primary" @click="addFewShotSample">
              <el-icon><Plus /></el-icon>
              添加样本
            </el-button>
            <el-tag type="info" effect="plain">
              样本数 {{ fewShotStats.count }} · 平均推理 {{ fewShotStats.avgSteps }} 步
            </el-tag>
          </div>
        </el-form>
        <el-table :data="fewShotSamples" size="small" stripe>
          <el-table-column prop="question" label="问题" width="160" show-overflow-tooltip />
          <el-table-column prop="reasoning" label="推理" show-overflow-tooltip />
          <el-table-column prop="answer" label="答案" width="160" show-overflow-tooltip />
          <el-table-column width="80">
            <template #default="{ row }">
              <el-button text size="small" type="danger" @click="removeFewShotSample(row.id)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </PageSection>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { Plus } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import PageSection from '@/components/layout/PageSection.vue';

const zeroShotCot = ref(true);
const fewShotEnabled = ref(true);
const cotQuestion = ref('为什么订单量上涨 20% 但利润率下降？请给出业务推理。');
const fewShotSamples = ref([
  {
    id: 101,
    question: '客户投诉率下降但满意度未提升的原因？',
    reasoning: '1. 识别指标差异；2. 检查反馈渠道；3. 分析补偿策略影响。',
    answer: '满意度与投诉率非线性，需增加积极触点。',
    type: 'success',
    typeLabel: '体验'
  },
  {
    id: 102,
    question: '转化率稳定但 CAC 上升？',
    reasoning: '1. 拆分渠道；2. 分析获客成本；3. 定位高成本渠道。',
    answer: '建议削减无效投放并增加复购流程。',
    type: 'warning',
    typeLabel: '营销'
  }
]);
const newFewShotSample = reactive({
  question: '',
  reasoning: '',
  answer: '',
  type: 'info',
  typeLabel: '自定义'
});

const buildCotOutput = (enhanced) => {
  const steps = [
    `问题：${cotQuestion.value}`,
    enhanced && zeroShotCot.value ? '指令：让我们逐步思考，逐项验证假设。' : null,
    enhanced && fewShotEnabled.value && fewShotSamples.value.length
      ? `Few-shot 示例：${fewShotSamples.value
          .map((sample, index) => `${index + 1}. ${sample.reasoning}`)
          .join(' | ')}`
      : null,
    '推理过程：',
    enhanced
      ? '- 拆解变量 -> 分析影响 -> 综合输出建议'
      : '- 直接给出答案，缺少推理细节',
    '答案：请根据上述推理给出结论。'
  ].filter(Boolean);
  return steps.join('\n');
};

const cotBaseOutput = computed(() => buildCotOutput(false));
const cotEnhancedOutput = computed(() => buildCotOutput(true));

const addFewShotSample = () => {
  if (!newFewShotSample.question.trim() || !newFewShotSample.reasoning.trim() || !newFewShotSample.answer.trim()) {
    ElMessage.warning('请完整填写问题、推理和答案');
    return;
  }
  fewShotSamples.value.push({
    id: Date.now(),
    question: newFewShotSample.question,
    reasoning: newFewShotSample.reasoning,
    answer: newFewShotSample.answer,
    type: 'info',
    typeLabel: '自定义'
  });
  newFewShotSample.question = '';
  newFewShotSample.reasoning = '';
  newFewShotSample.answer = '';
  ElMessage.success('样本已添加');
};

const removeFewShotSample = (id) => {
  fewShotSamples.value = fewShotSamples.value.filter((sample) => sample.id !== id);
};

const fewShotStats = computed(() => ({
  count: fewShotSamples.value.length,
  avgSteps:
    fewShotSamples.value.length === 0
      ? 0
      : Math.round(
          fewShotSamples.value.reduce(
            (sum, sample) => sum + sample.reasoning.split(/[,，。;；]/).length,
            0
          ) / fewShotSamples.value.length
        )
}));
</script>

<style scoped>
.cot-lab {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
}

.cot-controls {
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 20px;
  padding: 20px;
  background: #fff;
  display: flex;
  flex-direction: column;
  gap: 16px;
  justify-content: space-between;
}

.cot-switches {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.cot-output-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.cot-output-grid pre {
  margin: 0;
  white-space: pre-wrap;
  line-height: 1.6;
  font-family: 'JetBrains Mono', monospace;
  font-size: 13px;
}

.fewshot-panel {
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 20px;
  padding: 20px;
  background: #fff;
  display: flex;
  flex-direction: column;
  gap: 16px;
  justify-content: space-between;
}

.fewshot-form {
  border: 1px dashed var(--el-border-color-lighter);
  border-radius: 12px;
  padding: 12px;
  background: #f9fafc;
}

.fewshot-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}
</style>

