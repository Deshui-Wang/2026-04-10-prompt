<template>
  <div class="task-chain-levels">
    <!-- 返回导航 -->
    <div class="header">
      <el-button link @click="goBack">
        <el-icon><ArrowLeft /></el-icon>
        返回训练中心
      </el-button>
      
      <div class="chain-info">
        <h2>{{ chain?.name }}</h2>
        <el-space>
          <el-tag :type="getDifficultyType(chain?.difficulty || '')">
            {{ getDifficultyLabel(chain?.difficulty || '') }}
          </el-tag>
          <el-tag type="info">{{ chain?.category }}</el-tag>
        </el-space>
      </div>
    </div>

    <!-- 进度条 -->
    <el-card class="progress-card">
      <div class="progress-info">
        <div>
          <h3>学习进度</h3>
          <p>{{ completedLevels }}/{{ chain?.totalLevels }} 关卡完成</p>
        </div>
        <el-progress
          type="circle"
          :percentage="progress"
          :width="120"
        >
          <template #default="{ percentage }">
            <span class="percentage-value">{{ percentage }}%</span>
          </template>
        </el-progress>
      </div>
    </el-card>

    <!-- 关卡列表 -->
    <div class="levels-grid">
      <el-card
        v-for="level in chain?.levels"
        :key="level.id"
        class="level-card"
        :class="{ 
          locked: level.isLocked, 
          completed: level.isCompleted,
          perfect: level.isPerfect 
        }"
        shadow="hover"
      >
        <div class="level-header">
          <div class="level-number">
            <span class="number">{{ level.levelNumber }}</span>
            <el-icon v-if="level.isPerfect" class="perfect-icon" color="#FFD700">
              <Trophy />
            </el-icon>
            <el-icon v-else-if="level.isCompleted" class="check-icon" color="#67c23a">
              <CircleCheck />
            </el-icon>
            <el-icon v-else-if="level.isLocked" class="lock-icon">
              <Lock />
            </el-icon>
          </div>
          <div class="level-title">
            <h4>{{ level.name }}</h4>
            <p>{{ level.description }}</p>
          </div>
        </div>

        <el-divider />

        <div class="level-meta">
          <el-text size="small" type="info">
            <el-icon><Aim /></el-icon>
            {{ level.objective }}
          </el-text>
        </div>

        <div v-if="level.stars > 0" class="level-stars">
          <el-rate
            v-model="level.stars"
            disabled
            show-score
            text-color="#ff9900"
          />
        </div>

        <div class="level-actions">
          <el-button
            v-if="!level.isLocked"
            type="primary"
            @click="startLevel(level)"
            style="width: 100%"
          >
            {{ level.isCompleted ? '重新挑战' : '开始关卡' }}
          </el-button>
          <el-button
            v-else
            disabled
            style="width: 100%"
          >
            <el-icon><Lock /></el-icon>
            {{ level.requirements?.[0] || '未解锁' }}
          </el-button>
        </div>
      </el-card>
    </div>

    <!-- 关卡详情对话框 -->
    <el-dialog
      v-model="showLevelDialog"
      :title="currentLevel?.name"
      width="90%"
      top="5vh"
      destroy-on-close
    >
      <LevelDetail
        v-if="currentLevel"
        :level="currentLevel"
        :chain="chain"
        @complete="handleLevelComplete"
        @close="showLevelDialog = false"
      />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ArrowLeft, Lock, CircleCheck, Trophy, Aim } from '@element-plus/icons-vue';
import { taskChains } from '@/data/mockTrainingData';
import LevelDetail from './components/LevelDetail.vue';


const router = useRouter();
const route = useRoute();

const chainId = route.params.id;
const chain = ref(
  taskChains.find(c => c.id === chainId)
);

const showLevelDialog = ref(false);
const currentLevel = ref(null);

const completedLevels = computed(() => {
  return chain.value?.levels.filter(l => l.isCompleted).length || 0;
});

const progress = computed(() => {
  if (!chain.value) return 0;
  return Math.round((completedLevels.value / chain.value.totalLevels) * 100);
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

const startLevel = (level) => {
  currentLevel.value = level;
  showLevelDialog.value = true;
};

const handleLevelComplete = (result) => {
  if (!currentLevel.value || !chain.value) return;
  
  // 更新关卡状态
  const levelIndex = chain.value.levels.findIndex(l => l.id === currentLevel.value?.id);
  if (levelIndex !== -1) {
    chain.value.levels[levelIndex].isCompleted = true;
    chain.value.levels[levelIndex].stars = result.stars || 3;
    chain.value.levels[levelIndex].isPerfect = result.stars === 3;
    
    // 解锁下一关
    if (levelIndex < chain.value.levels.length - 1) {
      chain.value.levels[levelIndex + 1].isLocked = false;
    }
    
    // 更新完成关卡数
    chain.value.completedLevels = completedLevels.value;
  }
  
  showLevelDialog.value = false;
};

const goBack = () => {
  router.push('/training');
};
</script>

<style scoped>
.task-chain-levels {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
}

.header {
  margin-bottom: 24px;
}

.chain-info {
  margin-top: 16px;
}

.chain-info h2 {
  margin: 8px 0;
  font-size: 28px;
  font-weight: 600;
}

.progress-card {
  margin-bottom: 32px;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.progress-info h3 {
  margin: 0 0 8px 0;
  font-size: 20px;
}

.progress-info p {
  margin: 0;
  color: var(--el-text-color-secondary);
}

.percentage-value {
  font-size: 20px;
  font-weight: 600;
}

.levels-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 20px;
}

.level-card {
  transition: all 0.3s;
  position: relative;
}

.level-card:hover {
  transform: translateY(-4px);
}

.level-card.locked {
  opacity: 0.6;
  background: var(--el-fill-color-light);
}

.level-card.completed {
  border: 2px solid var(--el-color-success);
}

.level-card.perfect {
  border: 2px solid #FFD700;
  background: linear-gradient(135deg, #FFFBEA 0%, #FFF8DC 100%);
}

.level-header {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.level-number {
  position: relative;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--el-color-primary-light-9), var(--el-color-primary-light-7));
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: 600;
  color: var(--el-color-primary);
  flex-shrink: 0;
}

.level-card.completed .level-number {
  background: linear-gradient(135deg, var(--el-color-success-light-9), var(--el-color-success-light-7));
  color: var(--el-color-success);
}

.level-card.perfect .level-number {
  background: linear-gradient(135deg, #FFFBEA, #FFE5B4);
  color: #FFD700;
}

.perfect-icon,
.check-icon,
.lock-icon {
  position: absolute;
  top: -4px;
  right: -4px;
  font-size: 20px;
  background: white;
  border-radius: 50%;
}

.level-title {
  flex: 1;
}

.level-title h4 {
  margin: 0 0 8px 0;
  font-size: 18px;
  color: var(--el-text-color-primary);
}

.level-title p {
  margin: 0;
  font-size: 14px;
  color: var(--el-text-color-secondary);
  line-height: 1.6;
}

.level-meta {
  margin: 16px 0;
}

.level-stars {
  margin: 16px 0;
}

.level-actions {
  margin-top: 16px;
}
</style>
