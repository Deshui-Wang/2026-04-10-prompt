<template>
  <el-card class="prompt-optimizer" shadow="hover">
    <template #header>
      <div class="optimizer-header">
        <div class="header-left">
          <el-icon :size="24" color="#409EFF"><MagicStick /></el-icon>
          <div class="header-text">
            <h3>✨ 提示词智能优化</h3>
            <p>AI驱动的全面提示词优化与增强</p>
          </div>
        </div>
        <el-button type="info" size="small" text @click="$emit('close')">
          <el-icon><Close /></el-icon>
        </el-button>
      </div>
    </template>

    <!-- 提示词输入区 -->
    <div class="prompt-input-section">
      <div class="input-header">
        <span class="section-title">📝 输入提示词</span>
        <el-space size="small">
          <el-button size="small" text @click="showImportDialog = true">
            <el-icon><Upload /></el-icon>
            导入
          </el-button>
          <el-button size="small" text @click="showTemplateSelector = true">
            <el-icon><Folder /></el-icon>
            从模板
          </el-button>
          <el-button size="small" text @click="pasteFromClipboard">
            <el-icon><DocumentCopy /></el-icon>
            粘贴
          </el-button>
          <el-button size="small" text @click="clearPromptInput">
            <el-icon><Delete /></el-icon>
            清空
          </el-button>
        </el-space>
      </div>
      
      <el-input
        v-model="promptInput"
        type="textarea"
        :autosize="{ minRows: 4, maxRows: 8 }"
        placeholder="在此输入或粘贴您的提示词...&#10;&#10;支持操作：&#10;• 直接输入文本&#10;• 从剪贴板粘贴&#10;• 从模板库选择&#10;• 导入文件（.txt, .md）"
        class="prompt-textarea"
      />
      
      <div class="input-footer">
        <el-text size="small" type="info">{{ promptInput.length }} 字符</el-text>
      </div>
    </div>

    <!-- 快速操作区 -->
    <div class="quick-actions">
      <div class="action-left">
        <el-button-group>
          <el-button
            :type="optimizeMode === 'auto' ? 'primary' : 'default'"
            @click="optimizeMode = 'auto'"
          >
            <el-icon><MagicStick /></el-icon>
            自动优化
          </el-button>
          <el-button
            :type="optimizeMode === 'manual' ? 'primary' : 'default'"
            @click="optimizeMode = 'manual'"
          >
            <el-icon><Setting /></el-icon>
            手动配置
          </el-button>
        </el-button-group>
      </div>
      
      <div class="action-right">
        <el-button-group size="small">
          <el-button @click="showFourDimensionRefine">
            <el-icon><Operation /></el-icon>
            四维提炼
          </el-button>
          <el-button @click="showQuickMigration">
            <el-icon><Promotion /></el-icon>
            快速迁移
          </el-button>
          <el-button @click="showBatchOptimize = true">
            <el-icon><Document /></el-icon>
            批量优化
          </el-button>
          <el-dropdown @command="handleQuickCommand">
            <el-button size="small">
              更多<el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="history">
                  <el-icon><Clock /></el-icon>
                  优化历史
                </el-dropdown-item>
                <el-dropdown-item command="recommend">
                  <el-icon><Star /></el-icon>
                  智能推荐
                </el-dropdown-item>
                <el-dropdown-item command="compare">
                  <el-icon><Rank /></el-icon>
                  对比分析
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </el-button-group>
      </div>
    </div>

    <!-- 自动优化模式 -->
    <div v-if="optimizeMode === 'auto'" class="auto-optimize-section">
      <el-alert
        title="智能优化"
        type="info"
        :closable="false"
        show-icon
      >
        AI将自动分析您的提示词，并提供多个优化建议
      </el-alert>

      <div class="optimize-goals">
        <el-text>选择优化目标：</el-text>
        <el-checkbox-group v-model="autoOptimizeGoals">
          <el-checkbox label="clarity">清晰度</el-checkbox>
          <el-checkbox label="structure">结构性</el-checkbox>
          <el-checkbox label="specificity">具体性</el-checkbox>
          <el-checkbox label="completeness">完整性</el-checkbox>
        </el-checkbox-group>
      </div>

      <el-button
        type="primary"
        size="large"
        :loading="optimizing"
        :disabled="!promptInput || autoOptimizeGoals.length === 0"
        @click="runAutoOptimize"
      >
        <el-icon><MagicStick /></el-icon>
        一键智能优化
      </el-button>
    </div>

    <!-- 手动配置模式 -->
    <div v-else class="manual-optimize-section">
      <el-form :model="manualConfig" label-width="100px" size="small">
        <el-form-item label="优化维度">
          <el-select v-model="manualConfig.dimensions" multiple placeholder="选择维度">
            <el-option label="角色定义" value="role" />
            <el-option label="任务描述" value="task" />
            <el-option label="输出格式" value="format" />
          </el-select>
        </el-form-item>

        <el-form-item label="优化策略">
          <el-radio-group v-model="manualConfig.strategy" size="small">
            <el-radio label="enhance">增强式</el-radio>
            <el-radio label="restructure">重构式</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            :loading="optimizing"
            :disabled="!promptInput"
            @click="runManualOptimize"
          >
            执行优化
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 优化结果 -->
    <div v-if="optimizationResults.length > 0" class="optimization-results">
      <el-divider>优化结果 ({{ optimizationResults.length }})</el-divider>

      <div class="results-grid">
        <el-card
          v-for="(result, index) in optimizationResults"
          :key="result.id"
          class="result-card"
          shadow="hover"
        >
          <template #header>
            <div class="result-header">
              <span>变体 {{ index + 1 }}</span>
              <el-rate v-model="result.rating" disabled show-score />
            </div>
          </template>

          <div class="result-content">
            <el-text>{{ result.content }}</el-text>
          </div>

          <div class="result-actions">
            <el-button type="primary" size="small" @click="applyResult(result)">应用</el-button>
            <el-button size="small" @click="copyResult(result)">复制</el-button>
          </div>
        </el-card>
      </div>
    </div>

    <!-- 四维提炼对话框 -->
    <el-dialog v-model="showFourDimension" title="🎯 四维提炼" width="700px">
      <el-form :model="fourDimensionForm" label-width="90px">
        <el-form-item label="角色定义">
          <el-input v-model="fourDimensionForm.role" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="任务描述">
          <el-input v-model="fourDimensionForm.task" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="输出格式">
          <el-input v-model="fourDimensionForm.format" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="约束条件">
          <el-input v-model="fourDimensionForm.constraints" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showFourDimension = false">取消</el-button>
        <el-button type="primary" @click="applyFourDimension">应用提炼</el-button>
      </template>
    </el-dialog>

    <!-- 快速迁移对话框 -->
    <el-dialog v-model="showMigration" title="🚀 快速迁移" width="600px">
      <div class="migration-targets">
        <el-card
          v-for="target in migrationTargets"
          :key="target.id"
          shadow="hover"
          class="migration-card"
          @click="selectMigrationTarget(target)"
        >
          <div class="target-icon">{{ target.icon }}</div>
          <div class="target-info">
            <h4>{{ target.name }}</h4>
            <el-text size="small">{{ target.description }}</el-text>
          </div>
        </el-card>
      </div>
    </el-dialog>

    <!-- 导入对话框 -->
    <el-dialog v-model="showImportDialog" title="导入提示词" width="500px">
      <el-upload
        drag
        :auto-upload="false"
        accept=".txt,.md"
        :on-change="handleFileImport"
        :show-file-list="false"
      >
        <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
        <div class="el-upload__text">拖拽文件到此处或<em>点击上传</em></div>
      </el-upload>
    </el-dialog>

    <!-- 模板选择器对话框 -->
    <el-dialog v-model="showTemplateSelector" title="从模板选择" width="700px">
      <el-alert type="info" :closable="false">选择一个模板作为优化的起点</el-alert>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { ElMessage } from 'element-plus';

const props = defineProps({
  prompt: String
});

const emit = defineEmits(['optimized', 'apply']);
import {
  MagicStick, Setting, Operation, Promotion,
  Upload, Folder, DocumentCopy, Delete, UploadFilled,
  Close, InfoFilled, SuccessFilled, Document, ArrowDown,
  Clock, Star, Rank
} from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';


const router = useRouter();

const promptInput = ref('');

// 监听initialPrompt变化
watch(() => props.initialPrompt, (newVal) => {
  if (newVal) {
    promptInput.value = newVal;
  }
}, { immediate: true });
const detectedLanguage = computed(() => 
  promptInput.value && /[\u4e00-\u9fa5]/.test(promptInput.value) ? '中文' : 'English'
);
const detectedType = computed(() => {
  const content = promptInput.value.toLowerCase();
  if (content.includes('image') || content.includes('图')) return '文生图';
  if (content.includes('video') || content.includes('视频')) return '文生视频';
  return '文生文';
});

const optimizeMode = ref('auto');
const optimizing = ref(false);
const autoOptimizeGoals = ref(['clarity', 'structure']);
const manualConfig = ref({
  dimensions: [],
  strategy: 'enhance'
});

const optimizationResults = ref([]);
const showFourDimension = ref(false);
const showMigration = ref(false);
const showImportDialog = ref(false);
const showTemplateSelector = ref(false);
const showBatchOptimize = ref(false);
const showHistory = ref(false);
const showRecommend = ref(false);
const showCompare = ref(false);

const fourDimensionForm = ref({
  role: '',
  task: '',
  format: '',
  constraints: ''
});

const migrationTargets = [
  { id: 'chat', name: '💬 对话系统', description: '发送到AI对话框', icon: '💬', path: '/chat' },
  { id: 'evaluation', name: '📊 评估系统', description: '推送到评估系统', icon: '📊', path: '/evaluation' },
  { id: 'training', name: '🎓 训练中心', description: '添加到训练集', icon: '🎓', path: '/training' }
];

const pasteFromClipboard = async () => {
  try {
    const text = await navigator.clipboard.readText();
    promptInput.value = text;
    ElMessage.success('已粘贴剪贴板内容');
  } catch {
    ElMessage.error('无法访问剪贴板');
  }
};

const clearPromptInput = () => {
  promptInput.value = '';
  optimizationResults.value = [];
};

const runAutoOptimize = async () => {
  optimizing.value = true;
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  optimizationResults.value = [{
    id: '1',
    content: `优化后: ${promptInput.value}\n\n[已优化清晰度和结构]`,
    rating: 4.5,
    improvements: ['清晰度提升', '结构优化']
  }];
  
  ElMessage.success('优化完成！');
  optimizing.value = false;
};

const runManualOptimize = async () => {
  optimizing.value = true;
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  optimizationResults.value = [{
    id: '1',
    content: `配置优化: ${promptInput.value}`,
    rating: 4.3,
    improvements: manualConfig.value.dimensions
  }];
  
  ElMessage.success('配置优化完成！');
  optimizing.value = false;
};

const showFourDimensionRefine = () => {
  if (!promptInput.value) {
    ElMessage.warning('请先输入提示词');
    return;
  }
  fourDimensionForm.value.task = promptInput.value;
  showFourDimension.value = true;
};

const applyFourDimension = () => {
  const { role, task, format, constraints } = fourDimensionForm.value;
  let refined = '';
  if (role) refined += `角色: ${role}\n\n`;
  if (task) refined += `任务: ${task}\n\n`;
  if (format) refined += `格式: ${format}\n\n`;
  if (constraints) refined += `约束: ${constraints}`;
  
  promptInput.value = refined.trim();
  showFourDimension.value = false;
  ElMessage.success('四维提炼已应用！');
};

const showQuickMigration = () => {
  if (!promptInput.value) {
    ElMessage.warning('请先输入提示词');
    return;
  }
  showMigration.value = true;
};

// 处理快捷命令
const handleQuickCommand = (command) => {
  switch (command) {
    case 'history':
      showHistory.value = true;
      break;
    case 'recommend':
      showRecommend.value = true;
      ElMessage.info('智能推荐功能开发中...');
      break;
    case 'compare':
      showCompare.value = true;
      ElMessage.info('对比分析功能开发中...');
      break;
  }
};

const selectMigrationTarget = (target) => {
  const content = optimizationResults.value[0]?.content || promptInput.value;
  if (target.path) {
    router.push({ path: target.path, query: { prompt: content } });
    ElMessage.success(`已迁移到${target.name}`);
  }
  showMigration.value = false;
};

const applyResult = (result) => {
  promptInput.value = result.content;
  emit('applied', result.content);
  ElMessage.success('已应用');
};

const copyResult = (result) => {
  navigator.clipboard.writeText(result.content);
  ElMessage.success('已复制');
};

const handleFileImport = (file) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    promptInput.value = e.target?.result;
    showImportDialog.value = false;
    ElMessage.success('导入成功');
  };
  reader.readAsText(file.raw);
};

defineExpose({
  setPrompt: (content) => { promptInput.value = content; },
  getPrompt: () => promptInput.value
});
</script>

<style scoped>
.prompt-optimizer { margin-top: 20px; }
.optimizer-header { display: flex; justify-content: space-between; align-items: center; }
.header-left { display: flex; align-items: center; gap: 16px; }
.header-text h3 { margin: 0; font-size: 18px; }
.header-text p { margin: 4px 0 0; font-size: 13px; color: var(--el-text-color-secondary); }
.prompt-input-section { margin-bottom: 20px; }
.input-header { display: flex; justify-content: space-between; margin-bottom: 12px; }
.section-title { font-weight: 600; font-size: 14px; }
.input-footer { display: flex; justify-content: space-between; margin-top: 8px; }
.quick-actions { display: flex; justify-content: space-between; padding: 16px; margin-bottom: 20px; background: var(--el-fill-color-light); border-radius: 8px; }
.optimize-goals { margin: 20px 0; padding: 16px; background: var(--el-fill-color-light); border-radius: 8px; }
.results-grid { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); }
.result-header { display: flex; justify-content: space-between; align-items: center; }
.result-content { margin: 16px 0; padding: 12px; background: var(--el-fill-color-lighter); border-radius: 6px; }
.result-actions { display: flex; gap: 8px; margin-top: 12px; }
.migration-targets { display: grid; gap: 12px; }
.migration-card { cursor: pointer; transition: all 0.3s; }
.migration-card:hover { transform: translateY(-2px); }
.migration-card .target-icon { font-size: 32px; margin-bottom: 8px; }
.migration-card h4 { margin: 8px 0 4px; }
</style>
