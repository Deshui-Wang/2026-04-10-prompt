<template>
  <PageSection
    title="结构化框架构建器"
    description="一键套用 TASTE / ALIGN 黄金结构，表单式填写即可实时生成完整 Prompt。"
    spacing="md"
  >
    <div class="framework-builder">
      <div class="builder-config">
        <el-segmented v-model="activeFramework" class="framework-toggle" :options="frameworkOptions" />
        <div class="framework-tips">
          <h4>{{ currentFramework.tipTitle }}</h4>
          <p>{{ currentFramework.tip }}</p>
        </div>
        <el-form
          v-if="activeFramework === 'taste'"
          label-position="top"
          :model="tasteForm"
          class="builder-form"
        >
          <el-form-item label="Task - 核心任务">
            <el-input v-model="tasteForm.task" placeholder="例如：评估三款 AI 文案的优势劣势" />
          </el-form-item>
          <el-form-item label="Audience - 目标角色">
            <el-input v-model="tasteForm.audience" placeholder="指定模型角色或读者对象" />
          </el-form-item>
          <el-form-item label="Structure - 输出结构">
            <el-input v-model="tasteForm.structure" placeholder="列出表格/分段/要点等格式要求" />
          </el-form-item>
          <el-form-item label="Tone - 语气风格">
            <el-input v-model="tasteForm.tone" placeholder="严谨 / 教程 / 顾问式 / 轻松" />
          </el-form-item>
          <el-form-item label="Example - 参考范例">
            <el-input
              v-model="tasteForm.example"
              type="textarea"
              :rows="3"
              placeholder="可粘贴示例输入输出，帮助模型模仿"
            />
          </el-form-item>
        </el-form>

        <el-form v-else label-position="top" :model="alignForm" class="builder-form">
          <el-form-item label="Aims - 目标成果">
            <el-input v-model="alignForm.aims" placeholder="描述期望得到的最终成果" />
          </el-form-item>
          <el-form-item label="Lens - 观察视角">
            <el-input v-model="alignForm.lens" placeholder="限定模型的角色、视角或偏好" />
          </el-form-item>
          <el-form-item label="Instructions - 关键指令">
            <el-input
              v-model="alignForm.instructions"
              type="textarea"
              :rows="3"
              placeholder="列出步骤、指标和执行细节"
            />
          </el-form-item>
          <el-form-item label="Guardrails - 约束与禁止事项">
            <el-input v-model="alignForm.guardrails" placeholder="确保安全、合规或输出格式正确" />
          </el-form-item>
          <el-form-item label="Next Steps - 迭代动作">
            <el-input v-model="alignForm.next" placeholder="提示模型在完成后如何提问或继续" />
          </el-form-item>
        </el-form>
      </div>

      <div class="builder-preview">
        <div class="preview-header">
          <h3>实时预览</h3>
          <el-button text size="small" :icon="MagicStick" @click="applyStructuredPrompt">
            注入工坊
          </el-button>
        </div>
        <el-scrollbar class="preview-body">
          <pre>{{ structuredPreview }}</pre>
        </el-scrollbar>
        <div class="preview-footer">
          <el-tag type="success" effect="dark">结构完整度 {{ previewScore }}%</el-tag>
          <el-text type="info">填写越充分，预览越接近可用 Prompt</el-text>
        </div>
      </div>
    </div>
  </PageSection>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { MagicStick } from '@element-plus/icons-vue';
import PageSection from '@/components/layout/PageSection.vue';

const emit = defineEmits(['incrementBuilderUsed']);

const frameworkOptions = [
  { label: 'TASTE 框架', value: 'taste' },
  { label: 'ALIGN 框架', value: 'align' }
];

const activeFramework = ref('taste');

const tasteForm = reactive({
  task: '',
  audience: '',
  structure: '',
  tone: '',
  example: ''
});

const alignForm = reactive({
  aims: '',
  lens: '',
  instructions: '',
  guardrails: '',
  next: ''
});

const frameworkMeta = {
  taste: {
    tipTitle: 'TASTE · Prompt 黄金骨架',
    tip: '依次描述任务 Task、受众 Audience、结构 Structure、语气 Tone、示例 Example，可快速提升文本完整度。'
  },
  align: {
    tipTitle: 'ALIGN · 企业级落地',
    tip: 'Aims（目标）、Lens（视角）、Instructions（执行）、Guardrails（约束）、Next Steps（后续），用于复杂业务 Prompt。'
  }
};

const currentFramework = computed(() => frameworkMeta[activeFramework.value]);

const structuredPreview = computed(() => {
  if (activeFramework.value === 'taste') {
    return [
      `Task: ${tasteForm.task || '（请描述任务）'}`,
      `Audience: ${tasteForm.audience || '（指定角色/对象）'}`,
      `Structure: ${tasteForm.structure || '（需要的输出结构）'}`,
      `Tone: ${tasteForm.tone || '（语气/风格要求）'}`,
      tasteForm.example ? `Example:\n${tasteForm.example}` : 'Example: （可选示例）'
    ].join('\n\n');
  }

  return [
    `Aims → ${alignForm.aims || '明确目标成果'}`,
    `Lens → ${alignForm.lens || '指定观察视角/角色'}`,
    `Instructions → ${alignForm.instructions || '步骤或检查项'}`,
    `Guardrails → ${alignForm.guardrails || '约束及禁止事项'}`,
    `Next Steps → ${alignForm.next || '完成后如何继续或追问'}`
  ].join('\n\n');
});

const previewScore = computed(() => {
  const fields = activeFramework.value === 'taste' ? Object.values(tasteForm) : Object.values(alignForm);
  const filled = fields.filter((value) => value && value.trim().length > 0).length;
  return Math.round((filled / fields.length) * 100);
});

const applyStructuredPrompt = () => {
  ElMessage.success('已生成结构化 Prompt，稍后可在工坊粘贴使用。');
  emit('incrementBuilderUsed');
};
</script>

<style scoped>
.framework-builder {
  display: grid;
  grid-template-columns: minmax(320px, 0.6fr) minmax(320px, 0.4fr);
  gap: 24px;
  align-items: stretch;
}

.builder-config {
  border: 1px solid var(--border-light);
  border-radius: 24px;
  padding: 24px;
  background: #fff;
}

.framework-toggle {
  width: 100%;
  margin-bottom: 16px;
}

.framework-tips {
  padding: 16px;
  border-radius: 16px;
  background: #f2f7ff;
  margin-bottom: 16px;
}

.builder-form :deep(.el-form-item) {
  margin-bottom: 16px;
}

.builder-preview {
  border-radius: 24px;
  background: #151a2d;
  color: #edf2ff;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-shadow: 0 20px 45px rgba(29, 46, 255, 0.15);
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.preview-body {
  background: #0e1324;
  border-radius: 18px;
  padding: 16px;
  max-height: 420px;
}

.preview-body pre {
  margin: 0;
  white-space: pre-wrap;
  line-height: 1.6;
  font-size: 14px;
}

.preview-footer {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

@media (max-width: 1024px) {
  .framework-builder {
    grid-template-columns: 1fr;
  }
}
</style>

