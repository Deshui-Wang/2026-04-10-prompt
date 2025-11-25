<template>
  <div class="prompt-debugger">
    <!-- 顶部导航栏 -->
    <div class="debugger-header">
      <div class="header-left">
        <h2>🔧 提示词调试台</h2>
        <el-text type="info">针对复杂任务的 Prompt 对比、诊断与多模态调试环境</el-text>
      </div>
    </div>

    <!-- 调试模式切换 -->
    <div class="mode-switch">
      <div
        v-for="mode in debugModes"
        :key="mode.value"
        class="mode-card"
        :class="{ active: debugMode === mode.value }"
        @click="debugMode = mode.value"
      >
        <div class="mode-icon">
          <el-icon v-if="mode.icon">
            <component :is="mode.icon" />
          </el-icon>
        </div>
        <div class="mode-content">
          <div class="mode-title">{{ mode.label }}</div>
          <div class="mode-desc">{{ mode.description }}</div>
        </div>
        <el-tag
          v-if="mode.badge"
          size="small"
          :type="mode.badgeType || 'info'"
          class="mode-badge"
        >
          {{ mode.badge }}
        </el-tag>
      </div>
    </div>

    <!-- 模式内容区域 -->
    <div class="debugger-body">
      <!-- 文本理解模式 -->
      <TextDebugger v-if="debugMode === 'text'" />

      <!-- 视觉理解模式 -->
      <VisionDebugger v-else-if="debugMode === 'vision'" />

      <!-- 多轮对话模式 -->
      <MultiTurnDebugger v-else-if="debugMode === 'multi-turn'" />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { Document, PictureRounded, ChatLineRound } from '@element-plus/icons-vue';
import TextDebugger from './components/TextDebugger.vue';
import VisionDebugger from './components/VisionDebugger.vue';
import MultiTurnDebugger from './components/MultiTurnDebugger.vue';

// 调试模式
const debugMode = ref('text');
const debugModes = [
  {
    label: '文本理解调试',
    value: 'text',
    icon: Document,
    description: '针对说明文、指令型 Prompt 的逐步拆解与输出对比',
    badge: '核心',
    badgeType: 'success'
  },
  {
    label: '视觉理解调试',
    value: 'vision',
    icon: PictureRounded,
    description: '图像 + 文本联合输入，检查模型对视觉线索的理解',
    badge: '多模态',
    badgeType: 'warning'
  },
  {
    label: '多轮对话调试',
    value: 'multi-turn',
    icon: ChatLineRound,
    description: '还原真实对话场景，观察 Prompt 在长对话中的鲁棒性',
    badge: '进阶',
    badgeType: 'info'
  }
];
</script>

<style scoped>
.prompt-debugger {
  padding: 20px;
  min-height: calc(100vh - 70px);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.debugger-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.header-left h2 {
  margin: 0 0 4px;
  font-size: 24px;
  color: #303133;
}

.mode-switch {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.mode-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid #ebeef5;
  background-color: #ffffff;
  cursor: pointer;
  transition: all 0.2s ease;
}

.mode-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
  transform: translateY(-1px);
}

.mode-card.active {
  border-color: #409eff;
  box-shadow: 0 0 0 1px rgba(64, 158, 255, 0.25);
  background: linear-gradient(135deg, #f0f7ff, #ffffff);
}

.mode-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  color: #409eff;
  font-size: 20px;
}

.mode-card.active .mode-icon {
  background: #ecf5ff;
}

.mode-content {
  flex: 1;
  min-width: 0;
}

.mode-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 2px;
}

.mode-desc {
  font-size: 12px;
  color: #909399;
  line-height: 1.4;
}

.mode-badge {
  position: absolute;
  right: 10px;
  top: 10px;
}

.debugger-body {
  margin-top: 8px;
}
</style>
