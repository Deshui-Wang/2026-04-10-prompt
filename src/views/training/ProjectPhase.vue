<template>
  <div class="project-phase-container">
    <el-page-header @back="goBack" class="page-header">
      <template #content>
        <div class="header-content">
          <h1>{{ project?.title }}</h1>
          <div class="phase-breadcrumb">
            <span>阶段 {{ phaseIndex + 1 }}</span>
            <el-icon><ArrowRight /></el-icon>
            <span>{{ currentPhase?.title }}</span>
          </div>
        </div>
      </template>
    </el-page-header>

    <div class="phase-content" v-if="project && currentPhase">
      <el-row :gutter="20">
        <!-- 左侧：学习内容 -->
        <el-col :span="16">
          <el-card class="learning-card">
            <template #header>
              <div class="card-header">
                <h3>📚 {{ currentPhase.title }}</h3>
                <el-tag :type="phaseStatusType">{{ phaseStatusText }}</el-tag>
              </div>
            </template>

            <div class="phase-intro">
              <p class="phase-description">{{ currentPhase.description }}</p>
              <div class="phase-meta-info">
                <div class="meta-item">
                  <el-icon color="#409EFF"><Clock /></el-icon>
                  <span>预计时长：{{ currentPhase.estimatedTime }} 小时</span>
                </div>
                <div class="meta-item">
                  <el-icon color="#67C23A"><Document /></el-icon>
                  <span>交付物：{{ currentPhase.deliverables.length }} 个</span>
                </div>
                <div class="meta-item">
                  <el-icon color="#E6A23C"><List /></el-icon>
                  <span>任务：{{ currentPhase.tasks.length }} 项</span>
                </div>
              </div>
            </div>

            <!-- 学习步骤 -->
            <el-divider content-position="left">
              <h4>📋 学习步骤</h4>
            </el-divider>

            <el-steps :active="currentStep" direction="vertical" class="task-steps">
              <el-step 
                v-for="(task, index) in currentPhase.tasks" 
                :key="index"
                :title="`步骤 ${index + 1}`"
                :description="task"
                :status="getStepStatus(index)"
              >
                <template #icon>
                  <el-icon v-if="completedSteps.includes(index)"><CircleCheck /></el-icon>
                  <el-icon v-else-if="index === currentStep"><EditPen /></el-icon>
                  <span v-else>{{ index + 1 }}</span>
                </template>
              </el-step>
            </el-steps>

            <!-- 当前任务工作区 -->
            <el-card class="work-area" v-if="currentStep < currentPhase.tasks.length">
              <template #header>
                <h4>✍️ 当前任务：{{ currentPhase.tasks[currentStep] }}</h4>
              </template>

              <el-alert
                title="任务指导"
                type="info"
                :closable="false"
                class="task-guide"
              >
                <p>请根据项目要求完成本阶段的任务。你可以使用AI助手来帮助你：</p>
                <ul>
                  <li>分析和研究相关背景资料</li>
                  <li>起草和优化工作文档</li>
                  <li>获取专业建议和反馈</li>
                  <li>完善和提升工作成果</li>
                </ul>
              </el-alert>

              <div class="work-input">
                <h5>💬 与AI助手对话</h5>
                <el-input
                  v-model="userInput"
                  type="textarea"
                  :rows="6"
                  placeholder="在这里输入你的问题或想法，AI助手会帮助你完成任务..."
                  maxlength="2000"
                  show-word-limit
                  class="input-area"
                />
                
                <div class="input-actions">
                  <el-button 
                    type="primary" 
                    @click="submitToAI"
                    :loading="aiProcessing"
                  >
                    <el-icon><Promotion /></el-icon>
                    发送给AI助手
                  </el-button>
                  <el-button @click="userInput = ''">
                    <el-icon><Delete /></el-icon>
                    清空
                  </el-button>
                </div>
              </div>

              <!-- AI回复区域 -->
              <div v-if="aiResponse" class="ai-response">
                <h5>🤖 AI助手回复</h5>
                <div class="response-content" v-html="formattedResponse"></div>
              </div>

              <!-- 工作成果记录 -->
              <div class="work-output">
                <h5>📝 本步骤工作成果</h5>
                <p class="help-text">记录本步骤的工作成果和关键要点（可选）</p>
                <el-input
                  v-model="stepOutput"
                  type="textarea"
                  :rows="8"
                  placeholder="可以粘贴你整理的文档、笔记或关键结论..."
                  maxlength="5000"
                  show-word-limit
                />
              </div>

              <div class="step-actions">
                <el-button 
                  type="success" 
                  size="large"
                  @click="completeStep"
                >
                  <el-icon><CircleCheck /></el-icon>
                  完成本步骤
                </el-button>
                <el-button 
                  v-if="currentStep > 0"
                  size="large"
                  @click="previousStep"
                >
                  <el-icon><Back /></el-icon>
                  上一步
                </el-button>
              </div>
            </el-card>

            <!-- 阶段完成 -->
            <el-result
              v-else
              icon="success"
              title="阶段完成！"
              sub-title="恭喜你完成了本阶段的所有任务"
            >
              <template #extra>
                <el-button 
                  type="primary" 
                  size="large"
                  @click="completePhase"
                >
                  <el-icon><Check /></el-icon>
                  完成本阶段
                </el-button>
              </template>
            </el-result>
          </el-card>
        </el-col>

        <!-- 右侧：阶段信息和进度 -->
        <el-col :span="8">
          <el-card class="info-sidebar">
            <template #header>
              <h3>📊 学习进度</h3>
            </template>
            
            <el-progress 
              :percentage="stepProgress" 
              :color="progressColor"
              :stroke-width="12"
            />
            <p class="progress-text">
              已完成 {{ completedSteps.length }} / {{ currentPhase.tasks.length }} 个步骤
            </p>

            <el-divider />

            <h4>🎯 本阶段交付物</h4>
            <ul class="deliverables-list">
              <li v-for="(item, index) in currentPhase.deliverables" :key="index">
                <el-icon><Document /></el-icon>
                <span>{{ item }}</span>
              </li>
            </ul>

            <el-divider />

            <h4>💡 学习建议</h4>
            <el-alert
              type="warning"
              :closable="false"
              class="tips-alert"
            >
              <ul class="tips-list">
                <li>按照步骤顺序完成任务</li>
                <li>充分利用AI助手的帮助</li>
                <li>记录关键要点和成果</li>
                <li>保存重要的工作文档</li>
              </ul>
            </el-alert>
          </el-card>

          <el-card class="phase-nav-card">
            <template #header>
              <h3>🗺️ 阶段导航</h3>
            </template>
            
            <div class="phase-list">
              <div 
                v-for="(phase, index) in project.phases" 
                :key="phase.id"
                class="phase-nav-item"
                :class="{
                  'active': index === phaseIndex,
                  'completed': index < phaseIndex,
                  'locked': index > phaseIndex
                }"
                @click="navigateToPhase(index)"
              >
                <div class="nav-number">{{ index + 1 }}</div>
                <div class="nav-content">
                  <div class="nav-title">{{ phase.title }}</div>
                  <div class="nav-status">
                    <el-tag 
                      v-if="index < phaseIndex" 
                      type="success" 
                      size="small"
                    >
                      已完成
                    </el-tag>
                    <el-tag 
                      v-else-if="index === phaseIndex" 
                      type="warning" 
                      size="small"
                    >
                      进行中
                    </el-tag>
                    <el-tag 
                      v-else 
                      type="info" 
                      size="small"
                    >
                      未开始
                    </el-tag>
                  </div>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  ArrowRight, Clock, Document, List, CircleCheck, EditPen,
  Promotion, Delete, Check, Back
} from '@element-plus/icons-vue';
import { getAllComprehensiveProjects} from '@/data/enhancedScenarios';
import { marked } from 'marked';

const route = useRoute();
const router = useRouter();

const projectId = route.params.id;
const phaseIndex = parseInt(route.params.phaseIndex);

const project = ref(null);
const currentPhase = ref(null);
const currentStep = ref(0);
const completedSteps = ref([]);
const userInput = ref('');
const aiResponse = ref('');
const aiProcessing = ref(false);
const stepOutput = ref('');

onMounted(() => {
  loadProject();
  loadPhaseProgress();
});

const loadProject = () => {
  const allProjects = getAllComprehensiveProjects();
  project.value = allProjects.find(p => p.id === projectId) || null;
  if (project.value && project.value.phases[phaseIndex]) {
    currentPhase.value = project.value.phases[phaseIndex];
  }
};

const loadPhaseProgress = () => {
  try {
    const saved = localStorage.getItem(`project_phase_${projectId}_${phaseIndex}`);
    if (saved) {
      const data = JSON.parse(saved);
      currentStep.value = data.currentStep || 0;
      completedSteps.value = data.completedSteps || [];
    }
  } catch (error) {
    console.error('加载进度失败:', error);
  }
};

const savePhaseProgress = () => {
  const data = {
    currentStep: currentStep.value,
    completedSteps: completedSteps.value,
    updatedAt: new Date().toISOString()
  };
  localStorage.setItem(`project_phase_${projectId}_${phaseIndex}`, JSON.stringify(data));
};

const phaseStatusType = computed(() => {
  if (currentStep.value >= (currentPhase.value?.tasks.length || 0)) return 'success';
  if (currentStep.value > 0) return 'warning';
  return 'info';
});

const phaseStatusText = computed(() => {
  if (currentStep.value >= (currentPhase.value?.tasks.length || 0)) return '已完成';
  if (currentStep.value > 0) return '进行中';
  return '未开始';
});

const stepProgress = computed(() => {
  if (!currentPhase.value) return 0;
  return Math.round((completedSteps.value.length / currentPhase.value.tasks.length) * 100);
});

const progressColor = computed(() => {
  if (stepProgress.value >= 100) return '#67C23A';
  if (stepProgress.value >= 50) return '#E6A23C';
  return '#409EFF';
});

const formattedResponse = computed(() => {
  if (!aiResponse.value) return '';
  return marked(aiResponse.value);
});

const getStepStatus = (index) => {
  if (completedSteps.value.includes(index)) return 'success';
  if (index === currentStep.value) return 'process';
  if (index < currentStep.value) return 'finish';
  return 'wait';
};

const submitToAI = async () => {
  if (!userInput.value.trim()) {
    ElMessage.warning('请输入你的问题或想法');
    return;
  }

  aiProcessing.value = true;
  aiResponse.value = '';

  // 模拟AI处理（实际项目中这里应该调用真实的AI API）
  setTimeout(() => {
    aiResponse.value = `# AI助手回复

针对你的问题，我为你提供以下建议：

## 1. 理解任务目标
首先明确当前步骤的核心目标：**${currentPhase.value?.tasks[currentStep.value]}**

## 2. 工作建议
- 收集相关资料和数据
- 分析关键要素和影响因素
- 制定清晰的工作计划
- 逐步实施并记录过程

## 3. 质量标准
确保你的工作成果：
- ✅ 符合项目整体目标
- ✅ 内容完整且有逻辑性
- ✅ 可以作为后续阶段的基础
- ✅ 有明确的结论或交付物

## 4. 下一步行动
1. 根据任务要求起草初稿
2. 检查是否覆盖所有要点
3. 优化和完善内容
4. 保存到"工作成果"区域

如果你有具体的问题或需要更详细的指导，请继续提问！`;

    aiProcessing.value = false;
    ElMessage.success('AI助手已回复');
  }, 1500);
};

const completeStep = () => {
  if (!completedSteps.value.includes(currentStep.value)) {
    completedSteps.value.push(currentStep.value);
  }
  
  // 保存步骤输出
  if (stepOutput.value) {
    const outputs = JSON.parse(localStorage.getItem(`phase_outputs_${projectId}_${phaseIndex}`) || '{}');
    outputs[currentStep.value] = stepOutput.value;
    localStorage.setItem(`phase_outputs_${projectId}_${phaseIndex}`, JSON.stringify(outputs));
  }

  if (currentStep.value < (currentPhase.value?.tasks.length || 0) - 1) {
    currentStep.value++;
    userInput.value = '';
    aiResponse.value = '';
    stepOutput.value = '';
    savePhaseProgress();
    ElMessage.success('步骤完成！进入下一步');
  } else {
    savePhaseProgress();
    ElMessage.success('所有步骤已完成！');
  }
};

const previousStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--;
    // 加载上一步的输出
    const outputs = JSON.parse(localStorage.getItem(`phase_outputs_${projectId}_${phaseIndex}`) || '{}');
    stepOutput.value = outputs[currentStep.value] || '';
    userInput.value = '';
    aiResponse.value = '';
  }
};

const completePhase = async () => {
  try {
    await ElMessageBox.confirm(
      '确认完成本阶段？完成后将解锁下一阶段。',
      '阶段完成确认',
      {
        confirmButtonText: '确认完成',
        cancelButtonText: '继续学习',
        type: 'success',
      }
    );

    // 更新项目进度
    updateProjectProgress();
    
    ElMessage.success('阶段完成！');
    
    // 返回项目详情页
    setTimeout(() => {
      router.push(`/training/project/${projectId}`);
    }, 1000);
  } catch {
    // 用户取消
  }
};

const updateProjectProgress = () => {
  try {
    const progressData = JSON.parse(localStorage.getItem(`project_progress_${projectId}`) || '{}');
    const totalPhases = project.value?.phases.length || 0;
    
    if (phaseIndex + 1 > (progressData.currentPhase || 0)) {
      progressData.currentPhase = phaseIndex + 1;
      progressData.completedPhases = phaseIndex + 1;
      progressData.progress = Math.round(((phaseIndex + 1) / totalPhases) * 100);
      progressData.updatedAt = new Date().toISOString();
      
      localStorage.setItem(`project_progress_${projectId}`, JSON.stringify(progressData));
    }
  } catch (error) {
    console.error('更新项目进度失败:', error);
  }
};

const navigateToPhase = (index) => {
  if (index > phaseIndex) {
    ElMessage.warning('请先完成当前阶段');
    return;
  }
  if (index === phaseIndex) return;
  
  router.push(`/training/project/${projectId}/phase/${index}`);
};

const goBack = () => {
  router.push(`/training/project/${projectId}`);
};
</script>

<style scoped>
.project-phase-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

.page-header {
  margin-bottom: 24px;
}

.header-content h1 {
  margin: 0 0 8px 0;
  font-size: 24px;
  font-weight: 600;
}

.phase-breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--el-text-color-secondary);
  font-size: 14px;
}

.learning-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
}

.phase-intro {
  margin-bottom: 24px;
}

.phase-description {
  font-size: 16px;
  line-height: 1.8;
  color: var(--el-text-color-regular);
  margin-bottom: 16px;
}

.phase-meta-info {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--el-text-color-secondary);
}

.task-steps {
  margin: 24px 0;
}

.work-area {
  margin-top: 24px;
  background: var(--el-fill-color-light);
}

.work-area h4 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.task-guide {
  margin-bottom: 24px;
}

.task-guide p {
  margin: 0 0 8px 0;
}

.task-guide ul {
  margin: 8px 0 0 0;
  padding-left: 20px;
}

.task-guide ul li {
  margin: 4px 0;
}

.work-input h5,
.ai-response h5,
.work-output h5 {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
}

.work-input {
  margin-bottom: 24px;
}

.input-area {
  margin-bottom: 12px;
}

.input-actions {
  display: flex;
  gap: 12px;
}

.ai-response {
  margin: 24px 0;
  padding: 20px;
  background: white;
  border-radius: 8px;
  border: 1px solid var(--el-border-color);
}

.response-content {
  line-height: 1.8;
}

.response-content :deep(h1),
.response-content :deep(h2),
.response-content :deep(h3) {
  margin-top: 16px;
  margin-bottom: 12px;
}

.response-content :deep(ul),
.response-content :deep(ol) {
  padding-left: 24px;
}

.response-content :deep(li) {
  margin: 8px 0;
}

.work-output {
  margin: 24px 0;
}

.help-text {
  color: var(--el-text-color-secondary);
  font-size: 14px;
  margin: 0 0 12px 0;
}

.step-actions {
  margin-top: 24px;
  display: flex;
  gap: 12px;
}

.info-sidebar {
  position: sticky;
  top: 20px;
  margin-bottom: 20px;
}

.info-sidebar h3,
.info-sidebar h4 {
  margin: 0 0 16px 0;
  font-size: 18px;
  font-weight: 600;
}

.progress-text {
  text-align: center;
  margin: 16px 0;
  color: var(--el-text-color-secondary);
}

.deliverables-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.deliverables-list li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 0;
  line-height: 1.6;
}

.tips-alert ul {
  margin: 0;
  padding-left: 20px;
}

.tips-list li {
  margin: 8px 0;
}

.phase-nav-card {
  margin-top: 20px;
}

.phase-nav-card h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.phase-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.phase-nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  border: 2px solid var(--el-border-color);
  cursor: pointer;
  transition: all 0.3s;
}

.phase-nav-item:hover {
  border-color: var(--el-color-primary);
}

.phase-nav-item.active {
  border-color: var(--el-color-warning);
  background: var(--el-color-warning-light-9);
}

.phase-nav-item.completed {
  border-color: var(--el-color-success);
}

.phase-nav-item.locked {
  opacity: 0.5;
  cursor: not-allowed;
}

.nav-number {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--el-color-primary);
  color: white;
  border-radius: 50%;
  font-weight: 600;
  flex-shrink: 0;
}

.phase-nav-item.completed .nav-number {
  background: var(--el-color-success);
}

.phase-nav-item.locked .nav-number {
  background: var(--el-text-color-disabled);
}

.nav-content {
  flex: 1;
}

.nav-title {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 4px;
}

.nav-status {
  font-size: 12px;
}
</style>
