<template>
  <el-card class="main-task-card" shadow="hover">
    <div class="task-input-area">
      <!-- 左侧任务描述 -->
      <div class="task-description">
        <div class="task-title-row">
          <h3 class="task-title">输入 Prompt</h3>
          <div class="mode-buttons">
            <el-dropdown trigger="click" @command="handleModelChange">
              <div class="model-selector">
                <div class="model-avatar">{{ selectedModel.badge }}</div>
                <div class="model-info">
                  <p class="model-name">{{ selectedModel.label }}</p>
                  <p class="model-subtitle">{{ selectedModel.description }}</p>
                </div>
                <el-icon class="model-caret">
                  <CaretBottom />
                </el-icon>
              </div>
              <template #dropdown>
                <el-dropdown-menu class="model-dropdown">
                  <el-dropdown-item
                    v-for="model in filteredModelOptions"
                    :key="model.value"
                    :command="model.value"
                    :class="{ 'is-active': model.value === selectedModelValue }"
                  >
                    <div class="model-option">
                      <div class="model-option-avatar">{{ model.badge }}</div>
                      <div>
                        <p class="model-option-name">{{ model.label }}</p>
                        <p class="model-option-desc">{{ model.description }}</p>
                      </div>
                    </div>
                    <el-icon v-if="model.value === selectedModelValue">
                      <Check />
                    </el-icon>
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </div>

      <!-- 右侧输入框 -->
      <div class="prompt-input-area">
        <el-input
          v-model="localPrompt"
          type="textarea"
          :rows="10"
          placeholder="在此输入提示词，例如：请分析 {{image}} 中的内容，并与 {{video}} 进行比较..."
          class="prompt-textarea"
        />

        <!-- 媒体预览区域 -->
        <div v-if="hasUploadedFiles" class="media-preview-area">
          <div v-for="(file, variable) in fileMap" :key="variable" class="media-preview-item">
            <div class="media-thumbnail">
              <img v-if="isImage(file)" :src="file.url" alt="preview" />
              <div v-else class="file-icon-placeholder">
                <el-icon><Document /></el-icon>
              </div>
              <div class="media-variable-tag">{{ variable }}</div>
              <div class="media-remove" @click="handleFileRemove(variable)">
                <el-icon><Close /></el-icon>
              </div>
            </div>
            <span class="media-filename">{{ file.name }}</span>
          </div>
        </div>

        <div class="prompt-actions-row">
            <div class="prompt-actions-left">
              <!-- 如果检测到变量，直接展示每个变量的上传按钮 -->
              <template v-if="variables.length > 0">
                <div v-for="variable in variables" :key="variable" class="variable-upload-item">
                  <span class="variable-label">{{ variable }}</span>
                  <el-upload
                    class="mini-uploader"
                    action="#"
                    :auto-upload="false"
                    :show-file-list="false"
                    :on-change="(file) => handleFileChange(variable, file)"
                  >
                    <el-button size="small" :type="fileMap[variable] ? 'success' : 'default'">
                      {{ fileMap[variable] ? '已上传' : '选择文件' }}
                    </el-button>
                  </el-upload>
                </div>
              </template>
              <!-- 没有变量时，直接使用通用上传按钮 -->
              <template v-else>
                <el-upload
                  class="mini-uploader"
                  action="#"
                  :auto-upload="false"
                  :show-file-list="false"
                  :on-change="(file) => handleFileChange('general', file)"
                >
                  <el-button :icon="Upload" class="upload-trigger-btn">
                    上传变量文件
                  </el-button>
                </el-upload>
              </template>
            </div>
           <div class="prompt-actions-right">
              <el-button type="primary" :icon="Promotion" @click="submit" class="submit-button" size="large">运行</el-button>
           </div>
        </div>

        <!-- 生成结果区域 -->
        <transition name="fade">
          <div v-if="showGenerateSection" class="inline-run-result">
            <GeneratePrompt :task-text="localPrompt" :run-seed="runSeed" @back="handleGenerateBack" />
          </div>
        </transition>
      </div>
    </div>
  </el-card>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { Plus, UploadFilled, CaretBottom, Check, Promotion, Upload, Document, Close } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import GeneratePrompt from '../components/GeneratePrompt.vue';

const props = defineProps({
  promptInput: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["update:promptInput", "submit"]);

const localPrompt = computed({
  get: () => props.promptInput,
  set: (val) => emit("update:promptInput", val),
});

const variableExample = "{{image}}";

// 提取变量 {{variable}}
const variables = computed(() => {
  const regex = /\{\{([^}]+)\}\}/g;
  const matches = localPrompt.value.match(regex);
  if (!matches) return [];
  // 去重并去掉花括号
  return [...new Set(matches)].map((m) => m.slice(2, -2).trim());
});

const fileMap = ref({});

const hasUploadedFiles = computed(() => Object.keys(fileMap.value).length > 0);

const handleFileChange = (variable, file) => {
  // Create a URL for preview if it's an image
  if (file.raw && file.raw.type.startsWith('image/')) {
    file.url = URL.createObjectURL(file.raw);
  }
  fileMap.value[variable] = file;
};

const handleFileRemove = (variable) => {
  delete fileMap.value[variable];
};

const isImage = (file) => {
  return file.raw && file.raw.type.startsWith('image/');
};

// 模型选择相关
const modelSearchKeyword = ref("");
const generationModelOptions = ref([
  { value: 'deepseek-v3-0324', label: 'Deepseek-v3-0324', description: '旗舰级逻辑与代码模型，偏好精炼输出', badge: 'DS', promptHint: '强化代码与逻辑推理，生成内容偏精简。' },
  { value: 'doubao-1.5-thinking-vision-pro-32k-250428', label: 'Doubao 1.5 Thinking Vision Pro · 32K', description: '多模态深度推理，兼顾图像理解与上下文分析', badge: 'DB', promptHint: '适合多模态推理，强调观察图像细节与说明。' },
  { value: 'doubao-seed-1.6-thinking-250715', label: 'Doubao Seed 1.6 Thinking', description: '轻量快响应，适合原型探索与快速验证', badge: 'DB', promptHint: '轻量快速迭代模型，适合初稿构思与探索。' }
]);

const selectedModelValue = ref(generationModelOptions.value[0].value);
const selectedModel = computed(() => generationModelOptions.value.find(m => m.value === selectedModelValue.value) || generationModelOptions.value[0]);
const filteredModelOptions = computed(() => {
  const keyword = modelSearchKeyword.value.trim().toLowerCase();
  if (!keyword) return generationModelOptions.value;
  return generationModelOptions.value.filter(m => (m.label + m.description).toLowerCase().includes(keyword));
});

const handleModelChange = (val) => {
  selectedModelValue.value = val;
  ElMessage.success(`已切换模型：${selectedModel.value.label}`);
};

// 运行相关
const showGenerateSection = ref(false);
const runSeed = ref(0);

const submit = () => {
  if (!localPrompt.value.trim()) {
    ElMessage.warning("请输入提示词内容");
    return;
  }
  runSeed.value += 1;
  showGenerateSection.value = true;
  emit("submit");
};

const handleGenerateBack = () => {
  showGenerateSection.value = false;
};
</script>

<style scoped>
.main-task-card {
  border-radius: 16px;
  overflow: hidden;
}

.main-task-card :deep(.el-card__body) {
  padding: 24px;
}

.task-input-area {
  display: flex;
  flex-direction: column;
  gap: 22px;
  min-height: 400px;
}

.task-description {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.task-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.task-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.mode-buttons {
  display: flex;
  gap: 12px;
}

.model-selector {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  background: rgba(92, 141, 255, 0.08);
  border-radius: 999px;
  padding: 8px 16px;
  border: 1px solid rgba(92, 141, 255, 0.2);
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 280px;
}

.model-selector:hover {
  box-shadow: 0 4px 20px rgba(92, 141, 255, 0.18);
}

.model-avatar,
.model-option-avatar {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: linear-gradient(135deg, #5c8dff, #7d6bff);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
}

.model-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}

.model-name {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #2f3d66;
}

.model-subtitle {
  margin: 0;
  font-size: 12px;
  color: #66738f;
}

.model-caret {
  color: #5c8dff;
}

.model-dropdown {
  min-width: 320px;
}

.model-option {
  display: flex;
  align-items: center;
  gap: 12px;
}

.model-option-name {
  margin: 0;
  font-weight: 600;
  color: #2f3d66;
}

.model-option-desc {
  margin: 0;
  font-size: 12px;
  color: #909399;
}

.model-dropdown .is-active {
  background: rgba(92, 141, 255, 0.08);
}

.prompt-input-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.prompt-textarea :deep(.el-textarea__inner) {
  font-size: 15px;
  line-height: 1.6;
  border-radius: 12px;
  border: 1px solid #dcdfe6;
  transition: all 0.3s;
  padding: 16px;
}

.prompt-textarea :deep(.el-textarea__inner):focus {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

.prompt-actions-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
}

.prompt-actions-right {
  display: flex;
  gap: 16px;
  align-items: center;
}

.submit-button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  padding: 12px 32px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  transition: all 0.3s;
}

.submit-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(102, 126, 234, 0.5);
}

.inline-run-result {
  margin-top: 24px;
  border-top: 1px solid #ebeef5;
  padding-top: 24px;
}

/* 媒体预览样式 */
.media-preview-area {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px;
  background: #f9fbff;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
}

.media-preview-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  width: 80px;
}

.media-thumbnail {
  position: relative;
  width: 60px;
  height: 60px;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid #dcdfe6;
  background: #fff;
}

.media-thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.file-icon-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: #909399;
}

.media-variable-tag {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  font-size: 10px;
  text-align: center;
  padding: 2px 0;
}

.media-remove {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 16px;
  height: 16px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 10px;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.2s;
}

.media-thumbnail:hover .media-remove {
  opacity: 1;
}

.media-filename {
  font-size: 12px;
  color: #606266;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 100%;
  text-align: center;
}

/* 上传 Popover 样式 */
.upload-popover-content {
  padding: 8px;
}

.popover-title {
  margin: 0 0 12px;
  font-size: 13px;
  font-weight: 600;
  color: #303133;
}

.variable-upload-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.variable-label {
  font-size: 13px;
  color: #606266;
  background: #f0f2f5;
  padding: 2px 6px;
  border-radius: 4px;
}

.variable-count-badge {
  background: #f56c6c;
  color: #fff;
  border-radius: 10px;
  padding: 0 6px;
  font-size: 12px;
  margin-left: 4px;
}

.upload-trigger-btn {
  color: #606266;
}
</style>