import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    component: () => import('@/layout/MainLayout.vue'),
    redirect: '/workbench',
    children: [
      {
        path: '/workbench',
        name: 'Workbench',
        component: () => import('@/views/Workbench.vue'),
        meta: { title: '工作台', icon: 'Edit', description: 'AI Prompt IDE', priority: 1 }
      },
      {
        path: '/workbench/:id',
        name: 'WorkbenchEdit',
        component: () => import('@/views/Workbench.vue'),
        meta: { title: '工作台', icon: 'Edit', hidden: true }
      },
      {
        path: '/debug-lab',
        name: 'DebugLab',
        component: () => import('@/views/DebugLab.vue'),
        meta: { title: '提示词训练', icon: 'Aim', description: 'Skill Training', priority: 2 }
      },
      {
        path: '/registry',
        name: 'Registry',
        component: () => import('@/views/Registry.vue'),
        meta: { title: '资产库', icon: 'FolderOpened', description: 'Asset Library', priority: 3 }
      },
      {
        path: '/settings',
        name: 'Settings',
        component: () => import('@/views/Settings.vue'),
        meta: { title: '设置', icon: 'Setting', hidden: true }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
