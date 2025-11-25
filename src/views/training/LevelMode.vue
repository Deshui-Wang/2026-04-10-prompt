<template>
  <div class="level-mode">
    <!-- 顶部信息栏 -->
    <div class="level-header">
      <el-page-header @back="router.push('/training')" :title="chain?.name || '关卡模式'">
        <template #content>
          <div class="header-info">
            <el-tag :type="getDifficultyType(chain?.difficulty || 'beginner')">
              {{ getDifficultyLabel(chain?.difficulty || 'beginner') }}
            </el-tag>
            <span class="category">{{ chain?.category }}</span>
            <span class="time">⏱️ {{ chain?.estimatedTime }}</span>
          </div>
        </template>
      </el-page-header>

      <!-- 进度统计 -->
      <div class="progress-stats">
        <div class="stat-item">
          <div class="stat-icon">🎯</div>
          <div class="stat-info">
            <div class="stat-label">已完成关卡</div>
            <div class="stat-value">{{ completedLevels }}/{{ totalLevels }}</div>
          </div>
        </div>
        <div class="stat-item">
          <div class="stat-icon">⭐</div>
          <div class="stat-info">
            <div class="stat-label">获得星星</div>
            <div class="stat-value">{{ totalStars }}/{{ totalLevels * 3 }}</div>
          </div>
        </div>
        <div class="stat-item">
          <div class="stat-icon">🏆</div>
          <div class="stat-info">
            <div class="stat-label">完成度</div>
            <div class="stat-value">{{ completionRate }}%</div>
          </div>
        </div>
      </div>

      <!-- 进度条 -->
      <el-progress 
        :percentage="completionRate" 
        :color="progressColor"
        :stroke-width="8"
        class="progress-bar"
      />
    </div>

    <!-- 关卡地图 -->
    <div class="level-map">
      <div class="map-container">
        <div 
          v-for="(level, index) in levels" 
          :key="level.id"
          class="level-wrapper"
          :style="getLevelPosition(index)"
        >
          <!-- 连接线 -->
          <div 
            v-if="index < levels.length - 1"
            class="level-connector"
            :class="{ 'completed': level.isCompleted }"
          ></div>

          <!-- 关卡卡片 -->
          <div 
            class="level-card"
            :class="[
              level.isLocked ? 'status-locked' : (level.isCompleted ? 'status-completed' : 'status-available'),
              { 'current': currentLevel === index }
            ]"
            @click="handleLevelClick(level, index)"
          >
            <!-- 锁定图标 -->
            <div v-if="level.isLocked" class="lock-icon">
              <el-icon :size="32"><Lock /></el-icon>
            </div>

            <!-- 关卡内容 -->
            <div v-else class="level-content">
              <div class="level-number">
                <span class="level-label">关卡</span>
                <span class="level-num">{{ level.levelNumber }}</span>
              </div>

              <h4 class="level-title">{{ level.name }}</h4>

              <!-- 星级显示 -->
              <div class="level-stars">
                <el-icon 
                  v-for="star in 3" 
                  :key="star"
                  :class="{ 'earned': star <= (level.stars || 0) }"
                  :size="16"
                >
                  <StarFilled v-if="star <= (level.stars || 0)" />
                  <Star v-else />
                </el-icon>
              </div>

              <!-- 状态标识 -->
              <div class="level-status-badge">
                <el-tag 
                  v-if="level.isCompleted" 
                  type="success" 
                  size="small"
                  effect="dark"
                >
                  ✓ 已完成
                </el-tag>
                <el-tag 
                  v-else-if="!level.isLocked" 
                  type="primary" 
                  size="small"
                >
                  可挑战
                </el-tag>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 关卡详情对话框 -->
    <el-dialog
      v-model="showLevelDialog"
      :title="`关卡 ${selectedLevel?.levelNumber}: ${selectedLevel?.name}`"
      width="700px"
    >
      <div v-if="selectedLevel" class="level-dialog-content">
        <!-- 学习模式标识 -->
        <el-alert
          title="🎮 互动式关卡学习"
          type="success"
          :closable="false"
          style="margin-bottom: 20px;"
        >
          <template #default>
            <p>本关卡采用全新的互动式学习模式，包含理论讲解、示例对比、动手练习等环节，让你在实践中掌握知识！</p>
          </template>
        </el-alert>

        <!-- 关卡信息 -->
        <div class="level-info">
          <h3>🎯 关卡目标</h3>
          <p>{{ selectedLevel.objective }}</p>
        </div>

        <div class="level-description">
          <h3>📝 任务描述</h3>
          <p>{{ selectedLevel.description }}</p>
        </div>

        <div v-if="selectedLevel.requirements" class="level-requirements">
          <h3>✅ 完成条件</h3>
          <ul>
            <li v-for="(req, idx) in selectedLevel.requirements" :key="idx">
              {{ req }}
            </li>
          </ul>
        </div>

        <div class="level-rewards">
          <h3>🎁 通关奖励</h3>
          <div class="rewards-list">
            <div class="reward-item">
              <el-icon><Medal /></el-icon>
              <span>解锁下一关卡</span>
            </div>
            <div class="reward-item">
              <el-icon><Star /></el-icon>
              <span>获得1-3颗星星</span>
            </div>
            <div class="reward-item" v-if="selectedLevelIndex === levels.length - 1">
              <el-icon><Trophy /></el-icon>
              <span>完成本训练营</span>
            </div>
          </div>
        </div>

        <div v-if="selectedLevel.isCompleted" class="level-history">
          <h3>📊 历史成绩</h3>
          <div class="history-item">
            <span>最佳成绩:</span>
            <div class="stars">
              <el-icon v-for="star in (selectedLevel.stars || 0)" :key="star" :size="16">
                <StarFilled />
              </el-icon>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <el-button @click="showLevelDialog = false">取消</el-button>
        <el-button 
          v-if="selectedLevel?.isCompleted"
          @click="handleRetry"
        >
          🔄 重新挑战
        </el-button>
        <el-button 
          v-if="!selectedLevel?.isLocked"
          type="primary" 
          @click="handleStartLevel"
        >
          {{ selectedLevel?.isCompleted ? '继续学习' : '开始挑战' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 关卡学习对话框 -->
    <el-dialog
      v-model="showLearningMode"
      :title="`关卡 ${selectedLevelIndex + 1}: ${currentLevelData?.name}`"
      width="90%"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      @close="handleCloseLearning"
    >
      <LevelDetail
        v-if="currentLevelData"
        :level="currentLevelData"
        :chain="chain"
        @complete="handleLevelComplete"
        @close="handleCloseLearning"
      />
    </el-dialog>

    <!-- 完成关卡庆祝对话框 -->
    <el-dialog
      v-model="showCompleteDialog"
      title="🎉 恭喜通关！"
      width="500px"
      :show-close="false"
      class="complete-dialog"
    >
      <div class="complete-content">
        <div class="complete-animation">
          <el-icon :size="80" color="#67C23A"><SuccessFilled /></el-icon>
        </div>

        <h2>关卡 {{ completedLevelIndex + 1 }} 完成！</h2>

        <div class="earned-stars">
          <div class="stars-label">获得星星</div>
          <div class="stars-display">
            <el-icon 
              v-for="star in 3" 
              :key="star"
              :class="{ 'earned': star <= earnedStars }"
              :size="40"
              class="star-icon"
            >
              <StarFilled />
            </el-icon>
          </div>
        </div>

        <div class="complete-message">
          <p v-if="earnedStars === 3">🌟 完美！你完全掌握了这个关卡的知识点！</p>
          <p v-else-if="earnedStars === 2">👍 很好！再接再厉，可以冲击满星！</p>
          <p v-else>💪 不错！继续努力，你会做得更好！</p>
        </div>

        <div class="unlocked-message" v-if="completedLevelIndex < levels.length - 1">
          <el-icon><Unlock /></el-icon>
          <span>已解锁下一关卡</span>
        </div>
      </div>

      <template #footer>
        <el-button @click="handleNextLevel" v-if="completedLevelIndex < levels.length - 1" type="primary">
          继续下一关 →
        </el-button>
        <el-button @click="showCompleteDialog = false">
          返回地图
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import {
  Lock, Star, StarFilled, Medal, Trophy, SuccessFilled, Unlock
} from '@element-plus/icons-vue';
import { taskChains } from '@/data/mockTrainingData';

import LevelDetail from './components/LevelDetail.vue';

const router = useRouter();
const route = useRoute();

// 数据
const chainId = ref(route.params.chainId);
const chain = ref(null);
const levels = ref([]);
const showLevelDialog = ref(false);
const showCompleteDialog = ref(false);
const selectedLevel = ref(null);
const selectedLevelIndex = ref(0);
const currentLevel = ref(0);
const completedLevelIndex = ref(0);
const earnedStars = ref(0);
const showLearningMode = ref(false);
const currentLevelData = ref(null);

// 计算属性
const totalLevels = computed(() => levels.value.length);
const completedLevels = computed(() => 
  levels.value.filter(l => l.isCompleted).length
);
const totalStars = computed(() => 
  levels.value.reduce((sum, l) => sum + (l.stars || 0), 0)
);
const completionRate = computed(() => 
  totalLevels.value > 0 
    ? Math.round((completedLevels.value / totalLevels.value) * 100)
    : 0
);
const progressColor = computed(() => {
  const rate = completionRate.value;
  if (rate === 100) return '#67C23A';
  if (rate >= 70) return '#409EFF';
  if (rate >= 40) return '#E6A23C';
  return '#F56C6C';
});

// 初始化
const initLevelMode = () => {
  // 获取任务链
  chain.value = taskChains.find(c => c.id === chainId.value) || null;
  
  if (!chain.value) {
    ElMessage.error('任务链不存在');
    router.back();
    return;
  }

  // 直接使用任务链中的关卡列表
  levels.value = chain.value.levels;

  // 更新当前关卡
  const firstIncomplete = levels.value.findIndex(l => !l.isCompleted && !l.isLocked);
  currentLevel.value = firstIncomplete !== -1 ? firstIncomplete : levels.value.length - 1;
};

// 获取任务进度
const getTaskProgress = (taskId) => {
  try {
    const progressData = localStorage.getItem('taskProgress');
    if (!progressData) return null;
    
    const allProgress = JSON.parse(progressData);
    return allProgress[taskId] || null;
  } catch (error) {
    return null;
  }
};

// 保存任务进度
const saveTaskProgress = (taskId, data) => {
  try {
    const progressData = localStorage.getItem('taskProgress') || '{}';
    const allProgress = JSON.parse(progressData);
    allProgress[taskId] = {
      ...allProgress[taskId],
      ...data,
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem('taskProgress', JSON.stringify(allProgress));
  } catch (error) {
    console.error('保存进度失败:', error);
  }
};

// 关卡位置计算（蛇形布局）
const getLevelPosition = (index) => {
  const row = Math.floor(index / 3);
  const col = index % 3;
  
  // 奇数行反向排列
  const actualCol = row % 2 === 0 ? col : 2 - col;
  
  return {
    gridRow: row + 1,
    gridColumn: actualCol + 1
  };
};

// 难度类型
const getDifficultyType = (difficulty) => {
  const map = {
    beginner: 'success',
    intermediate: 'warning',
    advanced: 'danger'
  };
  return map[difficulty] || 'info';
};

const getDifficultyLabel = (difficulty) => {
  const map = {
    beginner: '入门',
    intermediate: '进阶',
    advanced: '高级'
  };
  return map[difficulty] || difficulty;
};

// 点击关卡
const handleLevelClick = (level, index) => {
  if (level.isLocked) {
    ElMessage.info('请先完成前面的关卡');
    return;
  }
  
  selectedLevel.value = level;
  selectedLevelIndex.value = index;
  showLevelDialog.value = true;
};

// 开始关卡
const handleStartLevel = () => {
  if (!selectedLevel.value) return;
  
  // 使用新的关卡详情组件
  currentLevelData.value = selectedLevel.value;
  showLearningMode.value = true;
  showLevelDialog.value = false;
};

// 关闭学习模式
const handleCloseLearning = () => {
  showLearningMode.value = false;
  currentLevelData.value = null;
};

// 重试关卡
const handleRetry = () => {
  handleStartLevel();
};

// 完成关卡
const handleLevelComplete = (result) => {
  if (!chain.value || !selectedLevel.value) return;
  
  const levelIndex = selectedLevelIndex.value;
  
  // 更新关卡状态
  levels.value[levelIndex].isCompleted = true;
  levels.value[levelIndex].stars = result.stars || 1;
  levels.value[levelIndex].isPerfect = result.stars === 3;
  
  // 解锁下一关
  if (levelIndex < levels.value.length - 1) {
    levels.value[levelIndex + 1].isLocked = false;
  }
  
  // 保存进度到localStorage
  saveTaskProgress(selectedLevel.value.id, {
    status: 'completed',
    stars: result.stars,
    completedAt: new Date().toISOString()
  });
  
  // 显示完成对话框
  completedLevelIndex.value = levelIndex;
  earnedStars.value = result.stars;
  showLearningMode.value = false;
  showCompleteDialog.value = true;
  
  ElMessage.success('关卡完成！');
};

// 下一关卡
const handleNextLevel = () => {
  showCompleteDialog.value = false;
  if (completedLevelIndex.value < levels.value.length - 1) {
    const nextLevel = levels.value[completedLevelIndex.value + 1];
    selectedLevel.value = nextLevel;
    selectedLevelIndex.value = completedLevelIndex.value + 1;
    handleStartLevel();
  }
};

onMounted(() => {
  initLevelMode();
});
</script>

<style scoped>
.level-mode {
  padding: 24px;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

/* 头部 */
.level-header {
  background: white;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.header-info {
  display: flex;
  gap: 12px;
  align-items: center;
}

.category {
  font-weight: 500;
  color: var(--el-text-color-regular);
}

.time {
  color: var(--el-text-color-secondary);
}

/* 进度统计 */
.progress-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-top: 24px;
  margin-bottom: 16px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: var(--el-fill-color-light);
  border-radius: 12px;
}

.stat-icon {
  font-size: 36px;
  width: 56px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border-radius: 12px;
}

.stat-info {
  flex: 1;
}

.stat-label {
  font-size: 13px;
  color: var(--el-text-color-secondary);
  margin-bottom: 4px;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.progress-bar {
  margin-top: 16px;
}

/* 关卡地图 */
.level-map {
  background: white;
  border-radius: 16px;
  padding: 40px;
  min-height: 600px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.map-container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 60px 40px;
  max-width: 1000px;
  margin: 0 auto;
}

.level-wrapper {
  position: relative;
  display: flex;
  justify-content: center;
}

/* 连接线 */
.level-connector {
  position: absolute;
  top: 50%;
  left: 100%;
  width: 40px;
  height: 4px;
  background: #dcdfe6;
  transform: translateY(-50%);
  z-index: 1;
}

.level-connector.completed {
  background: linear-gradient(90deg, #67C23A, #85CE61);
}

/* 奇数行的连接线方向 */
.level-wrapper:nth-child(3n-1) .level-connector,
.level-wrapper:nth-child(3n) .level-connector {
  left: auto;
  right: 100%;
}

/* 关卡卡片 */
.level-card {
  width: 180px;
  height: 220px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  cursor: pointer;
  border: 3px solid transparent;
  position: relative;
  z-index: 2;
}

.level-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

/* 锁定状态 */
.level-card.status-locked {
  background: #f5f7fa;
  cursor: not-allowed;
  opacity: 0.6;
}

.level-card.status-locked:hover {
  transform: none;
}

.lock-icon {
  color: #909399;
}

/* 可用状态 */
.level-card.status-available {
  border-color: #409EFF;
  background: linear-gradient(135deg, #ecf5ff 0%, #ffffff 100%);
}

.level-card.status-available:hover {
  border-color: #66b1ff;
  box-shadow: 0 8px 24px rgba(64, 158, 255, 0.3);
}

/* 已完成状态 */
.level-card.status-completed {
  border-color: #67C23A;
  background: linear-gradient(135deg, #f0f9ff 0%, #ffffff 100%);
}

.level-card.status-completed:hover {
  border-color: #85CE61;
  box-shadow: 0 8px 24px rgba(103, 194, 58, 0.3);
}

/* 当前关卡高亮 */
.level-card.current {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1), 0 0 0 0 rgba(64, 158, 255, 0.4);
  }
  50% {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1), 0 0 0 10px rgba(64, 158, 255, 0);
  }
}

/* 关卡内容 */
.level-content {
  width: 100%;
  height: 100%;
  padding: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
}

.level-number {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 8px;
}

.level-label {
  font-size: 11px;
  color: var(--el-text-color-secondary);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.level-num {
  font-size: 32px;
  font-weight: 700;
  color: var(--el-color-primary);
  line-height: 1;
}

.level-title {
  font-size: 14px;
  font-weight: 600;
  text-align: center;
  margin: 8px 0;
  color: var(--el-text-color-primary);
  line-height: 1.4;
  flex: 1;
  display: flex;
  align-items: center;
}

.level-difficulty {
  margin: 8px 0;
}

.level-stars {
  display: flex;
  gap: 4px;
  margin: 8px 0;
}

.level-stars .el-icon {
  color: #dcdfe6;
  transition: color 0.3s;
}

.level-stars .el-icon.earned {
  color: #F7BA2A;
}

.level-status-badge {
  width: 100%;
  text-align: center;
}

/* 对话框内容 */
.level-dialog-content {
  padding: 8px 0;
}

.level-dialog-content h3 {
  font-size: 16px;
  margin: 20px 0 12px;
  color: var(--el-text-color-primary);
}

.level-dialog-content ul {
  margin: 0;
  padding-left: 20px;
  line-height: 1.8;
}

.level-dialog-content p {
  line-height: 1.8;
  color: var(--el-text-color-regular);
}

.rewards-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.reward-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: var(--el-fill-color-light);
  border-radius: 8px;
}

.reward-item .el-icon {
  font-size: 24px;
  color: var(--el-color-warning);
}

.history-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: var(--el-fill-color-light);
  border-radius: 8px;
}

.history-item .stars {
  display: flex;
  gap: 4px;
}

.history-item .el-icon {
  color: #F7BA2A;
}

/* 完成对话框 */
.complete-content {
  text-align: center;
  padding: 20px;
}

.complete-animation {
  margin-bottom: 24px;
  animation: bounceIn 0.6s;
}

@keyframes bounceIn {
  0% {
    transform: scale(0);
    opacity: 0;
  }
  50% {
    transform: scale(1.1);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.complete-content h2 {
  font-size: 24px;
  margin: 16px 0;
  color: var(--el-text-color-primary);
}

.earned-stars {
  margin: 32px 0;
}

.stars-label {
  font-size: 14px;
  color: var(--el-text-color-secondary);
  margin-bottom: 16px;
}

.stars-display {
  display: flex;
  justify-content: center;
  gap: 12px;
}

.star-icon {
  color: #dcdfe6;
  transition: all 0.3s;
}

.star-icon.earned {
  color: #F7BA2A;
  animation: starPop 0.4s ease-out;
}

@keyframes starPop {
  0% {
    transform: scale(0) rotate(0deg);
  }
  50% {
    transform: scale(1.3) rotate(180deg);
  }
  100% {
    transform: scale(1) rotate(360deg);
  }
}

.complete-message {
  margin: 24px 0;
  font-size: 16px;
  color: var(--el-text-color-regular);
}

.unlocked-message {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  background: var(--el-color-success-light-9);
  border-radius: 8px;
  color: var(--el-color-success);
  font-weight: 500;
}

/* 响应式 */
@media (max-width: 768px) {
  .map-container {
    grid-template-columns: 1fr;
    gap: 40px;
  }
  
  .level-connector {
    display: none;
  }
  
  .progress-stats {
    grid-template-columns: 1fr;
  }
}
</style>
