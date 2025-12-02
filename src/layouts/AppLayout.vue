<template>
  <div class="app-body">
    <aside :class="['sidebar', { collapsed: isCollapsed }]" v-if="!authStore.iframeMessage">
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

      <!-- 切换按钮 -->
      <button class="collapse-btn" @click="toggleCollapse" aria-label="切换侧边栏">
        <el-icon color="#666">
          <component :is="isCollapsed ? ArrowRight : ArrowLeft" />
        </el-icon>
      </button>

      <!-- 导航菜单 -->
      <el-menu
        :default-active="route.path"
        class="app-menu"
        router
        :unique-opened="true"
        @select="handleMenuSelect"
      >
        <el-menu-item index="/promptSquare" class="menu-item-custom" v-if="!authStore.iframeMessage || authStore.iframeMessage.tab!=1">
          <template #title>
            <div class="menu-item-content">
              <div class="menu-icon">
                <el-icon><Opportunity /></el-icon>
              </div>
              <span class="menu-text">广场</span>
            </div>
          </template>
        </el-menu-item>

        <el-menu-item index="/home" class="menu-item-custom" v-if="!authStore.iframeMessage || authStore.iframeMessage.tab==1">
          <template #title>
            <div class="menu-item-content">
              <div class="menu-icon">
                <el-icon><Promotion /></el-icon>
              </div>
              <span class="menu-text">工作台</span>
            </div>
          </template>
        </el-menu-item>

        <el-menu-item index="/prompt-training" class="menu-item-custom" v-if="false">
          <template #title>
            <div class="menu-item-content">
              <div class="menu-icon">
                <el-icon><EditPen /></el-icon>
              </div>
              <span class="menu-text">提示词训练</span>
            </div>
          </template>
        </el-menu-item>

        <el-menu-item index="/registry" class="menu-item-custom" v-if="false">
          <template #title>
            <div class="menu-item-content">
              <div class="menu-icon">
                <el-icon><Collection /></el-icon>
              </div>
              <span class="menu-text">资产库</span>
            </div>
          </template>
        </el-menu-item>

        <el-menu-item index="/questionBank" class="menu-item-custom" v-if="false">
          <template #title>
            <div class="menu-item-content">
              <div class="menu-icon">
                <el-icon><FolderOpened /></el-icon>
              </div>
              <span class="menu-text">题库</span>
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
      <div class="sidebar-footer" v-if="!authStore.isHideUser">
        <!-- 用户信息区域 -->
        <div class="user-info-section">
          <el-popover
            placement="top"
            width="160"
            trigger="hover"
            popper-class="user-popover"
          >
            <div class="popover-menu">
              <div class="popover-item" @click="handleLogout">退出</div>
            </div>
            <template #reference>
              <div class="user-profile">
                <el-avatar :src="authStore.userInfo?.headImgUrl" :size="40" class="user-avatar" v-if="authStore.userInfo?.headImgUrl"/>
                <el-avatar :icon="UserFilled" :size="40" class="user-avatar" v-else/>
                <div class="user-details">
                  <div class="user-name" v-if="authStore.userInfo">{{ authStore.userInfo?.nickname }}</div>
                  <div class="user-name" v-else>立即登录</div>
                  <!-- <div class="user-role">{{ authStore.userInfo.userType }}</div> -->
                </div>
              </div>
            </template>
          </el-popover>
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
    <!-- 登录窗口 -->
    <el-dialog
      v-model="authStore.isLoginDialogVisible"
      title="用户登录"
      width="400px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :show-close="false"
    >
      <div class="login_dialog">
        <form class="_form">
          <el-input size="large" v-model="form.userName" placeholder="用户名" @keyup.enter="goLogin"/>
          <el-input size="large" type="password" show-password v-model="form.passWord" placeholder="密码" autocomplete="new-password" @keyup.enter="goLogin"/>
        </form>
        <el-button
          type="primary"
          size="large"
          @click="goLogin"
        >登 录</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { UserFilled, MagicStick, Tools, Reading, TrendCharts, Document, User, Star, Opportunity, Promotion, FolderOpened, EditPen, Collection, ArrowLeft, ArrowRight } from '@element-plus/icons-vue';
import { useAuthStore } from '@/stores/auth';
import { authApi } from '@/api';

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const activeMode = ref('learning');
const STORAGE_KEY = 'promptlab_sidebar_collapsed';
const isCollapsed = ref(false);

const form = ref({
  userName: '',
  passWord: ''
});

// 初始化折叠状态
try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved !== null) isCollapsed.value = saved === 'true';
} catch (e) {
  console.warn('读取侧边栏折叠状态失败', e);
}

function toggleCollapse() {
  isCollapsed.value = !isCollapsed.value;
  try {
    localStorage.setItem(STORAGE_KEY, String(isCollapsed.value));
  } catch (e) {
    console.warn('保存侧边栏折叠状态失败', e);
  }
}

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


const getUUID = () => {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(
    /[xy]/g,
    function (c) {
      var r = (Math.random() * 16) | 0,
        v = c == "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16).toUpperCase();
    }
  );
};

const goLogin = async () => {
  let data = new URLSearchParams();
  data.append("grant_type", "password_code");
  data.append("username", form.value.userName);
  data.append("password", form.value.passWord);
  data.append("validCode", 1);
  data.append("deviceId", getUUID());

  try {
    const result = await authApi.ycytAccountToken(data);
    if (result.code == 0) {
      sessionStorage.setItem("Authorization", result.data.access_token);
      await authStore.setToken({
        token: result.data.access_token,
      });
    } else {
      ElMessage.error(result.msg || result.resp_msg);
    }
  } catch (error) {
  } finally {
  }
};

onMounted(() => {
  authStore.setLoginDialogVisible(!authStore.token);
});

// 退出登录处理
const handleLogout = async () => {
  try {
    await authStore.logout();
  } catch (e) {
    console.error('退出失败', e);
    ElMessage.error('退出失败');
  }
};
</script>

<style scoped>
/* ========== Body ========== */
.app-body {
  display: flex;
  height: 100%;
  width: 100%;
  position: relative;
  background: linear-gradient(135deg, var(--bg-primary) 0%, var(--bg-secondary) 100%);
}

/* ========== Sidebar ========== */
.sidebar {
  width: 240px;
  height: 100%;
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
  transition: width 0.3s ease;
}

/* 折叠样式 */
.sidebar.collapsed {
  width: 80px;
}

.sidebar.collapsed .logo-text,
.sidebar.collapsed .menu-text,
.sidebar.collapsed .version-info span,
.sidebar.collapsed .user-details {
  display: none;
}

.sidebar.collapsed .logo-container{
  justify-content: center;
}
.sidebar.collapsed .menu-item-content {
  justify-content: center;
}
.sidebar.collapsed :deep(.el-menu-item) {
  padding-left: 12px !important;
}
.sidebar.collapsed .user-profile {
  padding: 8px !important;
}
.sidebar.collapsed .sidebar-footer {
  padding: 20px 10px !important;
}

.collapse-btn {
  position: absolute;
  top: 0;
  right: -8px;
  bottom: 0;
  margin: auto;
  width: 16px;
  height: 80px;
  border-radius: 8px;
  border: none;
  background: rgba(196,220,255,0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 100;
}

.collapse-btn:hover {
  background: rgba(196,220,255,0.7);
}

.sidebar.collapsed .logo-container {
  justify-content: center;
}

.sidebar.collapsed .menu-item-content {
  justify-content: center;
  padding: 0;
}

/* Logo区域 */
.sidebar-header {
  padding: 24px 16px;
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
  width: 48px;
  height: 48px;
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
  padding: 16px;
  position: relative;
  z-index: 10; /* 提高 z-index 确保菜单在装饰层之上 */
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* 覆盖Element Plus默认样式 */
.app-menu :deep(.el-menu-item) {
  min-width: 52px;
  height: 52px;
  line-height: 52px;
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
  flex-shrink: 0;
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

/* 用户弹出菜单 */
.user-popover {
  border-radius: 8px !important;
  box-shadow: 0 8px 24px rgba(90,123,200,0.12) !important;
  padding: 6px !important;
}
.popover-menu {
  display: flex;
  flex-direction: column;
}
.popover-item {
  padding: 8px 12px;
  font-size: 14px;
  color: #314e8a;
  cursor: pointer;
  border-radius: 6px;
}
.popover-item:hover {
  background: rgba(90,123,200,0.08);
}
.user-menu-btn {
  padding: 4px;
  color: #5A7BC8;
}

/* ========== Content ========== */
.content {
  flex: 1;
  height: 100%;
  background: linear-gradient(180deg, rgb(218 232 255 / 20%) 0%, rgb(255 255 255 / 70%) 60%, rgb(245 248 255) 100%)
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

/* ============   登录窗口  ================ */
.login_dialog{
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 16px;
}
.login_dialog ._form{
  display: flex;
  flex-direction: column;
  gap: 16px;

}

</style>
