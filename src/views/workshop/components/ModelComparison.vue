<template>
  <el-card class="model-comparison">
    <template #header>
      <div class="comparison-header">
        <span>多模型对比输出</span>
        <el-space>
          <el-radio-group v-model="viewMode" size="small">
            <el-radio-button value="tabs">标签页</el-radio-button>
            <el-radio-button value="split">并排对比</el-radio-button>
          </el-radio-group>
          <el-dropdown trigger="click">
            <el-button size="small">
              导出 <el-icon><ArrowDown /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="exportAll">导出全部</el-dropdown-item>
                <el-dropdown-item @click="exportBest">仅导出最佳</el-dropdown-item>
                <el-dropdown-item divided @click="exportComparison">导出对比报告</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </el-space>
      </div>
    </template>

    <el-empty v-if="selectedModels.length === 0" description="请选择至少一个模型" />

    <!-- 标签页模式 -->
    <el-tabs v-else-if="viewMode === 'tabs'" type="border-card">
      <el-tab-pane
        v-for="modelId in selectedModels"
        :key="modelId"
        :label="getModelLabel(modelId)"
      >
        <ModelOutput
          :model-id="modelId"
          :result="results[modelId]"
          @copy="handleCopy"
          @save="handleSave"
          @rate="handleRate"
          @send-to-evaluation="handleSendToEvaluation"
        />
      </el-tab-pane>
    </el-tabs>

    <!-- 并排对比模式 -->
    <div v-else class="split-view">
      <el-row :gutter="16">
        <el-col
          v-for="modelId in selectedModels"
          :key="modelId"
          :span="24 / Math.min(selectedModels.length, 3)"
        >
          <el-card shadow="hover" class="model-card">
            <template #header>
              <div class="model-card-header">
                <span>{{ getModelName(modelId) }}</span>
                <el-rate
                  v-model="ratings[modelId]"
                  @change="handleRate(modelId, $event)"
                />
              </div>
            </template>
            <ModelOutput
              :model-id="modelId"
              :result="results[modelId]"
              compact
              @copy="handleCopy"
              @save="handleSave"
              @send-to-evaluation="handleSendToEvaluation"
            />
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 对比分析 -->
    <div v-if="hasResults" class="comparison-analysis">
      <el-divider content-position="left">性能对比分析</el-divider>
      <el-table :data="comparisonData" border>
        <el-table-column prop="model" label="模型" width="200" />
        <el-table-column prop="responseTime" label="响应时间" width="120">
          <template #default="{ row }">
            {{ row.responseTime }}s
          </template>
        </el-table-column>
        <el-table-column prop="tokens" label="Tokens" width="100" />
        <el-table-column prop="length" label="输出长度" width="120">
          <template #default="{ row }">
            {{ row.length }} 字符
          </template>
        </el-table-column>
        <el-table-column prop="rating" label="评分" width="150">
          <template #default="{ row }">
            <el-rate v-model="row.rating" disabled />
          </template>
        </el-table-column>
        <el-table-column label="推荐度" width="120">
          <template #default="{ row }">
            <el-progress
              :percentage="row.score"
              :color="getScoreColor(row.score)"
              :show-text="false"
            />
            <el-text size="small">{{ row.score }}</el-text>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </el-card>
</template>

<script setup>
import { ref, computed } from 'vue';
import { ArrowDown } from '@element-plus/icons-vue';
import { useModelStore } from '@/stores/model';
import { ElMessage } from 'element-plus';
import ModelOutput from './ModelOutput.vue';

const props = defineProps({
  selectedModels: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(['send-to-evaluation']);

const modelStore = useModelStore();

const viewMode = ref('tabs');
const ratings = ref({});

const results = computed(() => modelStore.results);

const hasResults = computed(() => {
  return props.selectedModels.some(modelId => results.value[modelId]);
});

const comparisonData = computed(() => {
  return props.selectedModels
    .filter(modelId => results.value[modelId])
    .map(modelId => {
      const result = results.value[modelId];
      const rating = ratings.value[modelId] || 0;
      
      // 计算综合得分
      const speedScore = Math.max(0, 100 - result.meta.responseTime * 20);
      const ratingScore = rating * 20;
      const lengthScore = Math.min(100, (result.output.length / 500) * 100);
      const score = Math.round((speedScore + ratingScore + lengthScore) / 3);

      return {
        model: getModelName(modelId),
        responseTime: result.meta.responseTime.toFixed(2),
        tokens: result.meta.tokens,
        length: result.output.length,
        rating,
        score
      };
    });
});

const getModelName = (modelId) => {
  const model = modelStore.availableModels.find(m => m.id === modelId);
  return model?.name || modelId;
};

const getModelLabel = (modelId) => {
  const name = getModelName(modelId);
  const rating = ratings.value[modelId];
  return rating ? `${name} (${rating}⭐)` : name;
};

const getScoreColor = (score) => {
  if (score >= 80) return '#67C23A';
  if (score >= 60) return '#E6A23C';
  return '#F56C6C';
};

const handleCopy = (modelId) => {
  const result = results.value[modelId];
  if (result) {
    navigator.clipboard.writeText(result.output);
    ElMessage.success('已复制到剪贴板');
  }
};

const handleSave = (modelId) => {
  ElMessage.success('已保存到笔记');
  // TODO: Implement save functionality
};

const handleRate = (modelId, rating) => {
  ratings.value[modelId] = rating;
  ElMessage.success(`已给 ${getModelName(modelId)} 打分: ${rating}星`);
};

const handleSendToEvaluation = (modelId) => {
  emit('send-to-evaluation', modelId);
};

const exportAll = () => {
  const content = props.selectedModels
    .filter(modelId => results.value[modelId])
    .map(modelId => {
      const result = results.value[modelId];
      return `【${getModelName(modelId)}】\n${result.output}\n\n`;
    })
    .join('---\n\n');

  downloadText(content, '模型输出-全部.txt');
};

const exportBest = () => {
  // 找评分最高的
  const best = props.selectedModels
    .filter(modelId => results.value[modelId])
    .sort((a, b) => (ratings.value[b] || 0) - (ratings.value[a] || 0))[0];

  if (!best) {
    ElMessage.warning('请先给模型打分');
    return;
  }
  
  const result = results.value[best];
  const content = `【最佳输出 - ${getModelName(best)}】\n\n${result.output}`;
  downloadText(content, '模型输出-最佳.txt');
};

const exportComparison = () => {
  let content = '# 多模型对比报告\n\n';
  content += '## 性能对比\n\n';
  
  comparisonData.value.forEach(item => {
    content += `### ${item.model}\n`;
    content += `- 响应时间: ${item.responseTime}s\n`;
    content += `- Tokens: ${item.tokens}\n`;
    content += `- 输出长度: ${item.length} 字符\n`;
    content += `- 评分: ${item.rating}星\n`;
    content += `- 推荐度: ${item.score}\n\n`;
  });

  content += '## 完整输出\n\n';
  props.selectedModels
    .filter(modelId => results.value[modelId])
    .forEach(modelId => {
      const result = results.value[modelId];
      content += `### ${getModelName(modelId)}\n\n`;
      content += `${result.output}\n\n---\n\n`;
    });

  downloadText(content, '模型对比报告.md');
};

const downloadText = (content, filename) => {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  ElMessage.success(`已导出: ${filename}`);
};
</script>

<style scoped>
.comparison-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.split-view {
  min-height: 400px;
}

.model-card {
  height: 100%;
}

.model-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.comparison-analysis {
  margin-top: 24px;
}
</style>
