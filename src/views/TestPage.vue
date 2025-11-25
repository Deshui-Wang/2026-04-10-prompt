<template>
  <div style="padding: 40px; background: white; min-height: 80vh;">
    <h1>✅ 测试页面</h1>
    <p>如果你能看到这个页面，说明路由工作正常。</p>
    <el-alert
      title="路由测试成功"
      type="success"
      description="Vue Router 和基本渲染功能正常"
      :closable="false"
      show-icon
    />
    <div style="margin-top: 20px;">
      <p><strong>当前路径：</strong> {{ route.path }}</p>
      <p><strong>当前时间：</strong> {{ currentTime }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const currentTime = ref(new Date().toLocaleString());

console.log('TestPage 组件已加载', route.path);
</script>
