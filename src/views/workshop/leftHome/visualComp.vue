<template>
  <div class="tab-section">
    <!-- Tab 切换 -->
    <el-tabs v-model="activeTab">
      <el-tab-pane label="按框架" name="framework">
        <div class="framework-content">
          视觉理解--按框架
        </div>
      </el-tab-pane>
      <el-tab-pane label="按示例" name="example">
        <div class="examples-section">
          视觉理解--按示例
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { ElMessage } from "element-plus";

const emit = defineEmits(["select-example", "select-framework"]);

// Tab 状态
const activeTab = ref("framework");


</script>

<style scoped>
/* Tab 区域 */
.tab-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.tab-section :deep(.el-tabs) {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.tab-section :deep(.el-tabs__content) {
  flex: 1;
  min-height: 0;
  height: 100%;
  overflow: hidden;
}

.tab-section :deep(.el-tab-pane) {
  height: 100%;
  overflow: hidden;
}

.tab-section :deep(.el-tabs__header) {
  margin: 0 16px 12px;
  flex-shrink: 0;
}

.tab-section :deep(.el-tabs__item) {
  font-size: 15px;
  font-weight: 500;
  padding: 0 20px;
}

/* 框架内容区域 */
.framework-content {
  display: flex;
  flex-direction: column;
}

/* 示例卡片区域 */
.examples-section {
  display: flex;
  flex-direction: column;
}
</style>
