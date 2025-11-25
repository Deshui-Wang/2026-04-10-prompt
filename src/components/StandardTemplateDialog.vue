<template>
  <el-dialog
    v-model="visible"
    :title="title"
    :width="width"
    :destroy-on-close="true"
  >
    <div class="standard-templates-dialog">
      <el-tabs v-model="templateModalityTab" type="card">
        <el-tab-pane label="📝 文生文" name="text">
          <el-row :gutter="16">
            <el-col
              v-for="template in getTemplatesByModality('text')"
              :key="template.id"
              :xs="24"
              :sm="12"
              :md="8"
              :lg="6"
            >
              <el-card
                shadow="hover"
                class="template-select-card"
                @click="handleSelect(template)"
              >
                <div class="template-icon">{{ template.icon }}</div>
                <h4>{{ template.name }}</h4>
                <el-text size="small" type="info">{{ template.description }}</el-text>
                <div class="template-meta">
                  <el-tag size="small" :type="getDifficultyType(template.difficulty)">
                    {{ getDifficultyLabel(template.difficulty) }}
                  </el-tag>
                  <el-tag size="small">{{ template.category }}</el-tag>
                </div>
              </el-card>
            </el-col>
          </el-row>
        </el-tab-pane>

        <el-tab-pane label="🎨 文生图" name="image">
          <el-row :gutter="16">
            <el-col
              v-for="template in getTemplatesByModality('image')"
              :key="template.id"
              :xs="24"
              :sm="12"
              :md="8"
              :lg="6"
            >
              <el-card
                shadow="hover"
                class="template-select-card"
                @click="handleSelect(template)"
              >
                <div class="template-icon">{{ template.icon }}</div>
                <h4>{{ template.name }}</h4>
                <el-text size="small" type="info">{{ template.description }}</el-text>
                <div class="template-meta">
                  <el-tag size="small" :type="getDifficultyType(template.difficulty)">
                    {{ getDifficultyLabel(template.difficulty) }}
                  </el-tag>
                  <el-tag size="small">{{ template.category }}</el-tag>
                </div>
              </el-card>
            </el-col>
          </el-row>
        </el-tab-pane>

        <el-tab-pane label="🎬 文生视频" name="video">
          <el-row :gutter="16">
            <el-col
              v-for="template in getTemplatesByModality('video')"
              :key="template.id"
              :xs="24"
              :sm="12"
              :md="8"
              :lg="6"
            >
              <el-card
                shadow="hover"
                class="template-select-card"
                @click="handleSelect(template)"
              >
                <div class="template-icon">{{ template.icon }}</div>
                <h4>{{ template.name }}</h4>
                <el-text size="small" type="info">{{ template.description }}</el-text>
                <div class="template-meta">
                  <el-tag size="small" :type="getDifficultyType(template.difficulty)">
                    {{ getDifficultyLabel(template.difficulty) }}
                  </el-tag>
                  <el-tag size="small">{{ template.category }}</el-tag>
                </div>
              </el-card>
            </el-col>
          </el-row>
        </el-tab-pane>
      </el-tabs>
    </div>
  </el-dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { standardTemplates } from '@/data/standardTemplates';

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: '📚 标准提示词模板'
  },
  width: {
    type: [String, Number],
    default: '85%'
  }
});

const emit = defineEmits(['update:modelValue', 'select']);

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
});

const templateModalityTab = ref('text');

watch(
  () => visible.value,
  (val) => {
    if (val) {
      templateModalityTab.value = 'text';
    }
  }
);

const getTemplatesByModality = (modalityType) => {
  return standardTemplates.filter((t) => t.modalityType === modalityType);
};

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

const handleSelect = (template) => {
  emit('select', template);
  emit('update:modelValue', false);
};
</script>

<style scoped>
.standard-templates-dialog {
  max-height: 60vh;
  overflow-y: auto;
}

.template-select-card {
  cursor: pointer;
  text-align: center;
  padding: 16px;
  transition: all 0.3s;
  height: 220px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.template-select-card:hover {
  transform: translateY(-4px);
  border-color: var(--el-color-primary);
}

.template-icon {
  font-size: 24px;
  margin-bottom: 12px;
}

.template-select-card h4 {
  margin: 8px 0;
}

.template-meta {
  display: flex;
  gap: 8px;
  justify-content: center;
  margin-top: 12px;
}
</style>

