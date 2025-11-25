<template>
  <el-dialog
    v-model="visible"
    :title="dialogTitle"
    width="600px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <!-- 模型信息展示 -->
    <div class="model-info-banner">
      <div class="model-name">{{ currentModelName }}</div>
      <el-space>
        <el-tag :type="currentModelType === 'multimodal' ? 'success' : 'info'">
          {{ currentModelType === 'multimodal' ? '多模态' : '文本' }}
        </el-tag>
        <el-tag>{{ currentModelProvider }}</el-tag>
      </el-space>
    </div>

    <el-divider />

    <!-- 基础参数 -->
    <div class="config-section">
      <h3 class="section-title">基础参数</h3>

      <!-- Temperature -->
      <div class="param-item">
        <div class="param-header">
          <label>Temperature</label>
          <el-input-number
            v-model="localParams.temperature"
            :min="0"
            :max="2"
            :step="0.1"
            :precision="1"
            size="small"
            controls-position="right"
            style="width: 120px"
          />
        </div>
        <el-slider
          v-model="localParams.temperature"
          :min="0"
          :max="2"
          :step="0.1"
          :marks="temperatureMarks"
        />
        <el-text size="small" type="info" class="param-desc">
          {{ getTemperatureDesc(localParams.temperature) }}
        </el-text>
      </div>

      <!-- Max Tokens -->
      <div class="param-item">
        <div class="param-header">
          <label>Max Tokens</label>
          <el-input-number
            v-model="localParams.maxTokens"
            :min="100"
            :max="4000"
            :step="100"
            size="small"
            controls-position="right"
            style="width: 120px"
          />
        </div>
        <el-slider
          v-model="localParams.maxTokens"
          :min="100"
          :max="4000"
          :step="100"
        />
        <el-text size="small" type="info" class="param-desc">
          生成内容的最大长度
        </el-text>
      </div>

      <!-- Top P -->
      <div class="param-item">
        <div class="param-header">
          <label>Top P</label>
          <el-input-number
            v-model="localParams.topP"
            :min="0"
            :max="1"
            :step="0.05"
            :precision="2"
            size="small"
            controls-position="right"
            style="width: 120px"
          />
        </div>
        <el-slider
          v-model="localParams.topP"
          :min="0"
          :max="1"
          :step="0.05"
        />
        <el-text size="small" type="info" class="param-desc">
          核采样参数，控制输出的多样性
        </el-text>
      </div>
    </div>

    <!-- 高级参数 -->
    <el-collapse v-model="advancedOpen" class="advanced-collapse">
      <el-collapse-item title="高级参数" name="advanced">
        <div class="config-section">
          <!-- Frequency Penalty -->
          <div class="param-item">
            <div class="param-header">
              <label>Frequency Penalty</label>
              <el-input-number
                v-model="localParams.frequencyPenalty"
                :min="0"
                :max="2"
                :step="0.1"
                :precision="1"
                size="small"
                controls-position="right"
                style="width: 120px"
              />
            </div>
            <el-slider
              v-model="localParams.frequencyPenalty"
              :min="0"
              :max="2"
              :step="0.1"
            />
            <el-text size="small" type="info" class="param-desc">
              降低重复词汇的概率
            </el-text>
          </div>

          <!-- Presence Penalty -->
          <div class="param-item">
            <div class="param-header">
              <label>Presence Penalty</label>
              <el-input-number
                v-model="localParams.presencePenalty"
                :min="0"
                :max="2"
                :step="0.1"
                :precision="1"
                size="small"
                controls-position="right"
                style="width: 120px"
              />
            </div>
            <el-slider
              v-model="localParams.presencePenalty"
              :min="0"
              :max="2"
              :step="0.1"
            />
            <el-text size="small" type="info" class="param-desc">
              鼓励模型谈论新话题
            </el-text>
          </div>
        </div>
      </el-collapse-item>
    </el-collapse>

    <!-- 底部按钮 -->
    <template #footer>
      <el-space>
        <el-button @click="handleClose">取消</el-button>
        <el-button @click="handleReset">重置</el-button>
        <el-button type="primary" @click="handleConfirm">确定</el-button>
      </el-space>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, watch, computed } from 'vue';
import { useModelStore } from '@/stores/model';
import { ElMessage } from 'element-plus';


const props = defineProps({
  modelValue: Boolean,
  modelId: String
});

const emit = defineEmits(['update:modelValue', 'save']);

const modelStore = useModelStore();

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
});

const currentModelId = ref(props.modelId || '');
const advancedOpen = ref([]);

const availableModels = computed(() => modelStore.availableModels);

const currentModel = computed(() => {
  return availableModels.value.find(m => m.id === currentModelId.value);
});

const currentModelName = computed(() => currentModel.value?.name || '未选择模型');
const currentModelType = computed(() => currentModel.value?.type || 'text');
const currentModelProvider = computed(() => currentModel.value?.provider || '');

const dialogTitle = computed(() => {
  return currentModel.value ? `配置 ${currentModel.value.name}` : '模型配置';
});

const defaultParams = {
  temperature: 0.7,
  maxTokens: 2000,
  topP: 0.9,
  frequencyPenalty: 0,
  presencePenalty: 0
};

const localParams = ref({ ...defaultParams });

const temperatureMarks = {
  0: '确定',
  0.5: '平衡',
  1: '创造',
  1.5: '',
  2: '随机'
};

const getTemperatureDesc = (temp) => {
  if (temp <= 0.3) return '确定输出，适合需要精确答案的场景。温度为0，确定性创造';
  if (temp <= 0.7) return '平衡模式，适合大多数应用场景';
  if (temp <= 1.2) return '创造模式，输出更有创意';
  return '随机模式，高度随机适合创意探索和头脑风暴';
};

const handleReset = () => {
  localParams.value = { ...defaultParams };
  ElMessage.success('参数已重置');
};

const handleConfirm = () => {
  if (!currentModelId.value) {
    ElMessage.warning('请选择模型');
    return;
  }
  
  emit('confirm', currentModelId.value, { ...localParams.value });
  visible.value = false;
  ElMessage.success('配置已保存');
};

const handleClose = () => {
  visible.value = false;
};

// 监听传入的modelId变化
watch(() => props.modelId, (newId) => {
  if (newId) {
    currentModelId.value = newId;
  }
}, { immediate: true });

// 监听对话框打开时重置参数
watch(visible, (isVisible) => {
  if (isVisible && props.modelId) {
    currentModelId.value = props.modelId;
    // 这里可以加载该模型之前保存的参数
    localParams.value = { ...defaultParams };
  }
});
</script>

<style scoped>
.config-section {
  margin-bottom: 24px;
}

.section-label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: var(--el-text-color-primary);
}

.section-title {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 500;
  color: var(--el-text-color-primary);
}

.model-info-banner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: var(--el-fill-color-light);
  border-radius: 8px;
  border-left: 4px solid var(--el-color-primary);
}

.model-info-banner .model-name {
  font-size: 18px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.param-item {
  margin-bottom: 24px;
}

.param-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.param-header label {
  font-weight: 500;
  color: var(--el-text-color-primary);
}

.param-desc {
  display: block;
  margin-top: 8px;
  line-height: 1.5;
}

.advanced-collapse {
  margin-bottom: 16px;
}

.advanced-collapse :deep(.el-collapse-item__header) {
  font-weight: 500;
}
</style>
