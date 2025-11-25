<template>
  <PageSection
    title="营销文案 A/B 测试台"
    description="输入普通 Prompt 与 TASTE 结构 Prompt，系统并行生成文案并预测点击率，直观对比改写收益。"
    status="warning"
  >
    <div class="ab-test">
      <div class="variant-panel" v-for="variant in abVariants" :key="variant.label">
        <div class="variant-header">
          <h4>{{ variant.label }} Prompt</h4>
          <el-tag :type="variant.label === 'A' ? 'info' : 'success'">
            {{ variant.mode }}
          </el-tag>
        </div>
        <el-input
          v-model="variant.prompt"
          type="textarea"
          :rows="4"
          placeholder="输入提示词..."
        />
        <el-button text size="small" @click="applyTasteTemplate(variant)" v-if="variant.label === 'B'">
          套用 TASTE 模板
        </el-button>
        <div class="variant-output" v-if="variant.copy">
          <p>{{ variant.copy }}</p>
          <el-tag type="warning">预测 CTR {{ variant.ctr }}%</el-tag>
        </div>
      </div>
      <div class="ab-actions">
        <el-button type="primary" @click="runABSimulation">生成并测试</el-button>
        <el-alert
          v-if="abInsights.length"
          title="模型诊断"
          type="info"
          :closable="false"
          show-icon
        >
          <ul>
            <li v-for="tip in abInsights" :key="tip">{{ tip }}</li>
          </ul>
        </el-alert>
      </div>
    </div>
  </PageSection>
</template>

<script setup>
import { ref } from 'vue';
import PageSection from '@/components/layout/PageSection.vue';

const abVariants = ref([
  { label: 'A', mode: '普通 Prompt', prompt: '帮我写 3 个小红书标题，主题是 AI 助手。', copy: '', ctr: null },
  { label: 'B', mode: 'TASTE Prompt', prompt: '', copy: '', ctr: null }
]);
const abInsights = ref([]);

const applyTasteTemplate = (variant) => {
  variant.prompt = [
    'Task：产出 5 个小红书标题，聚焦 AI 学习权益。',
    'Audience：25-35 岁职场女性。',
    'Structure：每条 ≤18 字，包含数字/Emoji，带强行动词。',
    'Tone：专业 + 轻松。',
    'Example：30 天学会 Prompt｜限量赠课券'
  ].join('\n');
};

const randomCtr = () => (Math.random() * 2 + 6).toFixed(2);
const generateCopy = (prompt) => `【${prompt.slice(0, 6)}】AI 进阶 7 天营 | 立即锁定福利`;

const runABSimulation = () => {
  abVariants.value = abVariants.value.map((variant) => ({
    ...variant,
    copy: generateCopy(variant.prompt || '默认文案'),
    ctr: randomCtr()
  }));
  const [variantA, variantB] = abVariants.value;
  abInsights.value = [
    `结构化 Prompt 让 CTR 提升 ${(variantB.ctr - variantA.ctr).toFixed(2)}%`,
    'B 版本包含明确受众与语气指令，模型输出更聚焦目标客群'
  ];
};
</script>

<style scoped>
.ab-test {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.variant-panel {
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 16px;
  padding: 16px;
  background: #fff;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.variant-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.variant-output {
  padding: 12px;
  border-radius: 12px;
  background: #f5f9ff;
  min-height: 80px;
}

.ab-actions {
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>

