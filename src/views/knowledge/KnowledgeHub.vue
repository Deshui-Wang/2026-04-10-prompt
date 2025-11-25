<template>
  <div class="learning-center">
    <section class="hero">
      <div>
        <p class="hero-eyebrow">AI技术下 · 提示词工程 · 理论到实战的第一站</p>
        <h1>交互式学习中心</h1>
        <p class="hero-subtitle">
          通过概念图谱、黄金法则实训、结构化框架及 5W1H 助手，夯实提示词工程核心理论。
        </p>
        <div class="hero-tags">
          <el-tag type="success" effect="dark">Prompt 基础</el-tag>
          <el-tag type="info" effect="dark">教学镜像</el-tag>
          <el-tag type="warning" effect="dark">实时反馈</el-tag>
        </div>
      </div>
      <div class="hero-insight-card">
        <p class="insight-title">今日练习里程碑</p>
        <div class="insight-metric">
          <span class="metric-value">{{ practiceHistory.totalAttempts }}</span>
          <span class="metric-label">完成训练</span>
        </div>
        <div class="insight-items">
          <div>
            <p>黄金法则纠错</p>
            <strong>{{ practiceHistory.ruleFixes }} 次</strong>
          </div>
          <div>
            <p>结构化 Prompt</p>
            <strong>{{ practiceHistory.builderUsed }} 份</strong>
          </div>
        </div>
        <el-progress :percentage="learningProgress" :stroke-width="10" />
      </div>
    </section>

    <section class="module-switcher">
      <div class="switcher-cards">
        <div
          v-for="tab in moduleTabs"
          :key="tab.value"
          :class="['switcher-card', { active: tab.value === activeTab }]"
          @click="activeTab = tab.value"
        >
          <div class="card-icon">{{ tab.icon }}</div>
          <div>
            <p class="card-title">{{ tab.title }}</p>
            <p class="card-desc">{{ tab.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="module-content">
      <component
        :is="activeComponent"
        @increment-rule-fixes="practiceHistory.ruleFixes += 1"
        @increment-builder-used="practiceHistory.builderUsed += 1"
      />
    </section>

    <section class="journey-section">
      <h2>平台用户旅程 · From Theory to Practice</h2>
      <div class="journey-grid">
        <div v-for="stage in userJourney" :key="stage.id" class="journey-card">
          <div class="journey-header">
            <span class="journey-icon">{{ stage.icon }}</span>
            <div>
              <h4>{{ stage.title }}</h4>
              <small>{{ stage.chapter }}</small>
            </div>
          </div>
          <p>{{ stage.description }}</p>
          <ul>
            <li v-for="item in stage.highlights" :key="item">{{ item }}</li>
          </ul>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import ConceptVisualization from './components/ConceptVisualization.vue';
import RulePractice from './components/RulePractice.vue';
import FrameworkBuilder from './components/FrameworkBuilder.vue';
import Assistant5W1H from './components/Assistant5W1H.vue';

const learningProgress = 72;

const practiceHistory = reactive({
  totalAttempts: 18,
  ruleFixes: 7,
  builderUsed: 5
});

const moduleTabs = [
  {
    value: 'concept',
    title: '概念可视化图谱',
    desc: '语义节点串联 Prompt 组件',
    icon: '🧠',
    component: ConceptVisualization
  },
  {
    value: 'rules',
    title: '黄金法则“找茬”练习',
    desc: '即时评分纠错黄金三原则',
    icon: '🩺',
    component: RulePractice
  },
  {
    value: 'framework',
    title: '结构化框架构建器',
    desc: 'TASTE / ALIGN 表单驱动生成',
    icon: '🏗️',
    component: FrameworkBuilder
  },
  {
    value: 'assistant',
    title: '5W1H 需求分析助手',
    desc: '拆解任务并生成结构化指令',
    icon: '🧭',
    component: Assistant5W1H
  }
];

const activeTab = ref(moduleTabs[0].value);
const activeComponent = computed(
  () => moduleTabs.find((tab) => tab.value === activeTab.value)?.component ?? moduleTabs[0].component
);

const userJourney = [
  {
    id: 'stage1',
    icon: '🎓',
    title: '入门 · 理论吸收',
    chapter: '学习中心',
    description: '通过概念图谱与黄金法则练习建立 Prompt 语言共识。',
    highlights: ['理解 Prompt-Context 关系', '掌握 3 大设计原则', '完成 5W1H 拆解']
  },
  {
    id: 'stage2',
    icon: '⚙️',
    title: '进阶 · 结构搭建',
    chapter: 'TASTE / ALIGN',
    description: '用框架构建器在 IDE 中编写第一份结构化 Prompt。',
    highlights: ['框架模板化', '实时预览', '语气/格式一键引用']
  },
  {
    id: 'stage3',
    icon: '🧪',
    title: '实战 · 工程演练',
    chapter: '代码沙盒 / 营销 A/B',
    description: '进入工作台与场景化沙盒，完成真实业务任务。',
    highlights: ['订单处理', '营销标题 A/B 对比', '多模态画布']
  },
  {
    id: 'stage4',
    icon: '🩺',
    title: '调优 · 诊断反馈',
    chapter: 'Prompt Doctor',
    description: '用体检医生与模型竞技场对比不同模型表现，形成改进闭环。',
    highlights: ['模糊词检测', 'Token 预警', '多模型差异对比']
  },
  {
    id: 'stage5',
    icon: '🚀',
    title: '应用 · 模板复用',
    chapter: '模板市场 / API 实验室',
    description: '下载模板、使用 Auto-Prompt、一键推送到 LangChain 流程。',
    highlights: ['模板 Fork', '自动化优化', '变量化注入']
  }
];
</script>

<style scoped>
:global(body) {
  font-family: 'SF Pro Display', 'PingFang SC', 'Helvetica Neue', sans-serif;
}

.learning-center {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.hero {
  display: flex;
  gap: 32px;
  padding: 32px;
  background: linear-gradient(135deg, #4c6ef5 0%, #7950f2 100%);
  border-radius: 24px;
  color: #fff;
  justify-content: space-between;
}

.hero-eyebrow {
  text-transform: uppercase;
  letter-spacing: 0.2em;
  font-size: 12px;
  opacity: 0.8;
  margin-bottom: 8px;
}

.hero h1 {
  margin: 0;
  font-size: 36px;
}

.hero-subtitle {
  margin: 12px 0 24px;
  font-size: 16px;
  line-height: 1.6;
  opacity: 0.9;
}

.hero-tags {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.hero-insight-card {
  min-width: 280px;
  padding: 24px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(12px);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.insight-title {
  margin: 0;
  font-weight: 600;
}

.insight-metric {
  display: flex;
  align-items: baseline;
  gap: 12px;
}

.metric-value {
  font-size: 40px;
  font-weight: 700;
}

.insight-items {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  opacity: 0.9;
}

.module-switcher {
  margin-top: 8px;
}

.switcher-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}

.switcher-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 20px;
  border-radius: 20px;
  border: 1px solid #e2e8f0;
  background: #fff;
  box-shadow: 0 12px 20px rgba(15, 23, 42, 0.06);
  cursor: pointer;
  transition: border-color 0.2s, box-shadow 0.2s, transform 0.2s;
}

.switcher-card:hover {
  border-color: #bfdbfe;
  box-shadow: 0 18px 28px rgba(59, 130, 246, 0.18);
  transform: translateY(-2px);
}

.switcher-card.active {
  border-color: #6366f1;
  background: #eef2ff;
  box-shadow: 0 20px 34px rgba(37, 99, 235, 0.22);
}

.card-icon {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
}

.switcher-card.active .card-icon {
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

.module-content {
  margin-top: -4px;
}

.journey-section {
  padding: 32px;
  border-radius: 24px;
  background: #fff;
  border: 1px solid var(--border-light);
}

.journey-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.journey-card {
  padding: 20px;
  border-radius: 20px;
  border: 1px solid rgba(148, 163, 184, 0.3);
  background: #f9fafb;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.journey-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.journey-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.journey-card ul {
  margin: 0;
  padding-left: 18px;
  color: #475569;
  font-size: 14px;
}

@media (max-width: 1024px) {
  .hero {
    flex-direction: column;
  }
}
</style>

