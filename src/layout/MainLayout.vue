<template>
  <el-container class="main-layout-enterprise">
    <!-- 侧边栏 -->
    <el-aside :width="isCollapse ? '80px' : '260px'" class="sidebar-enterprise">
      <div class="logo-section">
        <div class="logo-icon">
          <el-icon :size="28">
            <Lightning />
          </el-icon>
        </div>
        <transition name="fade">
          <div v-if="!isCollapse" class="logo-text">
            <div class="brand-name">PromptFlow</div>
            <div class="brand-subtitle">Enterprise</div>
          </div>
        </transition>
      </div>
      
      <div class="menu-section">
        <nav class="nav-menu">
          <router-link
            v-for="route in menuRoutes"
            :key="route.path"
            :to="route.path"
            class="nav-item"
            :class="{ active: isActiveRoute(route.path) }"
          >
            <div class="nav-icon">
              <el-icon :size="20">
                <component :is="route.meta.icon" />
              </el-icon>
            </div>
            <transition name="fade">
              <div v-if="!isCollapse" class="nav-content">
                <div class="nav-title">{{ route.meta.title }}</div>
                <div class="nav-desc">{{ route.meta.description }}</div>
              </div>
            </transition>
          </router-link>
        </nav>
      </div>

      <div class="sidebar-footer">
        <div class="collapse-btn" @click="toggleCollapse">
          <el-icon>
            <DArrowLeft v-if="!isCollapse" />
            <DArrowRight v-else />
          </el-icon>
        </div>
      </div>
    </el-aside>

    <!-- 主内容区 -->
    <el-container class="content-wrapper">
      <!-- 顶部栏 -->
      <el-header class="header-enterprise">
        <div class="header-left">
          <div class="workspace-selector">
            <el-icon><Folder /></el-icon>
            <span>{{ currentWorkspace }}</span>
            <el-icon class="arrow"><ArrowDown /></el-icon>
          </div>
        </div>
        
        <div class="header-right">
          <el-tooltip content="通知" placement="bottom">
            <div class="header-action">
              <el-badge :value="3" :max="9">
                <el-icon :size="18"><Bell /></el-icon>
              </el-badge>
            </div>
          </el-tooltip>
          
          <el-tooltip content="帮助文档" placement="bottom">
            <div class="header-action">
              <el-icon :size="18"><QuestionFilled /></el-icon>
            </div>
          </el-tooltip>
          
          <el-divider direction="vertical" />
          
          <el-dropdown trigger="click">
            <div class="user-profile">
              <el-avatar :size="32" :src="userStore.userInfo.avatar" />
              <span class="user-name">{{ userStore.userInfo.nickname }}</span>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item>
                  <el-icon><User /></el-icon>
                  个人中心
                </el-dropdown-item>
                <el-dropdown-item @click="router.push('/settings')">
                  <el-icon><Setting /></el-icon>
                  设置
                </el-dropdown-item>
                <el-dropdown-item divided>
                  <el-icon><SwitchButton /></el-icon>
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 内容区 -->
      <el-main class="main-content-enterprise">
        <router-view v-slot="{ Component }">
          <transition name="page-fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const isCollapse = ref(false)
const currentWorkspace = ref('Default Workspace')

const currentRoute = computed(() => route.path)
const currentRouteMeta = computed(() => route.meta || {})

// 获取菜单路由（过滤掉hidden的路由）
const menuRoutes = computed(() => {
  const routes = router.getRoutes()
  const mainLayout = routes.find(r => r.path === '/')
  if (mainLayout && mainLayout.children) {
    return mainLayout.children.filter(r => !r.meta?.hidden)
  }
  return []
})

// 判断路由是否激活
const isActiveRoute = (path) => {
  return currentRoute.value === path || currentRoute.value.startsWith(path + '/')
}

const toggleCollapse = () => {
  isCollapse.value = !isCollapse.value
}
</script>

<style scoped lang="scss">
.main-layout-enterprise {
  height: 100vh;
  background: var(--bg-primary);
  
  .sidebar-enterprise {
    background: var(--bg-secondary);
    border-right: 1px solid var(--border-primary);
    display: flex;
    flex-direction: column;
    transition: width var(--transition-base);
    
    .logo-section {
      height: 72px;
      display: flex;
      align-items: center;
      padding: 0 20px;
      border-bottom: 1px solid var(--border-primary);
      gap: 12px;
      
      .logo-icon {
        width: 40px;
        height: 40px;
        background: linear-gradient(135deg, var(--primary-color) 0%, var(--accent-purple) 100%);
        border-radius: var(--radius-lg);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        flex-shrink: 0;
      }
      
      .logo-text {
        .brand-name {
          font-size: 18px;
          font-weight: 700;
          color: var(--text-primary);
          line-height: 1.2;
        }
        
        .brand-subtitle {
          font-size: 11px;
          font-weight: 500;
          color: var(--text-tertiary);
          text-transform: uppercase;
          letter-spacing: 1px;
        }
      }
    }
    
    .menu-section {
      flex: 1;
      padding: 16px 12px;
      overflow-y: auto;
      
      .nav-menu {
        display: flex;
        flex-direction: column;
        gap: 4px;
        
        .nav-item {
          display: flex;
          align-items: center;
          padding: 12px 16px;
          border-radius: var(--radius-md);
          color: var(--text-secondary);
          text-decoration: none;
          transition: all var(--transition-fast);
          position: relative;
          gap: 12px;
          
          .nav-icon {
            flex-shrink: 0;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          
          .nav-content {
            flex: 1;
            min-width: 0;
            
            .nav-title {
              font-size: 14px;
              font-weight: 500;
              color: var(--text-secondary);
              margin-bottom: 2px;
            }
            
            .nav-desc {
              font-size: 11px;
              color: var(--text-tertiary);
              opacity: 0.7;
            }
          }
          
          &:hover {
            background: var(--bg-tertiary);
            color: var(--text-primary);
            
            .nav-title {
              color: var(--text-primary);
            }
          }
          
          &.active {
            background: var(--bg-tertiary);
            color: var(--primary-color);
            
            .nav-title {
              color: var(--primary-color);
            }
            
            &::before {
              content: '';
              position: absolute;
              left: 0;
              top: 50%;
              transform: translateY(-50%);
              width: 3px;
              height: 60%;
              background: var(--primary-color);
              border-radius: 0 2px 2px 0;
            }
          }
        }
      }
    }
    
    .sidebar-footer {
      padding: 16px;
      border-top: 1px solid var(--border-primary);
      
      .collapse-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 36px;
        border-radius: var(--radius-md);
        color: var(--text-tertiary);
        cursor: pointer;
        transition: all var(--transition-fast);
        
        &:hover {
          background: var(--bg-tertiary);
          color: var(--text-primary);
        }
      }
    }
  }
  
  .content-wrapper {
    background: var(--bg-primary);
    
    .header-enterprise {
      height: 64px;
      background: var(--bg-secondary);
      border-bottom: 1px solid var(--border-primary);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 24px;
      
      .header-left {
        .workspace-selector {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          border-radius: var(--radius-md);
          background: var(--bg-tertiary);
          border: 1px solid var(--border-primary);
          color: var(--text-primary);
          cursor: pointer;
          transition: all var(--transition-fast);
          
          span {
            font-size: 14px;
            font-weight: 500;
          }
          
          .arrow {
            font-size: 12px;
            color: var(--text-tertiary);
          }
          
          &:hover {
            border-color: var(--border-hover);
          }
        }
      }
      
      .header-right {
        display: flex;
        align-items: center;
        gap: 16px;
        
        .header-action {
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-md);
          color: var(--text-secondary);
          cursor: pointer;
          transition: all var(--transition-fast);
          
          &:hover {
            background: var(--bg-tertiary);
            color: var(--text-primary);
          }
        }
        
        .user-profile {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 6px 12px 6px 6px;
          border-radius: var(--radius-lg);
          cursor: pointer;
          transition: all var(--transition-fast);
          
          .user-name {
            font-size: 14px;
            font-weight: 500;
            color: var(--text-primary);
          }
          
          &:hover {
            background: var(--bg-tertiary);
          }
        }
      }
    }
    
    .main-content-enterprise {
      background: var(--bg-primary);
      padding: 0;
      overflow-y: auto;
    }
  }
}

// 动画
.fade-enter-active,
.fade-leave-active {
  transition: opacity var(--transition-fast);
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.page-fade-enter-active,
.page-fade-leave-active {
  transition: all var(--transition-base);
}

.page-fade-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.page-fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
