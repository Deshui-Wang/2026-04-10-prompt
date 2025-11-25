<template>
  <div class="training-modes-header">
    <div class="header-bar">
      <div class="header-left">
        <h2>🎮 提示词演练台</h2>
        <el-text type="info">针对复杂任务的 Prompt 演练、诊断与多场景沙盒</el-text>
      </div>
   </div>

    <div class="mode-switch">
      <div
        v-for="mode in modes"
        :key="mode.value"
        class="mode-card"
        :class="{ active: modelValue === mode.value }"
        @click="selectMode(mode.value)"
      >
        <div class="mode-icon">
          <el-icon v-if="mode.icon">
            <component :is="mode.icon" />
          </el-icon>
          <span v-else>{{ mode.emoji }}</span>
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
  </div>
</template>

<script setup>
const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  modes: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(['update:modelValue']);

const selectMode = (value) => {
  if (value === props.modelValue) return;
  emit('update:modelValue', value);
};
</script>

<style scoped>
.training-modes-header {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 4px 0 8px;
}

.header-bar {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.header-left h2 {
  margin: 0 0 4px;
  font-size: 24px;
  color: #303133;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mode-switch {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
}

.mode-card {
  position: relative;
  display: flex;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid #ebeef5;
  background-color: #fff;
  cursor: pointer;
  transition: all 0.2s ease;
}

.mode-card:hover {
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.08);
  transform: translateY(-1px);
}

.mode-card.active {
  border-color: #409eff;
  background: linear-gradient(135deg, #f5f9ff, #ffffff);
  box-shadow: 0 0 0 1px rgba(64, 158, 255, 0.2);
}

.mode-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #409eff;
  font-size: 18px;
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
  right: 12px;
  top: 10px;
}
</style>

