<template>
  <div class="training-toolbar">
    <el-card shadow="hover">
      <template #header>
        <div class="toolbar-header">
          <el-icon><Connection /></el-icon>
          <span>训练闭环工具</span>
          <el-tooltip content="点击快捷按钮，在工坊、调试、评估之间快速切换">
            <el-icon class="help-icon"><QuestionFilled /></el-icon>
          </el-tooltip>
        </div>
      </template>

      <div class="toolbar-actions">
        <!-- 工坊编辑 -->
        <el-button
          class="action-btn"
          size="large"
          @click="goToWorkshop"
          :icon="Tools"
        >
          <div class="btn-content">
            <div class="btn-title">工坊编辑</div>
            <div class="btn-desc">创建和优化提示词</div>
          </div>
        </el-button>

        <el-icon class="arrow-icon"><DArrowRight /></el-icon>

        <!-- 调试测试 -->
        <el-button
          class="action-btn"
          size="large"
          @click="goToDebug"
          :icon="MagicStick"
          type="primary"
        >
          <div class="btn-content">
            <div class="btn-title">调试测试</div>
            <div class="btn-desc">测试提示词效果</div>
          </div>
        </el-button>

        <el-icon class="arrow-icon"><DArrowRight /></el-icon>

        <!-- 评估验证 -->
        <el-button
          class="action-btn"
          size="large"
          @click="goToEvaluation"
          :icon="TrendCharts"
          type="success"
        >
          <div class="btn-content">
            <div class="btn-title">评估验证</div>
            <div class="btn-desc">评估提示词质量</div>
          </div>
        </el-button>

        <el-icon class="arrow-icon"><DArrowRight /></el-icon>

        <!-- 返回训练 -->
        <el-button
          class="action-btn"
          size="large"
          @click="backToTraining"
          :icon="Reading"
          type="warning"
        >
          <div class="btn-content">
            <div class="btn-title">返回训练</div>
            <div class="btn-desc">继续学习任务</div>
          </div>
        </el-button>
      </div>

      <!-- 当前状态提示 -->
      <div class="status-tips" v-if="currentPrompt">
        <el-alert
          title="提示"
          type="info"
          :closable="false"
          show-icon
        >
          <template #default>
            <p>当前正在训练：<strong>{{ taskName }}</strong></p>
            <p v-if="currentPrompt">已保存的提示词长度：{{ currentPrompt.length }} 字符</p>
          </template>
        </el-alert>
      </div>

      <!-- 快捷操作提示 -->
      <div class="quick-tips">
        <el-tag effect="plain" size="small">💡 工坊→调试→评估→训练，形成完整学习闭环</el-tag>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import {
  Tools, MagicStick, TrendCharts, Reading, Connection,
  QuestionFilled, DArrowRight
} from '@element-plus/icons-vue';

const props = defineProps({
  taskName: {
    type: String,
    default: '当前任务'
  },
  currentPrompt: {
    type: String,
    default: ''
  },
  taskId: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['navigate']);
const router = useRouter();

// 跳转到工坊
const goToWorkshop = () => {
  // 保存当前上下文
  const context = {
    from: 'training',
    taskId: props.taskId,
    taskName: props.taskName,
    prompt: props.currentPrompt
  };
  
  sessionStorage.setItem('trainingContext', JSON.stringify(context));
  
  ElMessage.success('正在跳转到工坊...');
  router.push({
    path: '/workshop',
    query: { from: 'training', taskId: props.taskId }
  });
  
  emit('navigate', 'workshop');
};

// 跳转到调试
const goToDebug = () => {
  if (!props.currentPrompt) {
    ElMessage.warning('请先在工坊中创建提示词');
    return;
  }
  
  const context = {
    from: 'training',
    taskId: props.taskId,
    taskName: props.taskName,
    prompt: props.currentPrompt
  };
  
  sessionStorage.setItem('trainingContext', JSON.stringify(context));
  
  ElMessage.success('正在跳转到调试...');
  router.push({
    path: '/debug',
    query: { from: 'training', taskId: props.taskId }
  });
  
  emit('navigate', 'debug');
};

// 跳转到评估
const goToEvaluation = () => {
  if (!props.currentPrompt) {
    ElMessage.warning('请先在工坊中创建提示词');
    return;
  }
  
  const context = {
    from: 'training',
    taskId: props.taskId,
    taskName: props.taskName,
    prompt: props.currentPrompt
  };
  
  sessionStorage.setItem('trainingContext', JSON.stringify(context));
  
  ElMessage.success('正在跳转到评估...');
  router.push({
    path: '/evaluation',
    query: { from: 'training', taskId: props.taskId }
  });
  
  emit('navigate', 'evaluation');
};

// 返回训练
const backToTraining = () => {
  ElMessage.info('继续训练任务');
  emit('navigate', 'training');
};
</script>

<style scoped>
.training-toolbar {
  margin-bottom: 20px;
}

.toolbar-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
}

.help-icon {
  margin-left: auto;
  color: #909399;
  cursor: help;
}

.toolbar-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
}

.action-btn {
  flex: 1;
  height: auto;
  padding: 16px 12px;
  border-radius: 8px;
  transition: all 0.3s;
}

.action-btn:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.btn-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.btn-title {
  font-size: 14px;
  font-weight: 600;
}

.btn-desc {
  font-size: 12px;
  opacity: 0.8;
}

.arrow-icon {
  font-size: 24px;
  color: #409eff;
  flex-shrink: 0;
  animation: slide 1.5s ease-in-out infinite;
}

@keyframes slide {
  0%, 100% {
    transform: translateX(0);
    opacity: 0.5;
  }
  50% {
    transform: translateX(8px);
    opacity: 1;
  }
}

.status-tips {
  margin-bottom: 12px;
}

.status-tips :deep(.el-alert__description) p {
  margin: 4px 0;
}

.quick-tips {
  text-align: center;
  padding-top: 12px;
  border-top: 1px dashed #dcdfe6;
}

@media (max-width: 768px) {
  .toolbar-actions {
    flex-direction: column;
  }
  
  .arrow-icon {
    transform: rotate(90deg);
  }
  
  .action-btn {
    width: 100%;
  }
}
</style>
