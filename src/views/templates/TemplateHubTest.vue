<template>
  <div class="template-hub">
    <h2>提示词模板库测试</h2>
    <p>如果你能看到这段文字，说明Vue组件可以渲染</p>
    
    <el-button type="primary">测试按钮</el-button>
    
    <div v-if="testData.length > 0">
      <p>数据加载成功：{{ testData.length }} 个模板</p>
    </div>
    <div v-else>
      <p>没有数据</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const testData = ref([1, 2, 3]);

console.log('TemplateHub组件已加载');
</script>

<style scoped>
.template-hub {
  padding: 20px;
}
</style>
