import 'element-plus/dist/index.css';
import './styles/global.css';
import './styles/theme.css';

// 导入 Pinia 状态管理实例
import pinia from "@/stores/init"
// 导入认证状态管理仓库
import { useAuthStore } from "@/stores/auth";

// 从 Vue 包中导入创建应用实例的方法
import { createApp } from 'vue';

// 导入应用的根组件
import App from './App.vue';

// 导入 Element Plus UI 组件库
import ElementPlus from 'element-plus';
// 导入element-icon
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

// 导入 Vue 路由实例，用于管理前端路由
import router from './router';

// 创建 Vue 应用实例，传入根组件 App
const app = createApp(App);


// Global error handler to suppress Element Plus internal errors
app.config.errorHandler = (err, instance, info) => {
  // Suppress parentNode errors from Element Plus transitions
  if (err.message && err.message.includes('parentNode')) {
    console.warn('Element Plus transition warning (suppressed):', err.message);
    return;
  }
  // Log other errors normally
  console.error('Vue error:', err, info);
};

// Suppress Vue warnings for specific cases
app.config.warnHandler = (msg, instance, trace) => {
  // Suppress slot warnings from Element Plus
  if (msg.includes('Slot "default" invoked outside')) {
    return;
  }
  console.warn('Vue warning:', msg, trace);
};

// 使用 Pinia 状态管理
app.use(pinia)
// 使用 Vue 路由
app.use(router);
// 使用 Element Plus 组件库
app.use(ElementPlus);
// 注册所有图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

// 挂载 Vue 应用到 id 为 #app 的 DOM 元素上
app.mount('#app');

window.addEventListener("message", function (e) {
  if (!e.data) return;
  // 智谱相关
  const data = e.data
  if (!data || typeof data !== 'object') return

  const { type } = data
  if (!type) return

  if (type == 'zp-platform') {
    console.log('收到来自父窗口的 zp-platform 消息:', data)
    useAuthStore().setTframeMeessage(data)
    if(data.tab == 1){
      // 我创建的
      router.push('/registry')
    }else{
      // 广场
      router.push('/promptSquare')
    }
  }
});