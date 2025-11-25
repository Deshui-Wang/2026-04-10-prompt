<template>
  <div class="app-shell">
    <div class="app-body">
      <aside class="sidebar">
        <!-- Logo区域 -->
        <div class="sidebar-header">
          <div class="logo-container">
            <div class="logo-icon">
              <img
                class="logo-image"
                src="/user/logo.png"
                alt="Prompt-U logo"
              />
            </div>
            <div class="logo-text">
              <div class="logo-title">Prompt-U</div>
              <div class="logo-subtitle">提示词工程实训平台</div>
            </div>
          </div>
        </div>

        <!-- 导航菜单 -->
        <el-menu
          :default-active="route.path"
          class="app-menu"
          router
          :unique-opened="true"
          @select="handleMenuSelect"
        >
          <el-menu-item index="/home" class="menu-item-custom">
            <template #title>
              <div class="menu-item-content">
                <div class="menu-icon">
                  <el-icon><Promotion /></el-icon>
                </div>
                <span class="menu-text">工作台</span>
              </div>
            </template>
          </el-menu-item>

          <el-menu-item index="/prompt-training" class="menu-item-custom">
            <template #title>
              <div class="menu-item-content">
                <div class="menu-icon">
                  <el-icon><EditPen /></el-icon>
                </div>
                <span class="menu-text">提示词训练</span>
              </div>
            </template>
          </el-menu-item>

          <el-menu-item index="/registry" class="menu-item-custom">
            <template #title>
              <div class="menu-item-content">
                <div class="menu-icon">
                  <el-icon><Collection /></el-icon>
                </div>
                <span class="menu-text">资产库</span>
              </div>
            </template>
          </el-menu-item>

          <!--
          <el-menu-item index="/workshop" class="menu-item-custom">
            <template #title>
              <div class="menu-item-content">
                <div class="menu-icon">
                  <el-icon><Tools /></el-icon>
                </div>
                <span class="menu-text">提示词实验</span>
              </div>
            </template>
          </el-menu-item>

          <el-menu-item index="/debug" class="menu-item-custom">
            <template #title>
              <div class="menu-item-content">
                <div class="menu-icon">
                  <el-icon><MagicStick /></el-icon>
                </div>
                <span class="menu-text">提示词调试</span>
              </div>
            </template>
          </el-menu-item>

          <el-menu-item index="/training" class="menu-item-custom">
            <template #title>
              <div class="menu-item-content">
                <div class="menu-icon">
                  <el-icon><Reading /></el-icon>
                </div>
                <span class="menu-text">提示词演练</span>
              </div>
            </template>
          </el-menu-item>

          <el-menu-item index="/evaluation" class="menu-item-custom">
            <template #title>
              <div class="menu-item-content">
                <div class="menu-icon">
                  <el-icon><TrendCharts /></el-icon>
                </div>
                <span class="menu-text">提示词评估</span>
              </div>
            </template>
          </el-menu-item>

          <el-menu-item index="/knowledge" class="menu-item-custom">
            <template #title>
              <div class="menu-item-content">
                <div class="menu-icon">
                  <el-icon><Document /></el-icon>
                </div>
                <span class="menu-text">交互学习中心</span>
              </div>
            </template>
          </el-menu-item>
          -->

        </el-menu>

        <!-- 底部用户信息 -->
        <div class="sidebar-footer">
          <!-- 用户信息区域 -->
          <div class="user-info-section">
            <div class="user-profile">
              <el-avatar :icon="UserFilled" :size="40" class="user-avatar" />
              <div class="user-details">
                <div class="user-name">王老师</div>
                <div class="user-role">管理员</div>
              </div>
            </div>
            
            <div class="user-actions">
            </div>
          </div>
          
          <!-- 版本信息 -->
          <div class="version-info">
            <el-icon><Star /></el-icon>
            <span>Version 2.0</span>
          </div>
        </div>
      </aside>

      <main class="content">
        <router-view v-slot="{ Component, route }">
          <transition name="fade" mode="out-in">
            <component :is="Component" :key="route.path" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  UserFilled,
  MagicStick,
  Bell,
  Tools,
  Reading,
  TrendCharts,
  Document,
  User,
  Star,
  Promotion,
  EditPen,
  Collection
} from '@element-plus/icons-vue';

const route = useRoute();
const router = useRouter();
const activeMode = ref('learning');

// 处理菜单选择事件，确保路由导航正常工作
const handleMenuSelect = (index) => {
  try {
    if (index && index !== route.path) {
      router.push(index).catch((err) => {
        // 忽略重复导航错误
        if (err.name !== 'NavigationDuplicated') {
          console.error('路由导航错误:', err);
        }
      });
    }
  } catch (error) {
    console.error('菜单点击错误:', error);
  }
};
</script>

<style scoped>
.app-shell {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  background: linear-gradient(135deg, var(--bg-primary) 0%, var(--bg-secondary) 100%);
}


/* ========== Body ========== */
.app-body {
  display: flex;
  flex: 1;
  height: 100%;
  width: 100%;
  position: relative;
}

/* ========== Sidebar ========== */
.sidebar {
  width: 260px;
  /* 浅色灰蓝紫毛玻璃效果 */
  background: linear-gradient(
    135deg,
    rgba(230, 240, 255, 0.85) 0%,
    rgba(240, 245, 255, 0.9) 50%,
    rgba(235, 242, 255, 0.85) 100%
  );
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  box-shadow: 
    0 8px 32px rgba(138, 156, 255, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.6);
  border-right: 1px solid rgba(200, 215, 255, 0.3);
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

/* 背景装饰 - 科技感光效 */
.sidebar::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(
    circle,
    rgba(180, 200, 255, 0.15) 0%,
    rgba(200, 220, 255, 0.08) 30%,
    transparent 70%
  );
  animation: rotate 25s linear infinite;
  pointer-events: none; /* 不阻止点击事件 */
}

.sidebar::after {
  content: '';
  position: absolute;
  top: -30%;
  left: -30%;
  width: 160%;
  height: 160%;
  background: radial-gradient(
    circle,
    rgba(220, 230, 255, 0.12) 0%,
    transparent 60%
  );
  animation: rotate 35s linear infinite reverse;
  pointer-events: none; /* 不阻止点击事件 */
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* Logo区域 */
.sidebar-header {
  padding: 32px 20px;
  border-bottom: 1px solid rgba(180, 200, 255, 0.2);
  position: relative;
  z-index: 1;
}

.logo-container {
  display: flex;
  align-items: center;
  gap: 16px;
}

.logo-icon {
  width: 56px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(
    135deg,
    rgba(180, 200, 255, 0.4) 0%,
    rgba(200, 220, 255, 0.6) 100%
  );
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border-radius: var(--radius-xl);
  color: #5A7BC8;
  box-shadow: 
    0 4px 16px rgba(138, 156, 255, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.5);
  animation: pulse 2s ease-in-out infinite;
  border: 1px solid rgba(200, 215, 255, 0.4);
}

.logo-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

@keyframes pulse {
  0%, 100% {
    box-shadow: 
      0 4px 16px rgba(138, 156, 255, 0.2),
      inset 0 1px 0 rgba(255, 255, 255, 0.5);
  }
  50% {
    box-shadow: 
      0 6px 24px rgba(138, 156, 255, 0.3),
      inset 0 1px 0 rgba(255, 255, 255, 0.6);
  }
}

.logo-text {
  flex: 1;
}

.logo-title {
  font-size: 20px;
  font-weight: 700;
  background: linear-gradient(135deg, #5A7BC8 0%, #7A9BD8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: 1px;
  line-height: 1.2;
}

.logo-subtitle {
  font-size: 12px;
  color: rgba(90, 123, 200, 0.7);
  margin-top: 4px;
  letter-spacing: 0.5px;
}

/* 菜单 */
.app-menu {
  flex: 1;
  border: none;
  background: transparent;
  padding: 20px 12px;
  position: relative;
  z-index: 10; /* 提高 z-index 确保菜单在装饰层之上 */
}

/* 覆盖Element Plus默认样式 */
.app-menu :deep(.el-menu-item) {
  height: 52px;
  line-height: 52px;
  margin-bottom: 8px;
  border-radius: 12px;
  background: transparent;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: none;
  color: rgba(90, 123, 200, 0.9);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
  z-index: 1; /* 确保菜单项可以接收点击事件 */
  cursor: pointer; /* 明确显示可点击 */
}

.app-menu :deep(.el-menu-item::before) {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  width: 4px;
  background: linear-gradient(
    180deg,
    rgba(138, 156, 255, 0.8) 0%,
    rgba(180, 200, 255, 0.6) 100%
  );
  transform: scaleY(0);
  transition: transform 0.3s;
  border-radius: 0 4px 4px 0;
  pointer-events: none; /* 不阻止点击事件 */
  z-index: -1; /* 确保在内容下方 */
}

.app-menu :deep(.el-menu-item:hover) {
  background: transparent;
  border: none;
  color: #5A7BC8;
  transform: translateX(4px);
}

.app-menu :deep(.el-menu-item:hover::before) {
  transform: scaleY(1);
}

.app-menu :deep(.el-menu-item.is-active) {
  background: linear-gradient(
    135deg,
    #fff 0%,
    #f0f7ff 100%
  );
  backdrop-filter: blur(15px);
  -webkit-backdrop-filter: blur(15px);
  border-color: rgba(138, 156, 255, 0.5);
  color: #4A6BB8;
  font-weight: 600;
  box-shadow: 
    0 4px 16px rgba(138, 156, 255, 0.25),
    inset 0 1px 0 rgba(255, 255, 255, 0.5);
}

.app-menu :deep(.el-menu-item.is-active::before) {
  transform: scaleY(1);
  background: linear-gradient(
    180deg,
    rgba(138, 156, 255, 1) 0%,
    rgba(180, 200, 255, 0.8) 100%
  );
}

.menu-item-content {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 0 8px;
}

.menu-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: rgba(200, 215, 255, 0.2);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  transition: all 0.3s;
  color: rgba(90, 123, 200, 0.8);
}

.app-menu :deep(.el-menu-item:hover) .menu-icon {
  background: rgba(200, 215, 255, 0.35);
  transform: rotate(5deg) scale(1.1);
  color: #5A7BC8;
  box-shadow: 0 2px 8px rgba(138, 156, 255, 0.2);
}

.app-menu :deep(.el-menu-item.is-active) .menu-icon {
  background: linear-gradient(
    135deg,
    rgba(200, 215, 255, 0.6) 0%,
    rgba(220, 230, 255, 0.8) 100%
  );
  color: #4A6BB8;
  box-shadow: 
    0 2px 8px rgba(138, 156, 255, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.5);
}

.menu-text {
  font-size: 15px;
  font-weight: 500;
  letter-spacing: 0.3px;
  color: inherit;
}

/* 底部信息 */
.sidebar-footer {
  padding: 20px;
  border-top: 1px solid rgba(180, 200, 255, 0.2);
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 用户信息区域 */
.user-info-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: rgba(200, 215, 255, 0.2);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border-radius: 12px;
  border: 1px solid rgba(180, 200, 255, 0.3);
  transition: all 0.3s;
}

.user-profile:hover {
  background: rgba(200, 215, 255, 0.3);
  border-color: rgba(180, 200, 255, 0.4);
  box-shadow: 0 4px 12px rgba(138, 156, 255, 0.15);
}

.user-avatar {
  border: 2px solid rgba(200, 215, 255, 0.5);
  background: linear-gradient(
    135deg,
    rgba(200, 215, 255, 0.4) 0%,
    rgba(220, 230, 255, 0.6) 100%
  );
  transition: all 0.3s;
}

.user-profile:hover .user-avatar {
  border-color: rgba(138, 156, 255, 0.7);
  transform: scale(1.05);
}

.user-details {
  flex: 1;
  min-width: 0;
}

.user-name {
  font-size: 14px;
  font-weight: 600;
  color: #5A7BC8;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-role {
  font-size: 12px;
  color: rgba(90, 123, 200, 0.7);
  line-height: 1.4;
}

.user-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mode-selector {
  flex: 1;
}

.mode-selector :deep(.el-input__wrapper) {
  background: rgba(200, 215, 255, 0.2);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(180, 200, 255, 0.3);
  box-shadow: none;
}

.mode-selector :deep(.el-input__wrapper:hover) {
  background: rgba(200, 215, 255, 0.3);
  border-color: rgba(180, 200, 255, 0.4);
}

.mode-selector :deep(.el-input__inner) {
  color: #5A7BC8;
  font-size: 12px;
}

.notification-badge {
  position: relative;
}

.notification-btn {
  background: rgba(200, 215, 255, 0.2);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(180, 200, 255, 0.3);
  color: #5A7BC8;
  transition: all 0.3s;
}

.notification-btn:hover {
  background: rgba(200, 215, 255, 0.3);
  border-color: rgba(180, 200, 255, 0.4);
  transform: scale(1.1);
}

.version-info {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px;
  background: rgba(200, 215, 255, 0.15);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border-radius: 8px;
  color: rgba(90, 123, 200, 0.7);
  font-size: 12px;
  transition: all 0.3s;
  border: 1px solid rgba(180, 200, 255, 0.2);
}

.version-info:hover {
  background: rgba(200, 215, 255, 0.25);
  color: rgba(90, 123, 200, 0.9);
  border-color: rgba(180, 200, 255, 0.3);
}

/* ========== Content ========== */
.content {
  flex: 1;
  height: 100vh;
  padding: 32px 32px 0 32px;
  overflow-y: auto;
  background: #fafcff;
}

/* 滚动条样式 */
.content::-webkit-scrollbar {
  width: 8px;
}

.content::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.05);
}

.content::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 4px;
}

.content::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.3);
}

/* ========== Route Transitions ========== */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}

.fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

/* ========== 响应式设计 ========== */
@media (max-width: 768px) {
  .sidebar {
    width: 80px;
  }

  .logo-text,
  .menu-text,
  .version-info span {
    display: none;
  }

  .logo-container {
    justify-content: center;
  }

  .menu-item-content {
    justify-content: center;
  }
}
</style>
