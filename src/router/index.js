import { createRouter, createWebHistory } from 'vue-router';

const routes = [
  {
    path: '/',
    redirect: '/promptSquare'
  },
  {
    path: '/_L',
    name: 'jumplogin',
    component: () => import('@/views/Login/jumpLogin.vue')
  },
  {
    path: '/home',
    name: 'PromptHome',
    component: () => import('@/views/workshop/home.vue')
  },
  {
    path: "/zpHome",
    name: "zpHome",
    component: () => import(`../views/ZPViews/index.vue`),
  },
  {//广场
    path: '/promptSquare',
    name: 'PromptSquare',
    component: () => import('@/views/promptSquare/index.vue')
  },
  {//题库
    path: '/questionBank',
    name: 'questionBank',
    component: () => import('@/views/questionBank/index.vue')
  },
  {
    path: '/prompt-training',
    name: 'PromptTrainingLab',
    component: () => import('@/views/debug-lab/PromptTraining.vue')
  },
  {
    path: '/registry',
    name: 'AssetLibrary',
    component: () => import('@/views/registry/AssetLibrary.vue')
  },
  {
    path: '/knowledge',
    name: 'KnowledgeHub',
    component: () => import('@/views/knowledge/KnowledgeHub.vue')
  },
  {
    path: '/workshop',
    name: 'Workshop',
    component: () => import('@/views/experiment/PromptWorkshopNew.vue')
  },
  {
    path: '/training',
    name: 'TrainingCenter',
    component: () => import('@/views/training/TrainingCenter.vue')
  },
  {
    path: '/training/task/:id',
    name: 'TaskDetail',
    component: () => import('@/views/training/TaskDetail.vue')
  },
  {
    path: '/training/level/:chainId',
    name: 'LevelMode',
    component: () => import('@/views/training/LevelMode.vue')
  },
  {
    path: '/training/scenario/:id',
    name: 'ScenarioTrainingDetail',
    component: () => import('@/views/training/ScenarioTrainingDetail.vue')
  },
  {
    path: '/training/project/:id',
    name: 'ProjectDetail',
    component: () => import('@/views/training/ProjectDetail.vue')
  },
  {
    path: '/training/project/:id/phase/:phaseIndex',
    name: 'ProjectPhase',
    component: () => import('@/views/training/ProjectPhase.vue')
  },
  {
    path: '/evaluation',
    name: 'EvaluationSystem',
    component: () => import('@/views/evaluation/EvaluationSystem.vue')
  },
  {
    path: '/templates',
    name: 'TemplateHub',
    component: () => import('@/views/templates/TemplateHub.vue')
  },
  {
    path: '/debug',
    name: 'PromptDebugger',
    component: () => import('@/views/debug/PromptDebugger.vue')
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// 添加路由错误处理
router.onError((error) => {
  console.error('路由导航错误:', error);
  // 如果是组件加载失败，尝试重新加载
  if (error.message && error.message.includes('Failed to fetch dynamically imported module')) {
    console.warn('组件加载失败，可能是网络问题或文件不存在');
  }
});

export default router;
