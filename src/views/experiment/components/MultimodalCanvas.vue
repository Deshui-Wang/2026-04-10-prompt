<template>
  <PageSection
    title="多模态提示画布"
    description="上传参考图片，对特定区域打点标注并关联文本描述，直接生成 GPT-4V / Gemini 可用的跨模态 Prompt。"
  >
    <div class="multimodal-lab">
      <div class="canvas-config">
        <el-upload
          class="upload-block"
          :auto-upload="false"
          :show-file-list="false"
          accept="image/*"
          @change="handleCanvasUpload"
        >
          <el-button type="primary">
            <el-icon><Picture /></el-icon>
            上传参考图
          </el-button>
        </el-upload>
        <el-form :model="annotationForm" label-position="top" class="annotation-form">
          <el-form-item label="标注名称">
            <el-input v-model="annotationForm.label" placeholder="如：主视觉人物" />
          </el-form-item>
          <el-form-item label="标注区域">
            <el-select v-model="annotationForm.region">
              <el-option
                v-for="preset in annotationRegionOptions"
                :key="preset.value"
                :label="preset.label"
                :value="preset.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="补充描述">
            <el-input
              v-model="annotationForm.detail"
              type="textarea"
              :rows="2"
              placeholder="描述该区域需要关注的细节、风格或动作"
            />
          </el-form-item>
          <div class="annotation-actions">
            <el-button type="primary" @click="addAnnotation">添加标注</el-button>
            <el-button text type="danger" @click="clearAnnotations">清空标注</el-button>
          </div>
        </el-form>
      </div>
      <div class="canvas-preview-panel">
        <div class="canvas-preview" :class="{ empty: !canvasImage }">
          <template v-if="canvasImage">
            <img :src="canvasImage" alt="参考图" />
            <div
              v-for="annotation in canvasAnnotations"
              :key="annotation.id"
              class="canvas-box"
              :style="{
                top: annotation.position.top + '%',
                left: annotation.position.left + '%',
                width: annotation.position.width + '%',
                height: annotation.position.height + '%'
              }"
            >
              <span>{{ annotation.label }}</span>
            </div>
          </template>
          <p v-else>请上传图片并添加标注</p>
        </div>
        <el-card shadow="never" class="multimodal-prompt-card">
          <template #header>
            <div class="card-header">
              <span>多模态 Prompt</span>
              <el-button text size="small" :icon="DocumentCopy" @click="copyMultimodalPrompt">
                复制
              </el-button>
            </div>
          </template>
          <pre>{{ multimodalPrompt }}</pre>
        </el-card>
      </div>
    </div>
  </PageSection>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { Picture, DocumentCopy } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import PageSection from '@/components/layout/PageSection.vue';

const canvasImage = ref('');
const canvasAnnotations = ref([]);
const annotationForm = reactive({
  label: '',
  region: 'focus',
  detail: ''
});
const annotationRegionOptions = [
  { label: '主体区域', value: 'focus' },
  { label: '细节特写', value: 'detail' },
  { label: '背景场景', value: 'background' }
];
const annotationPresets = {
  focus: { top: 20, left: 20, width: 45, height: 40 },
  detail: { top: 55, left: 60, width: 25, height: 25 },
  background: { top: 10, left: 55, width: 35, height: 60 }
};

const handleCanvasUpload = (uploadFile) => {
  const file = uploadFile?.raw || uploadFile;
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (event) => {
    canvasImage.value = event.target?.result || '';
    canvasAnnotations.value = [];
  };
  reader.readAsDataURL(file);
  return false;
};

const addAnnotation = () => {
  if (!canvasImage.value) {
    ElMessage.warning('请先上传图片');
    return;
  }
  const preset = annotationPresets[annotationForm.region] || {
    top: Math.random() * 60,
    left: Math.random() * 60,
    width: 30,
    height: 25
  };
  canvasAnnotations.value.push({
    id: Date.now(),
    label: annotationForm.label || `标注 ${canvasAnnotations.value.length + 1}`,
    detail: annotationForm.detail,
    position: { ...preset }
  });
  annotationForm.label = '';
  annotationForm.detail = '';
};

const clearAnnotations = () => {
  canvasAnnotations.value = [];
};

const multimodalPrompt = computed(() => {
  if (!canvasImage.value) return '请上传图片并添加至少一个标注。';
  const annotations = canvasAnnotations.value
    .map(
      (annotation, index) =>
        `${index + 1}. ${annotation.label}（${annotation.position.left}%/${annotation.position.top}%）：${annotation.detail || '详细描述待补充'}`
    )
    .join('\n');
  return `你将收到一张参考图，包含 ${canvasAnnotations.value.length} 个关注区域。\n请逐一描述：\n${annotations}\n并根据标注生成多模态 Prompt，输出 JSON：[{region, instruction}]。`;
});

const copyMultimodalPrompt = async () => {
  try {
    await navigator.clipboard.writeText(multimodalPrompt.value);
    ElMessage.success('多模态 Prompt 已复制');
  } catch {
    ElMessage.error('复制失败，请手动选择文本');
  }
};
</script>

<style scoped>
.multimodal-lab {
  display: grid;
  grid-template-columns: 360px 1fr;
  gap: 24px;
}

.canvas-config {
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 20px;
  padding: 20px;
  background: #fff;
  display: flex;
  flex-direction: column;
  gap: 16px;
  justify-content: space-between;
}

.canvas-preview-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.canvas-preview {
  position: relative;
  min-height: 320px;
  border-radius: 16px;
  border: 1px dashed var(--el-border-color);
  background: repeating-linear-gradient(
    45deg,
    rgba(15, 23, 42, 0.04),
    rgba(15, 23, 42, 0.04) 10px,
    rgba(15, 23, 42, 0.08) 10px,
    rgba(15, 23, 42, 0.08) 20px
  );
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.canvas-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.canvas-box {
  position: absolute;
  border: 2px solid rgba(99, 102, 241, 0.8);
  border-radius: 8px;
  backdrop-filter: blur(2px);
  color: #fff;
  font-size: 12px;
  padding: 4px 8px;
  display: flex;
  align-items: flex-start;
  justify-content: flex-start;
  pointer-events: none;
}

.canvas-box span {
  background: rgba(99, 102, 241, 0.9);
  padding: 2px 6px;
  border-radius: 8px;
}

.annotation-actions {
  display: flex;
  gap: 12px;
}

.multimodal-prompt-card pre {
  margin: 0;
  white-space: pre-wrap;
  line-height: 1.6;
  font-family: 'JetBrains Mono', monospace;
  font-size: 13px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

@media (max-width: 1024px) {
  .multimodal-lab {
    grid-template-columns: 1fr;
  }
}
</style>

