<template>
  <el-card class="left-home-card" shadow="hover">
    <div class="left-home-container">
      <!-- 标题 -->
      <div class="section-header">
        <h3 class="section-title">操作参照</h3>
      </div>


      <text-comp v-if="taskType === 'text'" @select-framework="onSelectFramework" @select-example="onSelectExample" />
      <visual-comp v-if="taskType === 'visual'" @select-framework="onSelectFramework" @select-example="onSelectExample" />
      <dialogue-comp v-if="taskType === 'dialogue'" @select-scenario="onSelectScenario" />

    </div>
  </el-card>
</template>

<script setup>
import { ref, computed } from "vue";
import TextComp from './textComp.vue';
import VisualComp from './visualComp.vue';
import DialogueComp from './dialogueComp.vue';

const emit = defineEmits(["select-example", "select-framework", "select-scenario"]);
const props = defineProps({
  taskType: {
    type: String,
    required: true
  }
});

const onSelectFramework = (payload) => emit('select-framework', payload);
const onSelectExample = (payload) => emit('select-example', payload);
const onSelectScenario = (payload) => emit('select-scenario', payload);

</script>

<style scoped>
/* 左侧区域外框卡片 */
.left-home-card {
  height: 100%;
  border-radius: 16px;
  overflow: auto;
  display: flex;
  flex-direction: column;
}

.left-home-card :deep(.el-card__body) {
  padding: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: auto;
}

.left-home-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 标题区域 */
.section-header {
  flex-shrink: 0;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0;
  padding: 16px;
}

</style>

