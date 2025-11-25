<template>
  <PageSection
    title="多模型对比竞技场 (Model Arena)"
    description="同一 Prompt 一键发送至智谱 / 豆包 / 通义千问，查看输出差异与评分评价，掌握各模型脾气。"
    status="info"
  >
    <div class="arena">
      <div class="arena-config">
        <el-form label-position="top">
          <el-form-item label="测试 Prompt">
            <el-input
              v-model="arenaPrompt"
              type="textarea"
              :rows="4"
              placeholder="例如：你是数据分析师，请用表格输出 GMV 趋势..."
            />
          </el-form-item>
          <el-form-item label="选择模型">
            <el-checkbox-group v-model="selectedArenaModels">
              <el-checkbox
                v-for="model in arenaModels"
                :key="model.id"
                :label="model.id"
              >
                {{ model.name }}
              </el-checkbox>
            </el-checkbox-group>
          </el-form-item>
          <el-button type="primary" @click="runArena">运行竞技场</el-button>
        </el-form>
      </div>
      <div class="arena-results">
        <el-empty v-if="arenaResults.length === 0" description="运行后查看对比结果" />
        <el-card
          v-for="result in arenaResults"
          :key="result.modelId"
          shadow="never"
          class="arena-card"
        >
          <template #header>
            <div class="arena-header">
              <div>
                <h4>{{ result.modelName }}</h4>
                <small>{{ result.traits }}</small>
              </div>
              <el-tag :type="result.score > 8 ? 'success' : 'warning'">
                得分 {{ result.score }}
              </el-tag>
            </div>
          </template>
          <p class="arena-output">{{ result.output }}</p>
          <el-progress :percentage="result.compliance" :stroke-width="6" />
        </el-card>
      </div>
    </div>
  </PageSection>
</template>

<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import PageSection from '@/components/layout/PageSection.vue';

const arenaModels = [
  { id: 'glm', name: '智谱 GLM-4', traits: '长文本 / 中文推理' },
  { id: 'doubao', name: '豆包 Pro', traits: '亲和力 / 对话感强' },
  { id: 'qwen', name: '通义千问 Max', traits: '长上下文 / 逻辑' }
];

const arenaPrompt = ref('请回答高峰期客服排班方案，输出表格 + 建议。');
const selectedArenaModels = ref(arenaModels.map((item) => item.id));
const arenaResults = ref([]);

const runArena = () => {
  if (!arenaPrompt.value.trim()) {
    ElMessage.warning('请输入测试 Prompt');
    return;
  }

  arenaResults.value = selectedArenaModels.value.map((id) => {
    const model = arenaModels.find((item) => item.id === id);
    const score = (Math.random() * 2 + 7).toFixed(1);
    return {
      modelId: id,
      modelName: model?.name ?? id,
      traits: model?.traits ?? '',
      output: `【${model?.name}】已根据 ${arenaPrompt.value.slice(0, 10)}... 输出示例，包含表格与建议。`,
      score,
      compliance: Math.min(100, Number(score) * 10)
    };
  });
};
</script>

<style scoped>
.arena {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 24px;
}

.arena-config,
.arena-results {
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 20px;
  padding: 20px;
  background: #fff;
}

.arena-results {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.arena-card {
  height: 100%;
}

.arena-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.arena-output {
  min-height: 120px;
  line-height: 1.6;
}
</style>

