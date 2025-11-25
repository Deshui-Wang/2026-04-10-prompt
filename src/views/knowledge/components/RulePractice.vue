<template>
  <PageSection
    title="黄金法则“找茬”练习"
    description="根据“明确性、约束性、引导性”三大原则找出糟糕提示词的漏洞，并提交修正版获取即时评分。"
    spacing="md"
  >
    <el-row :gutter="20">
      <el-col :md="10" :sm="24">
        <el-card class="challenge-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <h3>选择待修复示例</h3>
              <el-tag type="danger" effect="dark">待整改</el-tag>
            </div>
          </template>
          <el-radio-group v-model="selectedChallengeId" class="challenge-list" size="large">
            <el-radio-button
              v-for="challenge in ruleChallenges"
              :key="challenge.id"
              :label="challenge.id"
            >
              <div class="challenge-item">
                <span>{{ challenge.title }}</span>
                <small>{{ challenge.issue }}</small>
              </div>
            </el-radio-button>
          </el-radio-group>
          <div class="flawed-prompt">
            <p class="label">错误示例</p>
            <p>{{ selectedChallenge.flawedPrompt }}</p>
            <ul>
              <li v-for="hint in selectedChallenge.hints" :key="hint">{{ hint }}</li>
            </ul>
          </div>
        </el-card>
      </el-col>
      <el-col :md="14" :sm="24">
        <el-card class="editor-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <h3>你的修订方案</h3>
              <el-button text size="small" :icon="Refresh" @click="resetRevision">重置</el-button>
            </div>
          </template>
          <el-form label-position="top">
            <el-form-item label="请按照三大原则重新撰写 Prompt">
              <el-input
                v-model="revisedPrompt"
                type="textarea"
                :rows="8"
                placeholder="结合角色、约束、输出格式等要素，给出更高质量的提示词……"
              />
            </el-form-item>
            <el-space wrap>
              <el-tag v-for="rule in selectedChallenge.checklist" :key="rule" type="info" effect="plain">
                {{ rule }}
              </el-tag>
            </el-space>
            <div class="editor-actions">
              <el-button type="primary" @click="evaluateRevision">提交评分</el-button>
              <el-text type="info">系统将自动检测清晰度 / 约束条目 / 输出规范度</el-text>
            </div>
          </el-form>

          <transition name="fade">
            <div v-if="evaluationResult" class="evaluation-result">
              <el-result
                :icon="evaluationResult.passed ? 'success' : 'warning'"
                :title="evaluationResult.passed ? '通过校验' : '建议继续优化'"
                :sub-title="`本次得分 ${evaluationResult.score} / 100`"
              />
              <el-alert
                v-for="insight in evaluationResult.insights"
                :key="insight"
                :title="insight"
                type="warning"
                :closable="false"
                class="insight-alert"
              />
            </div>
          </transition>
        </el-card>
      </el-col>
    </el-row>
  </PageSection>
</template>

<script setup>
import { computed, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { Refresh } from '@element-plus/icons-vue';
import PageSection from '@/components/layout/PageSection.vue';

const emit = defineEmits(['incrementRuleFixes']);

const ruleChallenges = [
  {
    id: 'clarity',
    title: '明确性',
    issue: '缺少任务背景',
    flawedPrompt: '帮我写点东西介绍我们的产品。',
    hints: ['没有说明产品特点', '没有限定受众、语气、输出格式'],
    checklist: ['补充目标和场景', '明确输出格式', '指明受众与重点']
  },
  {
    id: 'constraints',
    title: '约束性',
    issue: '缺少细化标准',
    flawedPrompt: '给我一个促销方案，越详细越好。',
    hints: ['缺失预算、渠道、目标 KPI', '没有截止时间或风险边界'],
    checklist: ['给出数据指标', '限定渠道与时长', '补充 Do & Don’t']
  },
  {
    id: 'guidance',
    title: '引导性',
    issue: '没有思考路径',
    flawedPrompt: '解释下列代码错误在哪。',
    hints: ['缺少代码片段', '未说明调试步骤或输出形式'],
    checklist: ['提供上下文', '要求分步骤分析', '声明输出模板']
  }
];

const selectedChallengeId = ref(ruleChallenges[0].id);
const revisedPrompt = ref('');
const evaluationResult = ref(null);

const selectedChallenge = computed(
  () => ruleChallenges.find((challenge) => challenge.id === selectedChallengeId.value) ?? ruleChallenges[0]
);

const evaluationInsights = {
  length: '内容仍然偏短，建议补充更多背景和任务拆解。',
  format: '建议声明期望的输出格式，方便模型结构化表达。',
  role: '可加入“扮演 XX 专家”帮助模型建立身份认知。',
  constraints: '加入限制条件（如禁止虚构、引用来源）可提升可控度。',
  metrics: '追加指标或衡量方式，便于 AI 聚焦关键目标。'
};

const evaluateRevision = () => {
  if (!revisedPrompt.value.trim()) {
    ElMessage.warning('请先填写你的修订 Prompt');
    return;
  }

  const text = revisedPrompt.value.trim();
  const checks = {
    length: text.length >= 60,
    format: /(表格|列表|JSON|Markdown)/i.test(text),
    role: /(扮演|作为|你是)/i.test(text),
    constraints: /(不得|必须|限制|请仅)/i.test(text),
    metrics: /(KPI|指标|字数|时间|预算)/i.test(text)
  };

  const score = Math.round(
    (Object.values(checks).filter(Boolean).length / Object.values(checks).length) * 100
  );

  evaluationResult.value = {
    score,
    passed: score >= 80,
    insights: Object.entries(checks)
      .filter(([, passed]) => !passed)
      .map(([key]) => evaluationInsights[key])
  };

  emit('incrementRuleFixes');
};

const resetRevision = () => {
  revisedPrompt.value = '';
  evaluationResult.value = null;
};
</script>

<style scoped>
.challenge-card,
.editor-card {
  height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.challenge-list {
  display: flex;
  flex-direction: row;
  gap: 8px;
  width: 100%;
}

.challenge-item {
  display: flex;
  flex-direction: column;
  line-height: 1.3;
}

.flawed-prompt {
  margin-top: 16px;
  padding: 16px;
  background: #f8fafc;
  border-radius: 12px;
  border: 1px dashed #cbd5f5;
}

.flawed-prompt .label {
  margin: 0 0 8px;
  font-weight: 600;
  color: #475569;
}

.editor-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 16px;
}

.evaluation-result {
  margin-top: 20px;
}

.insight-alert {
  margin-top: 12px;
}
</style>

