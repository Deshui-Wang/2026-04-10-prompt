<template>
  <div class="evaluation-workbench">
    <section class="hero">
      <div class="hero-headline">
        <div class="hero-icon">🎮</div>
        <div>
          <p class="hero-title">提示词评估引擎</p>
          <p class="hero-subtitle">针对复杂任务的 Prompt 演练、诊断与多场景沙盒，Doctor / Arena / Iteration 全流程串联，覆盖体检、对比与复盘，快速定位提示词缺陷并持续迭代。</p>
        </div>
      </div>
      <div class="hero-cards">
        <div
          v-for="card in heroCards"
          :key="card.value"
          :class="['hero-card', { active: card.value === activeTab }]"
          @click="activeTab = card.value"
        >
          <div class="card-icon">{{ card.icon }}</div>
          <div class="card-body">
            <p class="card-title">{{ card.title }}</p>
            <p class="card-desc">{{ card.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <div class="content-panel">
      <component :is="activeComponent" />
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import PromptDoctor from './components/PromptDoctor.vue';
import ModelArena from './components/ModelArena.vue';
import IterationAssistant from './components/IterationAssistant.vue';

const tabItems = [
  { label: '提示词体检医生', value: 'doctor', component: PromptDoctor },
  { label: '多模型对比竞技场', value: 'arena', component: ModelArena },
  { label: '迭代优化助手', value: 'iteration', component: IterationAssistant }
];

const activeTab = ref(tabItems[0].value);
const activeComponent = computed(() => {
  const match = tabItems.find((item) => item.value === activeTab.value);
  return match?.component ?? tabItems[0].component;
});

const heroCards = [
  {
    title: '提示词体检医生',
    desc: '多轮检测、指标追踪，及时诊断 Prompt 隐患',
    icon: '🩺',
    value: 'doctor'
  },
  {
    title: '多模型对比竞技场',
    desc: '同题竞技、得分可视化，快速挑选最优模型组合',
    icon: '⚔️',
    value: 'arena'
  },
  {
    title: '迭代优化助手',
    desc: '调用反馈、生成修订建议，闭环提升提示词表现',
    icon: '♻️',
    value: 'iteration'
  }
];
</script>

<style scoped>
.evaluation-workbench {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.hero {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 0 0 12px;
}

.hero-headline {
  display: flex;
  align-items: center;
  gap: 12px;
}

.hero-icon {
  width: 48px;
  height: 48px;
  border-radius: 16px;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  box-shadow: 0 10px 25px rgba(15, 23, 42, 0.08);
}

.hero-title {
  margin: 0;
  font-size: 28px;
  font-weight: 600;
  color: #0f172a;
}

.hero-subtitle {
  margin: 4px 0 0;
  color: #475569;
}

.hero-description {
  margin: 0;
  font-size: 15px;
  color: #334155;
}

.hero-cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  overflow-x: auto;
}

.hero-card {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 240px;
  padding: 12px 14px;
  border-radius: 20px;
  border: 1px solid #e2e8f0;
  background: linear-gradient(180deg, #ffffff 0%, #f8fbff 100%);
  box-shadow: 0 12px 24px rgba(15, 23, 42, 0.04);
  transition: border-color 0.2s, box-shadow 0.2s, transform 0.2s;
  cursor: pointer;
  user-select: none;
}

.hero-card.active {
  border-color: #60a5fa;
  background: #eef5ff;
}

.card-icon {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.hero-card.active .card-icon {
  background: #dbeafe;
  color: #1d4ed8;
}

.card-title {
  margin: 0;
  font-weight: 600;
  color: #0f172a;
}

.card-desc {
  margin: 4px 0 0;
  font-size: 13px;
  color: #475569;
}

.content-panel {
  border-radius: 24px;
  border: 1px solid var(--el-border-color-lighter);
  background: #fff;
  box-shadow: 0 15px 35px rgba(15, 23, 42, 0.08);
  padding: 8px 12px 16px;
}

@media (max-width: 768px) {
  .hero {
    padding: 24px;
  }

  .hero-copy h1 {
    font-size: 32px;
  }
}
</style>
