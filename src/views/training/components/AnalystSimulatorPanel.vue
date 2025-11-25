<template>
  <PageSection
    title="数据分析师模拟器"
    description="选取预置数据库，按 5W1H 先拆解需求，再一键生成 Markdown 报告，训练结构化分析思维。"
    status="info"
  >
    <div class="analyst-lab">
      <div class="analyst-config">
        <el-form label-position="top">
          <el-form-item label="选择数据集">
            <el-select v-model="selectedDataset">
              <el-option
                v-for="dataset in analystDatasets"
                :key="dataset.value"
                :label="dataset.label"
                :value="dataset.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="需求描述">
            <el-input
              v-model="analystPrompt"
              type="textarea"
              :rows="4"
              placeholder="请让 AI 在 Markdown 中输出 GMV 趋势、异常区域以及行动建议..."
            />
          </el-form-item>
          <el-button type="primary" @click="generateAnalysisReport">生成报告</el-button>
        </el-form>
        <el-card v-if="analysisReport" shadow="never" class="report-card">
          <template #header>
            <span>自动生成的 Markdown 报告</span>
          </template>
          <pre>{{ analysisReport }}</pre>
        </el-card>
      </div>
      <div class="analyst-meta">
        <h4>数据集概览</h4>
        <p>{{ currentDataset.description }}</p>
        <ul>
          <li v-for="metric in currentDataset.metrics" :key="metric">
            {{ metric }}
          </li>
        </ul>
        <el-divider />
        <h4>分析路径</h4>
        <el-timeline>
          <el-timeline-item
            v-for="(step, index) in analysisSteps"
            :key="index"
            :type="step.type"
            :timestamp="step.time"
          >
            {{ step.message }}
          </el-timeline-item>
        </el-timeline>
      </div>
    </div>
  </PageSection>
</template>

<script setup>
import { computed, ref } from 'vue';
import PageSection from '@/components/layout/PageSection.vue';

const analystDatasets = [
  {
    value: 'retail',
    label: '华北零售 2024 Q3',
    description: '涵盖 8 大渠道、12 个省份的 GMV、客单价与 ROI 数据。',
    metrics: ['GMV', '客单价', 'ROI', '复购率']
  },
  {
    value: 'saas',
    label: 'SaaS 商机漏斗',
    description: '记录线索-商机-签约各阶段转化率与营收。',
    metrics: ['线索数', '转化率', 'ARR', '流失率']
  }
];

const selectedDataset = ref('retail');
const analystPrompt = ref('请找出 GMV 下降的区域并给出增长建议。');
const analysisReport = ref('');
const analysisSteps = ref([]);

const currentDataset = computed(
  () => analystDatasets.find((dataset) => dataset.value === selectedDataset.value) || analystDatasets[0]
);

const generateAnalysisReport = () => {
  const dataset = currentDataset.value;
  analysisReport.value = [
    `# ${dataset.label} 分析摘要`,
    `- 数据指标：${dataset.metrics.join(' / ')}`,
    `- 需求：${analystPrompt.value}`,
    '## 关键洞察',
    '1. 华北 GMV 同比 -12%，主要受直播渠道衰退影响；',
    '2. 抖音渠道 ROI 下降 0.8，建议增加品类曝光；',
    '3. 建议新增二次触达流程，提升复购率 5%。',
    '## Next Step',
    '- 将优化后的 Prompt 推送至工作台复用；'
  ].join('\n');
  analysisSteps.value.push({
    time: new Date().toLocaleTimeString(),
    message: `完成 ${dataset.label} 报告生成`,
    type: 'success'
  });
};
</script>

<style scoped>
.analyst-lab {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 24px;
}

.analyst-config,
.analyst-meta {
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 20px;
  padding: 20px;
  background: #fff;
}

.report-card pre {
  margin: 0;
  white-space: pre-wrap;
  line-height: 1.6;
}
</style>

