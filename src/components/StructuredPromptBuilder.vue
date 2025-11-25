<template>
  <div class="structured-prompt-builder">
    <!-- 步骤指示器 -->
    <el-steps :active="currentStep" align-center finish-status="success" class="steps-bar">
      <el-step title="选择方法" :icon="SelectIcon" />
      <el-step title="构建&测试" :icon="EditIcon" />
      <el-step title="评估优化" :icon="TrendChartsIcon" />
    </el-steps>

    <!-- 步骤1: 选择构建方法 -->
    <div v-if="currentStep === 0" class="step-content method-selection">
      <el-card shadow="hover">
        <template #header>
          <div class="card-header">
            <el-icon><Collection /></el-icon>
            <span>选择提示词构建方法</span>
          </div>
        </template>

        <!-- 分类筛选 -->
        <div class="filter-section">
          <el-radio-group v-model="selectedCategory" size="large">
            <el-radio-button 
              v-for="cat in methodCategories" 
              :key="cat.value" 
              :label="cat.value"
            >
              <span v-if="cat.icon">{{ cat.icon }}</span> {{ cat.label }}
            </el-radio-button>
          </el-radio-group>
        </div>

        <!-- 方法卡片列表 -->
        <el-row :gutter="16" class="method-grid">
          <el-col 
            v-for="method in filteredMethods" 
            :key="method.id"
            :xs="24" 
            :sm="12" 
            :lg="8"
          >
            <el-card 
              :class="['method-card', { selected: selectedMethod?.id === method.id }]"
              shadow="hover"
              @click="selectMethod(method)"
            >
              <div class="method-icon">{{ method.icon }}</div>
              <h3>{{ method.name }}</h3>
              <p class="method-name-en">{{ method.nameEn }}</p>
              <el-tag :type="getDifficultyType(method.difficulty)" size="small">
                {{ getDifficultyLabel(method.difficulty) }}
              </el-tag>
              <p class="method-desc">{{ method.description }}</p>
              <div class="method-usage">
                <el-icon><InfoFilled /></el-icon>
                <span>{{ method.whenToUse }}</span>
              </div>
              <el-button 
                v-if="selectedMethod?.id === method.id"
                type="primary" 
                size="small" 
                :icon="Check"
                circle
                class="selected-icon"
              />
            </el-card>
          </el-col>
        </el-row>

        <!-- 操作按钮 -->
        <div class="step-actions">
          <el-button @click="handleCancel">取消</el-button>
          <el-button 
            type="primary" 
            @click="nextStep"
            :disabled="!selectedMethod"
            :icon="DArrowRight"
          >
            下一步：构建提示词
          </el-button>
        </div>
      </el-card>
    </div>

    <!-- 步骤2: 构建提示词 -->
    <div v-if="currentStep === 1" class="step-content prompt-building">
      <!-- 单列布局 -->
      <el-card shadow="hover" class="build-card">
        <template #header>
          <div class="card-header">
            <el-icon><Edit /></el-icon>
            <span>{{ selectedMethod.name }} - 填写内容</span>
            <el-button 
              size="small" 
              text 
              @click="showTemplate = !showTemplate"
              :icon="showTemplate ? View : Hide"
            >
              {{ showTemplate ? '查看示例' : '隐藏示例' }}
            </el-button>
          </div>
        </template>

        <!-- 方法说明 -->
        <el-alert 
          :title="selectedMethod.description" 
          type="info" 
          :closable="false"
          show-icon
          class="method-alert"
        />

        <!-- 模板选择器 -->
        <div class="template-selector">
          <el-button 
            @click="showTemplateLibrary = true"
            :icon="FolderOpened"
            type="primary"
            plain
          >
            从模板库选择
          </el-button>
          <el-button 
            @click="loadExample"
            :icon="MagicStick"
          >
            加载示例
          </el-button>
          <el-button 
            @click="clearForm"
            :icon="Delete"
          >
            清空
          </el-button>
        </div>

        <!-- 动态表单 -->
        <el-form :model="formData" label-position="top" class="builder-form">
          <el-form-item 
            v-for="field in selectedMethod.structure" 
            :key="field.key"
            :label="field.label"
          >
            <el-input
              v-model="formData[field.key]"
              type="textarea"
              :placeholder="field.placeholder"
              :rows="4"
              show-word-limit
              :maxlength="1000"
            />
          </el-form-item>
        </el-form>

        <!-- 示例展示 -->
        <div v-if="showTemplate" class="example-section">
          <el-divider />
          <h4>💡 参考示例</h4>
          <el-collapse accordion>
            <el-collapse-item
              v-for="(value, key) in selectedMethod.example"
              :key="key"
              :title="getFieldLabel(key)"
            >
              <pre>{{ value }}</pre>
            </el-collapse-item>
          </el-collapse>
        </div>

        <!-- 提示词预览区 -->
        <el-divider content-position="left">
          <el-icon><View /></el-icon>
          <span style="margin-left: 8px;">提示词预览</span>
        </el-divider>
        
        <div class="prompt-preview-section">
          <div class="prompt-preview">
            <pre>{{ generatedPrompt }}</pre>
          </div>
          <div class="preview-actions">
            <el-button 
              size="small"
              @click="copyPrompt"
              :icon="CopyDocument"
            >
              复制提示词
            </el-button>
            <el-descriptions :column="2" size="small" border style="margin-top: 12px;">
              <el-descriptions-item label="字数">
                {{ generatedPrompt.length }}
              </el-descriptions-item>
              <el-descriptions-item label="预计tokens">
                {{ estimatedTokens }}
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </div>

        <!-- 生成测试区 -->
        <el-divider content-position="left">
          <el-icon><VideoPlay /></el-icon>
          <span style="margin-left: 8px;">生成测试</span>
        </el-divider>

        <div class="generate-section">
          <!-- 模型选择 -->
          <div class="model-selector">
            <el-text class="selector-label">选择模型：</el-text>
            <el-select v-model="selectedModel" placeholder="选择模型" style="width: 100%">
              <el-option
                v-for="model in availableModels"
                :key="model.id"
                :label="model.name"
                :value="model.id"
              >
                <div class="model-option">
                  <span>{{ model.name }}</span>
                  <el-tag size="small" :type="model.status === 'active' ? 'success' : 'info'">
                    {{ model.status === 'active' ? '可用' : '离线' }}
                  </el-tag>
                </div>
              </el-option>
            </el-select>
          </div>

          <!-- 测试输入 -->
          <div class="test-input-section" style="margin-top: 16px;">
            <el-text class="section-label">测试输入（可选）：</el-text>
            <el-input
              v-model="testInput"
              type="textarea"
              :rows="3"
              placeholder="输入测试内容，留空则直接测试提示词..."
            />
          </div>

          <!-- 生成按钮 -->
          <el-button 
            type="primary" 
            size="large"
            @click="startGenerate"
            :loading="generating"
            :disabled="!isFormValid || !selectedModel"
            :icon="VideoPlay"
            style="width: 100%; margin-top: 16px;"
          >
            {{ generating ? '生成中...' : '开始生成' }}
          </el-button>

          <!-- 生成结果 -->
          <div v-if="generateResult" class="generate-result">
            <el-divider />
            <div class="result-header">
              <el-text class="section-label">✨ 生成结果</el-text>
              <el-button 
                size="small" 
                text
                @click="copyResult"
                :icon="CopyDocument"
              >
                复制
              </el-button>
            </div>
            <div class="result-content">
              <pre>{{ generateResult }}</pre>
            </div>
            
            <!-- 生成成功后的操作 -->
            <el-alert
              type="success"
              :closable="false"
              show-icon
              style="margin-top: 12px;"
            >
              <template #title>
                生成完成！点击下方按钮进行评估优化
              </template>
            </el-alert>
            
            <el-button 
              type="success" 
              size="large"
              @click="goToEvaluationStep"
              :icon="TrendCharts"
              style="width: 100%; margin-top: 12px;"
            >
              查看评估优化 →
            </el-button>
          </div>
        </div>
      </el-card>

      <!-- 操作按钮 -->
      <div class="step-actions">
        <el-button @click="prevStep" :icon="DArrowLeft">上一步</el-button>
        <el-button @click="handleCancel">取消</el-button>
        <el-button 
          v-if="!generateResult"
          type="info" 
          disabled
        >
          请先生成测试结果
        </el-button>
        <el-button 
          v-else
          type="primary" 
          @click="nextStep"
          :icon="DArrowRight"
        >
          下一步：评估优化
        </el-button>
      </div>
    </div>

    <!-- 步骤3: 评估优化 -->
    <div v-if="currentStep === 2" class="step-content evaluation">
      <el-card shadow="hover">
        <template #header>
          <div class="card-header">
            <el-icon><TrendCharts /></el-icon>
            <span>评估与优化建议</span>
          </div>
        </template>

        <!-- 评分卡片 -->
        <el-row :gutter="16" class="score-cards">
          <el-col :xs="12" :sm="6" v-for="score in evaluationScores" :key="score.name">
            <el-card class="score-card">
              <el-statistic :value="score.value" :precision="1" suffix="/5.0">
                <template #title>
                  <div class="stat-title">
                    <el-icon><component :is="score.icon" /></el-icon>
                    {{ score.name }}
                  </div>
                </template>
              </el-statistic>
              <el-progress 
                :percentage="score.value * 20" 
                :color="getScoreColor(score.value * 20)"
                :show-text="false"
              />
            </el-card>
          </el-col>
        </el-row>

        <!-- 优化建议 -->
        <el-divider />
        <div class="suggestions">
          <h4>💡 优化建议</h4>
          <el-space direction="vertical" :size="12" style="width: 100%">
            <el-alert
              v-for="(suggestion, index) in suggestions"
              :key="index"
              :title="suggestion.title"
              :type="suggestion.type"
              show-icon
              :closable="false"
            >
              <p>{{ suggestion.content }}</p>
            </el-alert>
          </el-space>
        </div>

        <!-- 操作建议 -->
        <el-divider />
        <div class="action-suggestions">
          <h4>🎯 下一步建议</h4>
          <el-button-group>
            <el-button @click="savePrompt" :icon="Download">保存到工坊</el-button>
            <el-button @click="goToDebug" :icon="MagicStick">去调试测试</el-button>
            <el-button @click="goToEvaluation" :icon="TrendCharts">深度评估</el-button>
          </el-button-group>
        </div>
      </el-card>

      <!-- 操作按钮 -->
      <div class="step-actions">
        <el-button @click="prevStep" :icon="DArrowLeft">上一步</el-button>
        <el-button @click="restart" :icon="RefreshLeft">重新构建</el-button>
        <el-button 
          type="success" 
          @click="handleComplete"
          :icon="Check"
        >
          完成
        </el-button>
      </div>
    </div>

    <!-- 模板库对话框 -->
    <el-dialog
      v-model="showTemplateLibrary"
      title="选择模板"
      width="80%"
      :close-on-click-modal="false"
    >
      <TemplateLibrary 
        @select="handleTemplateSelect"
        :compact="true"
      />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useRouter } from 'vue-router';
import {
  Select as SelectIcon, Edit as EditIcon, VideoPlay as VideoPlayIcon, 
  TrendCharts as TrendChartsIcon, Collection, InfoFilled, Check, DArrowRight,
  DArrowLeft, View, Hide, Edit, CopyDocument, Delete, FolderOpened,
  MagicStick, VideoPlay, Download, RefreshLeft, TrendCharts,
  Operation, ChatDotRound, Document
} from '@element-plus/icons-vue';
import { 
  promptMethods, 
  methodCategories, 
  getMethodsByCategory,
  difficultyLevels 
} from '@/data/promptMethods';
import TemplateLibrary from './TemplateLibrary.vue';

const router = useRouter();
const emit = defineEmits(['complete', 'cancel']);

// 当前步骤
const currentStep = ref(0);

// 方法选择
const selectedCategory = ref('all');
const selectedMethod = ref(null);

// 表单数据
const formData = ref({});

// 显示控制
const showTemplate = ref(false);
const showTemplateLibrary = ref(false);

// 生成测试相关
const selectedModel = ref('');
const testInput = ref('');
const generateResult = ref('');
const generating = ref(false);

// 可用模型列表
const availableModels = ref([
  { id: 'gpt-4', name: 'GPT-4', status: 'active' },
  { id: 'gpt-3.5', name: 'GPT-3.5 Turbo', status: 'active' },
  { id: 'claude-3', name: 'Claude 3', status: 'active' },
  { id: 'gemini-pro', name: 'Gemini Pro', status: 'active' },
]);

// 旧的测试相关（保留兼容）
const testResult = ref('');
const testing = ref(false);

// 过滤后的方法
const filteredMethods = computed(() => {
  return getMethodsByCategory(selectedCategory.value);
});

// 生成的提示词
const generatedPrompt = computed(() => {
  if (!selectedMethod.value) return '';
  
  let template = selectedMethod.value.template;
  Object.keys(formData.value).forEach(key => {
    const value = formData.value[key] || '';
    template = template.replace(`{${key}}`, value);
  });
  
  return template;
});

// 预估tokens
const estimatedTokens = computed(() => {
  return Math.ceil(generatedPrompt.value.length / 4);
});

// 表单是否有效
const isFormValid = computed(() => {
  if (!selectedMethod.value) return false;
  return selectedMethod.value.structure.every(field => 
    formData.value[field.key] && formData.value[field.key].trim()
  );
});

// 评估分数
const evaluationScores = ref([
  { name: '清晰度', value: 4.2, icon: Document },
  { name: '完整性', value: 4.5, icon: Operation },
  { name: '可用性', value: 4.0, icon: ChatDotRound },
  { name: '创新性', value: 3.8, icon: MagicStick }
]);

// 优化建议
const suggestions = ref([
  {
    title: '增强上下文',
    type: 'success',
    content: '建议添加更多背景信息，帮助模型更好地理解任务场景'
  },
  {
    title: '明确输出格式',
    type: 'warning',
    content: '可以更详细地说明期望的输出格式和结构'
  },
  {
    title: '添加约束条件',
    type: 'info',
    content: '考虑添加字数限制、语言风格等约束条件'
  }
]);

// 选择方法
const selectMethod = (method) => {
  selectedMethod.value = method;
  // 初始化表单数据
  formData.value = {};
  method.structure.forEach(field => {
    formData.value[field.key] = '';
  });
};

// 获取难度类型
const getDifficultyType = (difficulty) => {
  const map = {
    beginner: 'success',
    intermediate: 'warning',
    advanced: 'danger'
  };
  return map[difficulty];
};

// 获取难度标签
const getDifficultyLabel = (difficulty) => {
  const level = difficultyLevels.find(d => d.value === difficulty);
  return level ? level.label : difficulty;
};

// 获取字段标签
const getFieldLabel = (key) => {
  const field = selectedMethod.value.structure.find(f => f.key === key);
  return field ? field.label : key;
};

// 加载示例
const loadExample = () => {
  ElMessageBox.confirm('将用示例内容覆盖当前内容，是否继续？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    if (selectedMethod.value?.example) {
      Object.keys(selectedMethod.value.example).forEach(key => {
        formData.value[key] = selectedMethod.value.example[key];
      });
      ElMessage.success('示例已加载');
    }
  }).catch(() => {});
};

// 清空表单
const clearForm = () => {
  selectedMethod.value.structure.forEach(field => {
    formData.value[field.key] = '';
  });
  ElMessage.info('已清空');
};

// 复制提示词
const copyPrompt = () => {
  navigator.clipboard.writeText(generatedPrompt.value).then(() => {
    ElMessage.success('已复制到剪贴板');
  });
};

// 开始生成
const startGenerate = async () => {
  if (!generatedPrompt.value.trim()) {
    ElMessage.warning('请先完善提示词内容');
    return;
  }
  
  generating.value = true;
  generateResult.value = '';
  
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    // 模拟生成结果
    const sampleResult = `基于 ${selectedMethod.value?.name} 方法生成的结果：

${testInput.value ? `根据您的输入"${testInput.value}"，` : ''}AI模型使用您构建的提示词进行了推理和生成。

生成内容示例：
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

${generatedPrompt.value.substring(0, 200)}...

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

实际使用时，这里会显示完整的AI生成内容。
该结果已基于您选择的 ${selectedMethod.value?.name} 方法进行优化。

统计信息：
• 模型：${availableModels.value.find(m => m.id === selectedModel.value)?.name}
• 响应时间：2.3秒
• Tokens消耗：约 ${estimatedTokens.value}
• 质量评分：4.2/5.0`;
    
    generateResult.value = sampleResult;
    ElMessage.success('生成完成！');
    
  } catch (error) {
    ElMessage.error('生成失败，请重试');
    console.error('Generate error:', error);
  } finally {
    generating.value = false;
  }
};

// 复制生成结果
const copyResult = () => {
  navigator.clipboard.writeText(generateResult.value).then(() => {
    ElMessage.success('结果已复制到剪贴板');
  });
};

// 直接跳转到评估步骤
const goToEvaluationStep = () => {
  currentStep.value = 2;
  ElMessage.success('进入评估优化步骤');
};

// 运行测试（保留旧方法）
const runTest = async () => {
  if (!testInput.value.trim()) {
    ElMessage.warning('请输入测试内容');
    return;
  }
  
  testing.value = true;
  testResult.value = '';
  
  // 模拟API调用
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  testResult.value = `这是基于提示词生成的测试结果。

输入：${testInput.value}

输出示例：
根据您提供的提示词和测试输入，这里是生成的结果内容。实际使用时，这里会显示真实的AI生成内容。

评估：
- 响应时间：1.8秒
- 相关性：高
- 完整性：良好`;
  
  testing.value = false;
  ElMessage.success('测试完成');
};

// 处理模板选择
const handleTemplateSelect = (template) => {
  // 将模板内容填充到表单
  if (selectedMethod.value && template.content) {
    // 尝试智能解析模板内容
    selectedMethod.value.structure.forEach(field => {
      // 简单的内容分配逻辑
      if (!formData.value[field.key]) {
        formData.value[field.key] = template.content.substring(0, 200);
      }
    });
  }
  showTemplateLibrary.value = false;
  ElMessage.success('模板已应用');
};

// 保存提示词
const savePrompt = () => {
  ElMessage.success('提示词已保存到工坊');
  emit('complete', {
    prompt: generatedPrompt.value,
    method: selectedMethod.value.id,
    formData: formData.value
  });
};

// 跳转到调试
const goToDebug = () => {
  router.push('/debug');
};

// 跳转到评估
const goToEvaluation = () => {
  router.push('/evaluation');
};

// 获取分数颜色
const getScoreColor = (percentage) => {
  if (percentage >= 80) return '#67c23a';
  if (percentage >= 60) return '#e6a23c';
  return '#f56c6c';
};

// 步骤导航
const nextStep = () => {
  if (currentStep.value < 2) {
    currentStep.value++;
  }
};

const prevStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--;
  }
};

const restart = () => {
  currentStep.value = 0;
  selectedMethod.value = null;
  formData.value = {};
  testInput.value = '';
  testResult.value = '';
};

// 完成
const handleComplete = () => {
  emit('complete', {
    prompt: generatedPrompt.value,
    method: selectedMethod.value.id,
    formData: formData.value
  });
};

// 取消
const handleCancel = () => {
  ElMessageBox.confirm('确定要取消构建吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '返回',
    type: 'warning'
  }).then(() => {
    emit('cancel');
  }).catch(() => {});
};
</script>

<style scoped>
.structured-prompt-builder {
  padding: 20px;
}

.steps-bar {
  margin-bottom: 30px;
  padding: 0 50px;
}

.step-content {
  min-height: 500px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
}

.card-header > span {
  flex: 1;
}

/* 方法选择 */
.filter-section {
  margin-bottom: 24px;
}

.method-grid {
  margin-top: 20px;
}

.method-card {
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
  height: 100%;
  margin-bottom: 16px;
}

.method-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.method-card.selected {
  border: 2px solid #409eff;
  box-shadow: 0 4px 16px rgba(64, 158, 255, 0.3);
}

.method-icon {
  font-size: 48px;
  text-align: center;
  margin: 16px 0;
}

.method-card h3 {
  margin: 12px 0 4px;
  font-size: 18px;
  text-align: center;
}

.method-name-en {
  text-align: center;
  font-size: 12px;
  color: #909399;
  margin: 0 0 12px;
}

.method-desc {
  font-size: 14px;
  color: #606266;
  line-height: 1.5;
  margin: 12px 0;
  min-height: 42px;
}

.method-usage {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 13px;
  color: #909399;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed #dcdfe6;
}

.selected-icon {
  position: absolute;
  top: 10px;
  right: 10px;
}

/* 提示词构建 */
.method-alert {
  margin-bottom: 20px;
}

.template-selector {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.builder-form {
  margin-top: 20px;
}

.preview-card {
  position: sticky;
  top: 20px;
}

.prompt-preview {
  background: #f5f7fa;
  border-radius: 8px;
  padding: 20px;
  min-height: 150px;
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid #e4e7ed;
}

.prompt-preview pre {
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
  font-family: 'Monaco', 'Menlo', 'Consolas', monospace;
  font-size: 14px;
  line-height: 1.8;
  color: #303133;
}

.example-section {
  margin-top: 16px;
}

.example-section h4 {
  margin: 12px 0;
}

/* 构建卡片 */
.build-card {
  max-width: 1200px;
  margin: 0 auto;
}

/* 提示词预览区 */
.prompt-preview-section {
  margin-bottom: 24px;
}

.preview-actions {
  margin-top: 12px;
}

/* 生成测试区 */
.generate-section {
  margin-top: 16px;
}

.model-selector {
  margin-bottom: 16px;
}

.selector-label,
.section-label {
  display: block;
  font-weight: 600;
  margin-bottom: 8px;
  color: #303133;
  font-size: 14px;
}

.model-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.test-input-section {
  margin-bottom: 4px;
}

.generate-result {
  margin-top: 16px;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.result-content {
  background: #f5f7fa;
  border-radius: 8px;
  padding: 20px;
  max-height: 400px;
  overflow-y: auto;
  border: 1px solid #e4e7ed;
}

.result-content pre {
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
  font-size: 14px;
  line-height: 1.8;
  color: #303133;
}

/* 测试生成（保留） */
.final-prompt {
  margin-bottom: 24px;
}

.final-prompt h4 {
  margin-bottom: 12px;
}

.test-result {
  background: #f5f7fa;
  border-radius: 4px;
  padding: 16px;
  min-height: 200px;
}

.test-result pre {
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
  font-size: 14px;
  line-height: 1.6;
}

/* 评估优化 */
.score-cards {
  margin-bottom: 24px;
}

.score-card {
  text-align: center;
}

.stat-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-size: 14px;
}

.suggestions h4,
.action-suggestions h4 {
  margin: 16px 0 12px;
  font-size: 16px;
}

/* 操作按钮 */
.step-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #dcdfe6;
}

@media (max-width: 768px) {
  .steps-bar {
    padding: 0 10px;
  }
  
  .step-actions {
    flex-direction: column;
  }
  
  .step-actions button {
    width: 100%;
  }
}
</style>
