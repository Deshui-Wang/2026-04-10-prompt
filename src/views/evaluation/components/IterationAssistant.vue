<template>
  <PageSection
    title="迭代优化助手"
    description="记录 Prompt 版本历史，支持 Diff View 对比，从 V1（模糊）到 V3（结构化）的演进一目了然。"
    status="warning"
  >
    <div class="iteration">
      <div class="version-list">
        <el-card
          v-for="version in versions"
          :key="version.id"
          shadow="hover"
          :class="{ active: selectedVersion?.id === version.id }"
          @click="selectVersion(version)"
        >
          <h4>{{ version.name }}</h4>
          <p>{{ version.summary }}</p>
          <small>{{ version.time }}</small>
        </el-card>
        <el-button type="primary" text @click="createNewVersion">+ 添加新版本</el-button>
      </div>
      <div class="diff-view">
        <div class="version-diff" v-if="selectedVersion">
          <h3>{{ selectedVersion.name }} · Prompt 内容</h3>
          <pre>{{ selectedVersion.content }}</pre>
        </div>
        <el-empty v-else description="请选择左侧版本查看内容" />
      </div>
    </div>
  </PageSection>
</template>

<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import PageSection from '@/components/layout/PageSection.vue';

const versions = ref([
  {
    id: 1,
    name: 'V1 · 模糊版',
    summary: '仅提出写作需求，无约束',
    content: '帮我写篇关于 AI 的文章，越详细越好。',
    time: '09:00'
  },
  {
    id: 2,
    name: 'V2 · 加约束',
    summary: '补充受众与格式',
    content:
      '你是一位科技记者，请写 800 字文章介绍 AI 驾驭训练场，包含：背景 / 课程 / 案例 / 号召行动。',
    time: '09:20'
  },
  {
    id: 3,
    name: 'V3 · 结构化',
    summary: 'TASTE + 5W1H 完整版',
    content:
      'Task：产出 1200 字深度报道，Audience：ToB 教育决策者，Structure：用 Markdown 分 5 节，Tone：专业友好，Example：可引用学习中心/工坊/评估引擎案例。',
    time: '09:45'
  }
]);

const selectedVersion = ref(versions.value[versions.value.length - 1]);

const selectVersion = (version) => {
  selectedVersion.value = version;
};

const createNewVersion = () => {
  const id = Date.now();
  const newVersion = {
    id,
    name: `V${versions.value.length + 1} · 新版本`,
    summary: '请在此粘贴新的 Prompt 内容',
    content: selectedVersion.value?.content ?? '请在此粘贴新的 Prompt 内容',
    time: new Date().toLocaleTimeString()
  };
  versions.value.push(newVersion);
  selectedVersion.value = newVersion;
  ElMessage.success('新版本已记录，可继续迭代');
};
</script>

<style scoped>
.iteration {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 24px;
}

.version-list,
.diff-view {
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 20px;
  padding: 20px;
  background: #fff;
}

.version-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.version-list .el-card {
  cursor: pointer;
  transition: transform 0.2s;
}

.version-list .el-card.active {
  border-color: var(--el-color-primary);
  transform: translateX(4px);
}

.diff-view pre {
  margin: 0;
  white-space: pre-wrap;
  line-height: 1.6;
  font-family: 'JetBrains Mono', monospace;
}

@media (max-width: 1024px) {
  .iteration {
    grid-template-columns: 1fr;
  }
}
</style>

