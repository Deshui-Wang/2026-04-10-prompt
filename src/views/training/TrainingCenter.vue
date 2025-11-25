<template>
  <div class="training-center-page">
    <TrainingModesHeader v-model="activeMode" :modes="trainingModes" />
    <div class="training-mode-body">
      <component :is="currentModeComponent" />
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { EditPen, Promotion, DataAnalysis, PictureRounded } from '@element-plus/icons-vue';
import TrainingModesHeader from './components/TrainingModesHeader.vue';
import CodeSandboxPanel from './components/CodeSandboxPanel.vue';
import MarketingABTestPanel from './components/MarketingABTestPanel.vue';
import AnalystSimulatorPanel from './components/AnalystSimulatorPanel.vue';
import DesignPreviewPanel from './components/DesignPreviewPanel.vue';

const activeMode = ref('code-sandbox');

const trainingModes = [
  {
    label: '代码生成沙盒',
    value: 'code-sandbox',
    icon: EditPen,
    description: '读取真实订单数据，生成并运行 Python 代码',
    badgeType: 'success'
  },
  {
    label: '营销文案 A/B 测试台',
    value: 'marketing-ab',
    icon: Promotion,
    description: 'TASTE Prompt 对比，预测点击率差异',
    badgeType: 'warning'
  },
  {
    label: '数据分析师模拟器',
    value: 'analyst',
    icon: DataAnalysis,
    description: '选定数据集，一键生成 Markdown 报告',
    badgeType: 'info'
  },
  {
    label: '创意设计预览室',
    value: 'design',
    icon: PictureRounded,
    description: '连接图像模型，实时预览迭代效果'
  }
];

const modeComponents = {
  'code-sandbox': CodeSandboxPanel,
  'marketing-ab': MarketingABTestPanel,
  analyst: AnalystSimulatorPanel,
  design: DesignPreviewPanel
};

const currentModeComponent = computed(() => modeComponents[activeMode.value] || CodeSandboxPanel);
</script>

<style scoped>
.training-center-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;
}

.training-mode-body {
  padding-bottom: 32px;
}
</style>

