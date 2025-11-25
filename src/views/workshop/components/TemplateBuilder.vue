<template>
  <el-card class="template-builder">
    <template #header>
      <div class="builder-header">
        <div class="builder-header-left">
          <el-button
            text
            @click="emit('back')"
            class="back-button"
          >
            <el-icon><ArrowLeft /></el-icon>
            返回模板选择
          </el-button>
          <div>
            <h3>{{ currentTemplate.icon }} {{ currentTemplate.name }}</h3>
            <el-text type="info" size="small">{{ currentTemplate.description }}</el-text>
          </div>
        </div>
        <el-tag :type="getDifficultyType(currentTemplate.difficulty)">
          {{ getDifficultyLabel(currentTemplate.difficulty) }}
        </el-tag>
      </div>
    </template>

    <!-- 步骤指示器 -->
    <el-steps :active="currentStep" finish-status="success" align-center class="steps">
      <el-step
        v-for="(field, index) in currentTemplate.fields"
        :key="field.id"
        :title="field.label"
        :description="field.required ? '必填' : '选填'"
      />
    </el-steps>

    <el-divider />

    <!-- 当前步骤内容 -->
    <div v-if="currentField" class="step-content">
      <div class="field-info">
        <h4>
          {{ currentField.label }}
          <el-tag v-if="currentField.required" type="danger" size="small">必填</el-tag>
        </h4>
        <el-text v-if="currentField.description" class="field-desc">
          {{ currentField.description }}
        </el-text>
      </div>

      <!-- 根据字段类型渲染不同输入组件 -->
      <div class="field-input">
        <!-- 文本输入 -->
        <el-input
          v-if="currentField.type === 'text'"
          v-model="formValues[currentField.id]"
          :placeholder="currentField.placeholder"
          size="large"
          clearable
        />

        <!-- 文本域 -->
        <el-input
          v-else-if="currentField.type === 'textarea'"
          v-model="formValues[currentField.id]"
          type="textarea"
          :placeholder="currentField.placeholder"
          :autosize="{ minRows: 4, maxRows: 8 }"
          show-word-limit
          :maxlength="500"
        />

        <!-- 下拉选择 -->
        <el-select
          v-else-if="currentField.type === 'select'"
          v-model="formValues[currentField.id]"
          :placeholder="currentField.placeholder"
          size="large"
          style="width: 100%"
        >
          <el-option
            v-for="option in currentField.options"
            :key="option"
            :label="option"
            :value="option"
          />
        </el-select>

        <!-- 标签输入 -->
        <div v-else-if="currentField.type === 'tags'" class="tags-input">
          <el-space wrap>
            <el-tag
              v-for="tag in formValues[currentField.id] || []"
              :key="tag"
              closable
              @close="removeTag(tag)"
            >
              {{ tag }}
            </el-tag>
          </el-space>
          <el-input
            v-model="newTag"
            :placeholder="currentField.placeholder"
            size="small"
            style="width: 200px; margin-top: 8px"
            @keyup.enter="addTag"
          >
            <template #append>
              <el-button @click="addTag">添加</el-button>
            </template>
          </el-input>
        </div>
      </div>

      <!-- 示例 -->
      <el-alert
        v-if="currentField.example"
        :title="`示例：${currentField.example}`"
        type="info"
        :closable="false"
        class="example-alert"
      />
    </div>

    <!-- 导航按钮 -->
    <div class="builder-actions">
      <el-button v-if="currentStep > 0" @click="previousStep">
        上一步
      </el-button>
      <el-button
        v-if="currentStep < currentTemplate.fields.length - 1"
        type="primary"
        :disabled="!canProceed"
        @click="nextStep"
      >
        下一步
      </el-button>
      <el-button
        v-if="currentStep === currentTemplate.fields.length - 1"
        type="success"
        :disabled="!canGenerate"
        @click="generatePrompt"
      >
        生成提示词
      </el-button>
    </div>

    <!-- 使用技巧 -->
    <el-collapse v-model="tipsOpen" class="tips-collapse">
      <el-collapse-item title="💡 使用技巧" name="tips">
        <ul class="tips-list">
          <li v-for="(tip, index) in currentTemplate.tips" :key="index">
            {{ tip }}
          </li>
        </ul>
      </el-collapse-item>
    </el-collapse>

    <!-- 预览对话框 -->
    <el-dialog
      v-model="previewVisible"
      title="提示词预览"
      width="60%"
    >
      <div class="prompt-preview">
        <el-input
          v-model="generatedPrompt"
          type="textarea"
          :autosize="{ minRows: 10, maxRows: 20 }"
          readonly
        />
      </div>

      <template #footer>
        <el-button @click="previewVisible = false">取消</el-button>
        <el-button @click="copyPrompt">
          <el-icon><DocumentCopy /></el-icon>
          复制
        </el-button>
        <el-button type="primary" @click="usePrompt">
          使用此提示词
        </el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { DocumentCopy, ArrowLeft } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

const props = defineProps({
  template: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['close', 'save']);

const currentTemplate = ref(props.template);
const currentStep = ref(0);
const formValues = ref({});
const newTag = ref('');
const tipsOpen = ref(['tips']);
const previewVisible = ref(false);
const generatedPrompt = ref('');

// 初始化表单值
const initFormValues = () => {
  const values = {};
  currentTemplate.value.fields.forEach(field => {
    if (field.type === 'tags') {
      values[field.id] = [];
    } else if (field.type === 'select' && field.options && field.options.length > 0) {
      values[field.id] = field.options[0];
    } else {
      values[field.id] = '';
    }
  });
  formValues.value = values;
};

// 监听模板变化
watch(() => props.template, (newTemplate) => {
  currentTemplate.value = newTemplate;
  currentStep.value = 0;
  initFormValues();
}, { immediate: true });

const currentField = computed(() => {
  return currentTemplate.value.fields[currentStep.value];
});

const canProceed = computed(() => {
  if (!currentField.value) return false;
  if (!currentField.value.required) return true;
  
  const value = formValues.value[currentField.value.id];
  if (currentField.value.type === 'tags') {
    return Array.isArray(value) && value.length > 0;
  }
  return value !== '' && value !== null && value !== undefined;
});

const canGenerate = computed(() => {
  // 检查所有必填字段
  return currentTemplate.value.fields.every(field => {
    if (!field.required) return true;
    const value = formValues.value[field.id];
    if (field.type === 'tags') {
      return Array.isArray(value) && value.length > 0;
    }
    return value !== '' && value !== null && value !== undefined;
  });
});

const getDifficultyType = (difficulty) => {
  const types = {
    beginner: 'success',
    intermediate: 'warning',
    advanced: 'danger'
  };
  return types[difficulty] || 'info';
};

const getDifficultyLabel = (difficulty) => {
  const labels = {
    beginner: '入门',
    intermediate: '进阶',
    advanced: '高级'
  };
  return labels[difficulty] || difficulty;
};

const addTag = () => {
  if (!newTag.value.trim()) return;
  
  const tags = formValues.value[currentField.value.id] || [];
  if (!tags.includes(newTag.value.trim())) {
    tags.push(newTag.value.trim());
    formValues.value[currentField.value.id] = tags;
  }
  newTag.value = '';
};

const removeTag = (tag) => {
  const tags = formValues.value[currentField.value.id] || [];
  const index = tags.indexOf(tag);
  if (index > -1) {
    tags.splice(index, 1);
  }
};

const nextStep = () => {
  if (currentStep.value < currentTemplate.value.fields.length - 1 && canProceed.value) {
    currentStep.value++;
  }
};

const previousStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--;
  }
};

const generatePrompt = () => {
  if (!canGenerate.value) {
    ElMessage.warning('请填写所有必填项');
    return;
  }

  generatedPrompt.value = currentTemplate.value.generatePrompt(formValues.value);
  previewVisible.value = true;
};

const copyPrompt = () => {
  navigator.clipboard.writeText(generatedPrompt.value);
  ElMessage.success('提示词已复制到剪贴板');
};

const usePrompt = () => {
  emit('prompt-generated', generatedPrompt.value, currentTemplate.value);
  previewVisible.value = false;
  ElMessage.success('提示词已应用');
};

// 初始化
initFormValues();
</script>

<style scoped>
.template-builder {
  max-width: 900px;
  margin: 0 auto;
}

.builder-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.builder-header-left {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.back-button {
  color: var(--el-color-primary);
  font-size: 14px;
  padding: 0;
  transition: all 0.3s;
}

.back-button:hover {
  transform: translateX(-4px);
}

.builder-header h3 {
  margin: 0 0 4px 0;
  font-size: 20px;
}

.steps {
  margin: 24px 0;
}

.step-content {
  min-height: 300px;
  padding: 24px;
  background: var(--el-fill-color-lighter);
  border-radius: 8px;
}

.field-info {
  margin-bottom: 24px;
}

.field-info h4 {
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.field-desc {
  display: block;
  margin-top: 8px;
  line-height: 1.6;
}

.field-input {
  margin-bottom: 16px;
}

.tags-input {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.example-alert {
  margin-top: 16px;
}

.builder-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid var(--el-border-color);
}

.tips-collapse {
  margin-top: 24px;
}

.tips-list {
  padding-left: 20px;
  margin: 0;
}

.tips-list li {
  margin: 8px 0;
  line-height: 1.6;
  color: var(--el-text-color-regular);
}

.prompt-preview {
  padding: 16px;
  background: var(--el-fill-color-light);
  border-radius: 8px;
}
</style>
