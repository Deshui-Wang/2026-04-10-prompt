<template>
  <el-card class="params-panel">
    <template #header>
      <div class="panel-header">
        <span>模型参数调节</span>
        <el-button size="small" text @click="resetParams">
          <el-icon><RefreshRight /></el-icon>
          重置
        </el-button>
      </div>
    </template>

    <!-- 选中的模型列表 -->
    <div class="selected-models-section">
      <el-text size="small" type="info">已选择模型</el-text>
      <el-space wrap style="margin-top: 8px">
        <el-tag
          v-for="modelId in selectedModels"
          :key="modelId"
          closable
          @close="removeModel(modelId)"
        >
          {{ getModelName(modelId) }}
        </el-tag>
      </el-space>
    </div>

    <el-divider />

    <!-- 参数配置区域 -->
    <el-collapse v-model="activeParams" accordion>
      <!-- 基础参数 -->
      <el-collapse-item title="基础参数" name="basic">
        <div class="param-group">
          <!-- Temperature -->
          <div class="param-item">
            <div class="param-label">
              <span>Temperature</span>
              <el-tooltip placement="top">
                <template #content>
                  控制输出的随机性<br/>
                  0 = 确定性，模型选择概率最高的词<br/>
                  1 = 平衡创造性和准确性<br/>
                  2 = 高度随机，更具创造性
                </template>
                <el-icon><QuestionFilled /></el-icon>
              </el-tooltip>
            </div>
            <el-row :gutter="12">
              <el-col :span="18">
                <el-slider
                  v-model="params.temperature"
                  :min="0"
                  :max="2"
                  :step="0.1"
                  :marks="temperatureMarks"
                  @change="updateParams"
                />
              </el-col>
              <el-col :span="6">
                <el-input-number
                  v-model="params.temperature"
                  :min="0"
                  :max="2"
                  :step="0.1"
                  :precision="1"
                  size="small"
                  controls-position="right"
                  @change="updateParams"
                />
              </el-col>
            </el-row>
            <el-text size="small" type="info" class="param-hint">
              {{ getTemperatureHint(params.temperature) }}
            </el-text>
          </div>

          <!-- Max Tokens -->
          <div class="param-item">
            <div class="param-label">
              <span>Max Tokens</span>
              <el-tooltip placement="top">
                <template #content>
                  生成内容的最大长度<br/>
                  1 token ≈ 0.75 个英文单词<br/>
                  1 token ≈ 0.5 个中文字符
                </template>
                <el-icon><QuestionFilled /></el-icon>
              </el-tooltip>
            </div>
            <el-row :gutter="12">
              <el-col :span="18">
                <el-slider
                  v-model="params.maxTokens"
                  :min="100"
                  :max="4000"
                  :step="100"
                  @change="updateParams"
                />
              </el-col>
              <el-col :span="6">
                <el-input-number
                  v-model="params.maxTokens"
                  :min="100"
                  :max="4000"
                  :step="100"
                  size="small"
                  controls-position="right"
                  @change="updateParams"
                />
              </el-col>
            </el-row>
            <el-text size="small" type="info" class="param-hint">
              约 {{ Math.floor(params.maxTokens * 0.5) }} 中文字符 / {{ Math.floor(params.maxTokens * 0.75) }} 英文单词
            </el-text>
          </div>

          <!-- Top P -->
          <div class="param-item">
            <div class="param-label">
              <span>Top P</span>
              <el-tooltip placement="top">
                <template #content>
                  核采样参数，控制输出的多样性<br/>
                  0.1 = 只考虑概率最高的10%的词<br/>
                  0.9 = 考虑累计概率达到90%的词<br/>
                  与Temperature类似但机制不同
                </template>
                <el-icon><QuestionFilled /></el-icon>
              </el-tooltip>
            </div>
            <el-row :gutter="12">
              <el-col :span="18">
                <el-slider
                  v-model="params.topP"
                  :min="0"
                  :max="1"
                  :step="0.05"
                  @change="updateParams"
                />
              </el-col>
              <el-col :span="6">
                <el-input-number
                  v-model="params.topP"
                  :min="0"
                  :max="1"
                  :step="0.05"
                  :precision="2"
                  size="small"
                  controls-position="right"
                  @change="updateParams"
                />
              </el-col>
            </el-row>
          </div>
        </div>
      </el-collapse-item>

      <!-- 高级参数 -->
      <el-collapse-item title="高级参数" name="advanced">
        <div class="param-group">
          <!-- Frequency Penalty -->
          <div class="param-item">
            <div class="param-label">
              <span>Frequency Penalty</span>
              <el-tooltip placement="top">
                <template #content>
                  频率惩罚，降低重复词汇的概率<br/>
                  0 = 无惩罚<br/>
                  2 = 强烈惩罚重复
                </template>
                <el-icon><QuestionFilled /></el-icon>
              </el-tooltip>
            </div>
            <el-slider
              v-model="params.frequencyPenalty"
              :min="0"
              :max="2"
              :step="0.1"
              show-input
              @change="updateParams"
            />
          </div>

          <!-- Presence Penalty -->
          <div class="param-item">
            <div class="param-label">
              <span>Presence Penalty</span>
              <el-tooltip placement="top">
                <template #content>
                  存在惩罚，鼓励模型谈论新话题<br/>
                  0 = 无惩罚<br/>
                  2 = 强烈鼓励新话题
                </template>
                <el-icon><QuestionFilled /></el-icon>
              </el-tooltip>
            </div>
            <el-slider
              v-model="params.presencePenalty"
              :min="0"
              :max="2"
              :step="0.1"
              show-input
              @change="updateParams"
            />
          </div>

          <!-- Stop Sequences -->
          <div class="param-item">
            <div class="param-label">
              <span>Stop Sequences</span>
              <el-tooltip placement="top">
                <template #content>
                  遇到这些序列时停止生成<br/>
                  常用于限制输出格式
                </template>
                <el-icon><QuestionFilled /></el-icon>
              </el-tooltip>
            </div>
            <el-select
              v-model="params.stopSequences"
              multiple
              filterable
              allow-create
              placeholder="输入停止序列"
              style="width: 100%"
              @change="updateParams"
            >
              <el-option label="\n\n" value="\n\n" />
              <el-option label="###" value="###" />
              <el-option label="END" value="END" />
            </el-select>
          </div>
        </div>
      </el-collapse-item>

      <!-- 快速预设 -->
      <el-collapse-item title="快速预设" name="presets">
        <el-space direction="vertical" fill style="width: 100%">
          <el-card
            v-for="preset in presets"
            :key="preset.name"
            shadow="hover"
            class="preset-card"
            @click="applyPreset(preset)"
          >
            <div class="preset-content">
              <div>
                <div class="preset-name">{{ preset.name }}</div>
                <el-text size="small" type="info">{{ preset.description }}</el-text>
              </div>
              <el-icon><ArrowRight /></el-icon>
            </div>
          </el-card>
        </el-space>
      </el-collapse-item>
    </el-collapse>

    <!-- 当前配置摘要 -->
    <el-divider />
    <div class="config-summary">
      <el-descriptions :column="2" size="small" border>
        <el-descriptions-item label="Temperature">
          {{ params.temperature }}
        </el-descriptions-item>
        <el-descriptions-item label="Max Tokens">
          {{ params.maxTokens }}
        </el-descriptions-item>
        <el-descriptions-item label="Top P">
          {{ params.topP }}
        </el-descriptions-item>
        <el-descriptions-item label="Freq Penalty">
          {{ params.frequencyPenalty }}
        </el-descriptions-item>
      </el-descriptions>
    </div>
  </el-card>
</template>

<script setup>
import { ref, watch } from 'vue';
import { RefreshRight, QuestionFilled, ArrowRight } from '@element-plus/icons-vue';
import { useModelStore } from '@/stores/model';
import { ElMessage } from 'element-plus';

const props = defineProps({
  modelId: String,
  params: Object
});

const emit = defineEmits(['update:params']);


const modelStore = useModelStore();

const activeParams = ref(['basic']);

const defaultParams = {
  temperature: 0.7,
  maxTokens: 2000,
  topP: 0.9,
  frequencyPenalty: 0,
  presencePenalty: 0,
  stopSequences: []
};

const params = ref({ ...defaultParams });

const temperatureMarks = {
  0: '确定',
  0.5: '平衡',
  1: '创造',
  2: '随机'
};

const presets = [
  {
    name: '精确模式',
    description: '适合事实性问答、代码生成、数据分析',
    params: {
      temperature: 0.1,
      topP: 0.5,
      maxTokens: 2000,
      frequencyPenalty: 0,
      presencePenalty: 0,
      stopSequences: []
    }
  },
  {
    name: '平衡模式',
    description: '适合大多数场景，平衡准确性和创造性',
    params: {
      temperature: 0.7,
      topP: 0.9,
      maxTokens: 2000,
      frequencyPenalty: 0.5,
      presencePenalty: 0.5,
      stopSequences: []
    }
  },
  {
    name: '创意模式',
    description: '适合文学创作、头脑风暴、创意文案',
    params: {
      temperature: 1.2,
      topP: 0.95,
      maxTokens: 3000,
      frequencyPenalty: 1,
      presencePenalty: 1,
      stopSequences: []
    }
  },
  {
    name: '对话模式',
    description: '适合聊天机器人、客服对话',
    params: {
      temperature: 0.8,
      topP: 0.92,
      maxTokens: 1500,
      frequencyPenalty: 0.6,
      presencePenalty: 0.6,
      stopSequences: []
    }
  },
  {
    name: '简洁模式',
    description: '适合摘要、提炼、简短回答',
    params: {
      temperature: 0.5,
      topP: 0.8,
      maxTokens: 500,
      frequencyPenalty: 0.3,
      presencePenalty: 0.3,
      stopSequences: []
    }
  }
];

const getModelName = (modelId) => {
  const model = modelStore.availableModels.find(m => m.id === modelId);
  return model?.name || modelId;
};

const getTemperatureHint = (temp) => {
  if (temp <= 0.3) return '输出非常确定，适合需要精确答案的场景';
  if (temp <= 0.7) return '输出较为稳定，适合大多数应用场景';
  if (temp <= 1.2) return '输出更有创意，适合需要多样性的场景';
  return '输出高度随机，适合创意探索和头脑风暴';
};

const updateParams = () => {
  emit('params-updated', { ...params.value });
};

const resetParams = () => {
  params.value = { ...defaultParams };
  updateParams();
  ElMessage.success('参数已重置为默认值');
};

const applyPreset = (preset) => {
  params.value = { ...preset.params };
  updateParams();
  ElMessage.success(`已应用 ${preset.name}`);
};

const removeModel = (modelId) => {
  emit('model-removed', modelId);
};

// 监听选中模型变化
watch(() => props.selectedModels, (newModels) => {
  if (newModels.length === 0) {
    ElMessage.info('请至少选择一个模型');
  }
});
</script>

<style scoped>
.params-panel {
  height: 100%;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.selected-models-section {
  padding: 8px 0;
}

.param-group {
  padding: 16px 0;
}

.param-item {
  margin-bottom: 24px;
}

.param-label {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-weight: 500;
  color: var(--el-text-color-primary);
}

.param-label .el-icon {
  color: var(--el-color-info);
  cursor: help;
}

.param-hint {
  display: block;
  margin-top: 8px;
}

.preset-card {
  cursor: pointer;
  transition: all 0.3s;
}

.preset-card:hover {
  transform: translateX(4px);
  border-color: var(--el-color-primary);
}

.preset-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.preset-name {
  font-weight: 500;
  margin-bottom: 4px;
}

.config-summary {
  margin-top: 16px;
}
</style>
