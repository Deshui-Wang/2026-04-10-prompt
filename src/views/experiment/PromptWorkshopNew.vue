<template>
  <div class="workshop-container">
    <!-- 顶部导航栏 -->
    <div class="workshop-header">
      <div class="header-left">
        <h2>🧪 提示词实验台</h2>
        <el-text type="info">专业的提示词创作、测试与优化环境</el-text>
      </div>
      <div class="header-actions">
        <el-badge :value="historyCount" :hidden="historyCount === 0">
          <el-button @click="showHistoryDrawer = true">
            <el-icon><Clock /></el-icon>
            历史记录
          </el-button>
        </el-badge>
        <el-button @click="showTemplateLibrary = true">
          <el-icon><Folder /></el-icon>
          模板库
        </el-button>
        <el-button type="primary" @click="showStandardTemplates = true">
          <el-icon><MagicStick /></el-icon>
          标准模板
        </el-button>
      </div>
    </div>

    <div class="lab-experiments">
      <div class="lab-switch">
        <div
          v-for="mode in labModes"
          :key="mode.value"
          class="lab-card"
          :class="{ active: activeLabTab === mode.value }"
          @click="activeLabTab = mode.value"
        >
          <div class="lab-icon">
            <el-icon v-if="mode.icon">
              <component :is="mode.icon" />
            </el-icon>
          </div>
          <div class="lab-content">
            <div class="lab-title">{{ mode.label }}</div>
            <div class="lab-desc">{{ mode.description }}</div>
          </div>
          <el-tag
            v-if="mode.badge"
            size="small"
            :type="mode.badgeType || 'info'"
            class="lab-badge"
          >
            {{ mode.badge }}
          </el-tag>
        </div>
      </div>

      <div class="lab-body">
        <ContextLab v-if="activeLabTab === 'context'" />
        <CoTLab v-else-if="activeLabTab === 'cot'" />
        <FewShotLibrary
          v-else-if="activeLabTab === 'fewshot'"
          @open-sample="openSampleDetail"
          @batch-evaluate="handleBatchEvaluate"
        />
        <MultimodalCanvas v-else-if="activeLabTab === 'multimodal'" />
      </div>
    </div>

    <StandardTemplateDialog
      v-model="showStandardTemplates"
      @select="selectStandardTemplate"
    />

    <!-- 完整模板库 -->
    <el-drawer
      v-model="showTemplateLibrary"
      title="📚 提示词模板库"
      size="60%"
      direction="rtl"
    >
      <TemplateLibrary @use-template="handleUseTemplate" />
    </el-drawer>

    <!-- 历史记录抽屉 -->
    <el-drawer
      v-model="showHistoryDrawer"
      title="历史记录"
      size="40%"
    >
      <el-timeline>
        <el-timeline-item
          v-for="(item, index) in history"
          :key="index"
          :timestamp="item.timestamp"
        >
          <el-card>
            <el-text line-clamp="2">{{ item.prompt }}</el-text>
            <div class="history-actions">
              <el-button size="small" text @click="loadHistory(item)">
                加载
              </el-button>
            </div>
          </el-card>
        </el-timeline-item>
      </el-timeline>
    </el-drawer>

    <!-- 样本详情弹窗 -->
    <SampleDetail
      v-model="showSampleDetail"
      :sample="currentSample"
      @close="showSampleDetail = false"
      @save="handleSampleSave"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import {
  Clock,
  Folder,
  MagicStick,
  Document,
  CollectionTag,
  Connection,
  PictureRounded
} from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

// Data
import { standardTemplates } from '@/data/standardTemplates';

// Components
import TemplateLibrary from '@/components/TemplateLibrary.vue';
import StandardTemplateDialog from '@/components/StandardTemplateDialog.vue';
import ContextLab from './components/ContextLab.vue';
import CoTLab from './components/CoTLab.vue';
import FewShotLibrary from './components/FewShotLibrary.vue';
import MultimodalCanvas from './components/MultimodalCanvas.vue';
import SampleDetail from './components/SampleDetail.vue';

const PENDING_TEMPLATE_STORAGE_KEY = 'workshop_selected_template_id';

// UI state
const activeLabTab = ref('context');
const labModes = [
  {
    label: '上下文模拟实验室',
    value: 'context',
    icon: Document,
    description: '搭建背景上下文，批量测试提示词稳健性',
    badge: '核心',
    badgeType: 'success'
  },
  {
    label: '思维链调试器',
    value: 'cot',
    icon: Connection,
    description: '逐步拆解链式推理，定位薄弱环节',
    badge: '进阶',
    badgeType: 'info'
  },
  {
    label: '少样本样本库',
    value: 'fewshot',
    icon: CollectionTag,
    description: '管理提示样本，复用优秀 Few-shot 组合',
    badge: '效率',
    badgeType: 'warning'
  },
  {
    label: '多模态提示画布',
    value: 'multimodal',
    icon: PictureRounded,
    description: '图像/文本混合提示，快速画布式创作',
    badge: '多模态',
    badgeType: 'danger'
  }
];
const showStandardTemplates = ref(false);
const showTemplateLibrary = ref(false);
const showHistoryDrawer = ref(false);
const showSampleDetail = ref(false);
const currentSample = ref(null);

// History
const history = ref([]);
const historyCount = computed(() => history.value.length);

const selectStandardTemplate = (template, options = {}) => {
  showStandardTemplates.value = false;
  if (!options?.silent) {
    ElMessage.success(`已选择模板：${template.name}`);
  }
};

const loadPendingTemplateFromHome = () => {
  const pendingTemplateId = sessionStorage.getItem(PENDING_TEMPLATE_STORAGE_KEY);
  if (!pendingTemplateId) return;
  sessionStorage.removeItem(PENDING_TEMPLATE_STORAGE_KEY);

  const template = standardTemplates.find((item) => item.id === pendingTemplateId);
  if (template) {
    selectStandardTemplate(template, { silent: true });
    ElMessage.success(`已加载模板：${template.name}`);
  }
};

const handleUseTemplate = (template) => {
  showTemplateLibrary.value = false;
  ElMessage.success(`已加载模板：${template.name || template.title}`);
};

const loadHistory = (item) => {
  showHistoryDrawer.value = false;
  ElMessage.success('已加载历史记录');
};

const openSampleDetail = (sample) => {
  currentSample.value = sample;
  showSampleDetail.value = true;
};

const handleBatchEvaluate = (sample) => {
  openSampleDetail(sample);
};

const handleSampleSave = (data) => {
  console.log('Save sample data:', data);
  ElMessage.success('样本详情已保存');
};

// 组件挂载时加载
onMounted(() => {
  loadPendingTemplateFromHome();
  console.log('✅ PromptWorkshopNew 组件已挂载');
});
</script>

<style scoped>
.workshop-container {
  height: calc(100vh - 100px);
  display: flex;
  flex-direction: column;
}

/* 美化滚动条 */
.workshop-container ::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.workshop-container ::-webkit-scrollbar-track {
  background: var(--el-fill-color-light);
  border-radius: 4px;
}

.workshop-container ::-webkit-scrollbar-thumb {
  background: var(--el-border-color-dark);
  border-radius: 4px;
  transition: background 0.3s;
}

.workshop-container ::-webkit-scrollbar-thumb:hover {
  background: var(--el-color-primary-light-5);
}

.workshop-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
}

.header-left h2 {
  margin: 0 0 4px 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

/* ===== IDE Labs ===== */
.lab-experiments {
  margin-top: 32px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.lab-switch {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
}

.lab-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 18px;
  border-radius: 12px;
  border: 1px solid #ebeef5;
  background-color: #ffffff;
  cursor: pointer;
  transition: all 0.2s ease;
}

.lab-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
  transform: translateY(-1px);
}

.lab-card.active {
  border-color: #409eff;
  box-shadow: 0 0 0 1px rgba(64, 158, 255, 0.2);
  background: linear-gradient(135deg, #f0f7ff, #ffffff);
}

.lab-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  color: #409eff;
  font-size: 22px;
}

.lab-card.active .lab-icon {
  background: #ecf5ff;
}

.lab-content {
  flex: 1;
  min-width: 0;
}

.lab-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.lab-desc {
  font-size: 13px;
  color: #909399;
  line-height: 1.4;
}

.lab-badge {
  position: absolute;
  right: 14px;
  top: 14px;
}

.lab-body {
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 12px;
  padding: 20px;
  background: #fff;
  min-height: 400px;
}

.history-actions {
  margin-top: 8px;
}
</style>

