import { createApp } from 'vue';
import { createPinia } from 'pinia';
import ElementPlus from 'element-plus';

import App from './App.vue';
import router from './router';

import 'element-plus/dist/index.css';
import './styles/global.css';
import './styles/theme.css';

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

app.use(createPinia());
app.use(router);
app.use(ElementPlus);

app.mount('#app');
