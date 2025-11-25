<template>
  <div class="project-detail-container">
    <el-page-header @back="goBack" class="page-header">
      <template #content>
        <div class="header-content">
          <h1>{{ project?.title }}</h1>
          <div class="header-tags">
            <el-tag :type="difficultyType" size="large">
              {{ difficultyText }}
            </el-tag>
            <el-tag type="info" size="large">{{ project?.category }}</el-tag>
            <el-tag v-if="project?.isCustom" type="warning" size="large">自定义</el-tag>
          </div>
        </div>
      </template>
    </el-page-header>

    <div class="project-content" v-if="project">
      <!-- 项目概览 -->
      <el-row :gutter="20">
        <el-col :span="16">
          <el-card class="info-card">
            <template #header>
              <h3>📋 项目概览</h3>
            </template>
            <p class="project-description">{{ project.description }}</p>
            
            <div class="project-stats">
              <div class="stat-item">
                <el-icon color="#409EFF"><Clock /></el-icon>
                <div>
                  <div class="stat-label">总时长</div>
                  <div class="stat-value">{{ project.totalTime }} 小时</div>
                </div>
              </div>
              <div class="stat-item">
                <el-icon color="#67C23A"><List /></el-icon>
                <div>
                  <div class="stat-label">项目阶段</div>
                  <div class="stat-value">{{ project.phases.length }} 个阶段</div>
                </div>
              </div>
              <div class="stat-item">
                <el-icon color="#E6A23C"><Document /></el-icon>
                <div>
                  <div class="stat-label">交付物</div>
                  <div class="stat-value">{{ totalDeliverables }} 个</div>
                </div>
              </div>
              <div class="stat-item">
                <el-icon color="#F56C6C"><TrophyBase /></el-icon>
                <div>
                  <div class="stat-label">完成进度</div>
                  <div class="stat-value">{{ projectProgress }}%</div>
                </div>
              </div>
            </div>
          </el-card>

          <el-card class="info-card">
            <template #header>
              <h3>🎯 学习目标</h3>
            </template>
            <ul class="objectives-list">
              <li v-for="(obj, index) in project.objectives" :key="index">
                <el-icon color="#409EFF"><Select /></el-icon>
                <span>{{ obj }}</span>
              </li>
            </ul>
          </el-card>

          <el-card class="info-card">
            <template #header>
              <h3>🎓 学习成果</h3>
            </template>
            <ul class="outcomes-list">
              <li v-for="(outcome, index) in project.learningOutcomes" :key="index">
                <el-icon color="#67C23A"><CircleCheck /></el-icon>
                <span>{{ outcome }}</span>
              </li>
            </ul>
          </el-card>
        </el-col>

        <el-col :span="8">
          <el-card class="action-card">
            <template #header>
              <h3>🚀 开始学习</h3>
            </template>
            
            <el-progress 
              :percentage="projectProgress" 
              :color="progressColor"
              :stroke-width="12"
            />
            <p class="progress-text">
              已完成 {{ completedPhases }} / {{ project.phases.length }} 个阶段
            </p>

            <el-button 
              type="primary" 
              size="large" 
              class="start-btn"
              @click="startProject"
            >
              <el-icon><CaretRight /></el-icon>
              {{ projectProgress > 0 ? '继续学习' : '开始项目' }}
            </el-button>

            <el-button 
              v-if="projectProgress > 0"
              size="large" 
              class="reset-btn"
              @click="resetProgress"
            >
              <el-icon><RefreshLeft /></el-icon>
              重置进度
            </el-button>
          </el-card>

          <el-card class="skills-card">
            <template #header>
              <h3>💼 所需技能</h3>
            </template>
            <div class="skills-tags">
              <el-tag 
                v-for="skill in project.requiredSkills" 
                :key="skill"
                type="info"
                effect="plain"
              >
                {{ skill }}
              </el-tag>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 项目阶段 -->
      <el-card class="phases-card">
        <template #header>
          <h3>📚 项目阶段</h3>
        </template>

        <el-steps 
          :active="currentPhaseIndex" 
          finish-status="success"
          align-center
          class="phase-steps"
        >
          <el-step 
            v-for="(phase, index) in project.phases" 
            :key="phase.id"
            :title="`阶段 ${index + 1}`"
            :description="phase.title"
          >
            <template #icon>
              <el-icon v-if="isPhaseCompleted(index)"><CircleCheck /></el-icon>
              <el-icon v-else-if="index === currentPhaseIndex"><EditPen /></el-icon>
              <span v-else>{{ index + 1 }}</span>
            </template>
          </el-step>
        </el-steps>

        <div class="phases-list">
          <div 
            v-for="(phase, index) in project.phases" 
            :key="phase.id"
            class="phase-item"
            :class="{ 
              'active': index === currentPhaseIndex,
              'completed': isPhaseCompleted(index),
              'locked': index > currentPhaseIndex
            }"
          >
            <div class="phase-header">
              <div class="phase-title-wrap">
                <div class="phase-number">{{ index + 1 }}</div>
                <div>
                  <h4>{{ phase.title }}</h4>
                  <p class="phase-desc">{{ phase.description }}</p>
                </div>
              </div>
              <div class="phase-meta">
                <el-tag size="small">
                  <el-icon><Clock /></el-icon>
                  {{ phase.estimatedTime }}小时
                </el-tag>
                <el-tag 
                  v-if="isPhaseCompleted(index)" 
                  type="success" 
                  size="small"
                >
                  <el-icon><CircleCheck /></el-icon>
                  已完成
                </el-tag>
                <el-tag 
                  v-else-if="index === currentPhaseIndex" 
                  type="warning" 
                  size="small"
                >
                  <el-icon><EditPen /></el-icon>
                  进行中
                </el-tag>
                <el-tag 
                  v-else-if="index > currentPhaseIndex" 
                  type="info" 
                  size="small"
                >
                  <el-icon><Lock /></el-icon>
                  未解锁
                </el-tag>
              </div>
            </div>

            <el-collapse v-model="activePhases">
              <el-collapse-item :name="index">
                <template #title>
                  <span class="collapse-title">查看详情</span>
                </template>

                <div class="phase-content">
                  <div class="phase-section">
                    <h5>📦 交付物 ({{ phase.deliverables.length }}个)</h5>
                    <ul>
                      <li v-for="(item, i) in phase.deliverables" :key="i">{{ item }}</li>
                    </ul>
                  </div>

                  <div class="phase-section">
                    <h5>✅ 具体任务 ({{ phase.tasks.length }}项)</h5>
                    <ul>
                      <li v-for="(task, i) in phase.tasks" :key="i">{{ task }}</li>
                    </ul>
                  </div>

                  <div class="phase-actions">
                    <el-button 
                      v-if="index === currentPhaseIndex"
                      type="primary"
                      @click="startPhase(index)"
                    >
                      <el-icon><CaretRight /></el-icon>
                      开始本阶段
                    </el-button>
                    <el-button 
                      v-else-if="isPhaseCompleted(index)"
                      @click="startPhase(index)"
                    >
                      <el-icon><View /></el-icon>
                      重新查看
                    </el-button>
                    <el-button 
                      v-else
                      disabled
                    >
                      <el-icon><Lock /></el-icon>
                      未解锁
                    </el-button>
                  </div>
                </div>
              </el-collapse-item>
            </el-collapse>
          </div>
        </div>
      </el-card>
    </div>

    <el-empty v-else description="项目不存在" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { 
  Clock, List, Document, TrophyBase, Select, CircleCheck, 
  CaretRight, RefreshLeft, EditPen, Lock, View 
} from '@element-plus/icons-vue';
import { getAllComprehensiveProjects} from '@/data/enhancedScenarios';

const route = useRoute();
const router = useRouter();

const projectId = route.params.id;
const project = ref(null);
const activePhases = ref([]);

// 项目进度数据
const projectProgress = ref(0);
const currentPhaseIndex = ref(0);
const completedPhases = ref(0);

onMounted(() => {
  loadProject();
  loadProgress();
});

const loadProject = () => {
  const allProjects = getAllComprehensiveProjects();
  project.value = allProjects.find(p => p.id === projectId) || null;
};

const loadProgress = () => {
  try {
    const saved = localStorage.getItem(`project_progress_${projectId}`);
    if (saved) {
      const data = JSON.parse(saved);
      currentPhaseIndex.value = data.currentPhase || 0;
      completedPhases.value = data.completedPhases || 0;
      projectProgress.value = data.progress || 0;
    }
  } catch (error) {
    console.error('加载进度失败:', error);
  }
};

const saveProgress = () => {
  const data = {
    currentPhase: currentPhaseIndex.value,
    completedPhases: completedPhases.value,
    progress: projectProgress.value,
    updatedAt: new Date().toISOString()
  };
  localStorage.setItem(`project_progress_${projectId}`, JSON.stringify(data));
};

const difficultyType = computed(() => {
  const map = { beginner: 'success', intermediate: 'warning', advanced: 'danger' };
  return map[project.value?.difficulty || 'beginner'];
});

const difficultyText = computed(() => {
  const map = { beginner: '入门', intermediate: '进阶', advanced: '高级' };
  return map[project.value?.difficulty || 'beginner'];
});

const totalDeliverables = computed(() => {
  return project.value?.phases.reduce((sum, phase) => sum + phase.deliverables.length, 0) || 0;
});

const progressColor = computed(() => {
  if (projectProgress.value >= 100) return '#67C23A';
  if (projectProgress.value >= 50) return '#E6A23C';
  return '#409EFF';
});

const isPhaseCompleted = (index) => {
  return index < currentPhaseIndex.value;
};

const startProject = () => {
  startPhase(currentPhaseIndex.value);
};

const startPhase = (phaseIndex) => {
  if (!project.value) return;
  
  router.push({
    path: `/training/project/${projectId}/phase/${phaseIndex}`,
    query: {
      phaseId: project.value.phases[phaseIndex].id
    }
  });
};

const resetProgress = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要重置项目进度吗？所有学习记录将被清除。',
      '重置确认',
      {
        confirmButtonText: '确定重置',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );
    
    currentPhaseIndex.value = 0;
    completedPhases.value = 0;
    projectProgress.value = 0;
    saveProgress();
    ElMessage.success('进度已重置');
  } catch {
    // 用户取消
  }
};

const goBack = () => {
  router.push('/training');
};
</script>

<style scoped>
.project-detail-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

.page-header {
  margin-bottom: 24px;
}

.header-content h1 {
  margin: 0 0 12px 0;
  font-size: 28px;
  font-weight: 600;
}

.header-tags {
  display: flex;
  gap: 8px;
}

.project-content {
  margin-top: 24px;
}

.info-card {
  margin-bottom: 20px;
}

.info-card h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.project-description {
  font-size: 16px;
  line-height: 1.8;
  color: var(--el-text-color-regular);
  margin-bottom: 24px;
}

.project-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: var(--el-fill-color-light);
  border-radius: 8px;
}

.stat-item .el-icon {
  font-size: 32px;
}

.stat-label {
  font-size: 14px;
  color: var(--el-text-color-secondary);
  margin-bottom: 4px;
}

.stat-value {
  font-size: 20px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.objectives-list,
.outcomes-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.objectives-list li,
.outcomes-list li {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.objectives-list li:last-child,
.outcomes-list li:last-child {
  border-bottom: none;
}

.objectives-list li span,
.outcomes-list li span {
  flex: 1;
  line-height: 1.6;
}

.action-card {
  position: sticky;
  top: 20px;
  margin-bottom: 20px;
}

.action-card h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.progress-text {
  text-align: center;
  margin: 16px 0;
  color: var(--el-text-color-secondary);
}

.start-btn,
.reset-btn {
  width: 100%;
  margin-bottom: 12px;
}

.skills-card h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.skills-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.phases-card {
  margin-top: 20px;
}

.phases-card h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.phase-steps {
  margin: 32px 0;
}

.phases-list {
  margin-top: 32px;
}

.phase-item {
  margin-bottom: 20px;
  border: 2px solid var(--el-border-color);
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s;
}

.phase-item.active {
  border-color: var(--el-color-warning);
  box-shadow: 0 2px 12px rgba(230, 162, 60, 0.2);
}

.phase-item.completed {
  border-color: var(--el-color-success);
  background: var(--el-fill-color-light);
}

.phase-item.locked {
  opacity: 0.6;
  background: var(--el-fill-color-lighter);
}

.phase-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: var(--el-fill-color-light);
}

.phase-title-wrap {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
}

.phase-number {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--el-color-primary);
  color: white;
  border-radius: 50%;
  font-size: 20px;
  font-weight: 600;
  flex-shrink: 0;
}

.phase-item.completed .phase-number {
  background: var(--el-color-success);
}

.phase-item.locked .phase-number {
  background: var(--el-text-color-disabled);
}

.phase-title-wrap h4 {
  margin: 0 0 4px 0;
  font-size: 18px;
  font-weight: 600;
}

.phase-desc {
  margin: 0;
  color: var(--el-text-color-secondary);
  font-size: 14px;
}

.phase-meta {
  display: flex;
  gap: 8px;
}

.collapse-title {
  font-size: 14px;
  color: var(--el-color-primary);
}

.phase-content {
  padding: 20px;
}

.phase-section {
  margin-bottom: 24px;
}

.phase-section h5 {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.phase-section ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.phase-section ul li {
  padding: 8px 0 8px 24px;
  position: relative;
  line-height: 1.6;
}

.phase-section ul li::before {
  content: '•';
  position: absolute;
  left: 8px;
  color: var(--el-color-primary);
  font-weight: bold;
}

.phase-actions {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid var(--el-border-color-lighter);
}
</style>
