# PromptLab Frontend

提示词工程实训平台前端应用，基于 Vue 3 + TypeScript + Element Plus 构建。

## 技术栈

- **框架**: Vue 3 (Composition API)
- **语言**: TypeScript
- **构建工具**: Vite
- **UI 库**: Element Plus + Element Plus Icons
- **状态管理**: Pinia
- **路由**: Vue Router
- **HTTP 客户端**: Axios
- **Markdown/代码渲染**: marked.js + highlight.js

## 目录结构

```
src/
├── assets/          # 静态资源
├── components/      # 可复用组件
├── layouts/         # 布局组件
│   └── AppLayout.vue
├── router/          # 路由配置
│   └── index.ts
├── services/        # API 服务
│   ├── http.ts      # Axios 实例
│   └── api.ts       # API 封装
├── stores/          # Pinia 状态管理
│   ├── auth.ts      # 用户认证
│   ├── model.ts     # 模型配置
│   └── workspace.ts # 工作区状态
├── styles/          # 全局样式
│   └── global.css
├── utils/           # 工具函数
├── views/           # 页面视图
│   ├── knowledge/   # 知识中心
│   ├── workshop/    # 提示词工坊
│   ├── training/    # 学习与训练
│   ├── evaluation/  # 评估与优化
│   ├── templates/   # 提示词智库
│   └── dashboard/   # 用户中心
├── App.vue          # 根组件
├── main.ts          # 入口文件
└── env.d.ts         # 类型声明
```

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env`，并根据需要修改：

```bash
cp .env.example .env
```

默认配置：
```env
VITE_API_BASE_URL=http://localhost:3000/api
```

### 3. 启动开发服务器

```bash
npm run dev
```

应用将运行在 `http://localhost:5173`

### 4. 构建生产版本

```bash
npm run build
```

构建产物将输出到 `dist/` 目录。

### 5. 预览生产构建

```bash
npm run preview
```

## 核心功能模块

### 1. 知识中心 (`/knowledge`)
- 结构化课程章节展示
- 术语表快速查询
- 关联实训任务跳转

### 2. 提示词工坊 (`/workshop`)
- 单轮/对话/少样本模式切换
- 多模态输入（文本 + 图片）
- 多模型对比输出
- 思维链可视化
- 结果保存与评估

### 3. 学习与训练 (`/training`)
- **学习统计**：实时展示完成任务数、平均分数、完成率
- **任务链学习路径**：3 条渐进式学习路线
  - 提示词工程基础
  - 对话系统设计
  - 高级提示词技巧
- **场景训练场**：实战案例，按行业/难度筛选
- **任务详情页** (`/training/task/:id`)：
  - 完整的任务说明与学习目标
  - 交互式提示词编写区
  - 智能评估系统（关键词检测、结构分析）
  - 实时反馈与得分
  - 进度跟踪与历史记录
- **综合项目模式**：（开发中）

### 4. 评估与优化 (`/evaluation`)
- 评测集管理
- 批量评测报告
- 自动化优化器

### 5. 提示词智库 (`/templates`)
- 行业模板浏览
- 模板并排对比
- 一键发送到工坊

### 6. 用户中心 (`/dashboard`)
- 账户信息管理
- API Key 配置
- 历史记录查看

## 状态管理

### Auth Store
```typescript
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();
authStore.login({ username, password });
authStore.logout();
```

### Model Store
```typescript
import { useModelStore } from '@/stores/model';

const modelStore = useModelStore();
modelStore.selectModels(['zhipu-glm-4', 'wenxin-ernie']);
modelStore.setResult(modelId, output, meta);
```

### Workspace Store
```typescript
import { useWorkspaceStore } from '@/stores/workspace';

const workspaceStore = useWorkspaceStore();
workspaceStore.setMode('chat');
workspaceStore.addToHistory({ mode, content, model });
```

## API 调用

所有 API 封装在 `src/services/api.ts`：

```typescript
import api from '@/services/api';

// 生成提示词
const result = await api.generate.prompt({
  prompt: '你好',
  models: ['zhipu-glm-4']
});

// 获取模板列表
const templates = await api.template.list({ category: '营销' });

// 运行评测
const report = await api.evaluation.runEvaluation({
  evalSetId: 'set_001',
  templateId: 'tpl_001'
});
```

## 开发规范

1. **组件命名**: 使用 PascalCase，如 `KnowledgeHub.vue`
2. **文件组织**: 按功能模块划分目录
3. **类型安全**: 充分利用 TypeScript 类型检查
4. **代码风格**: 遵循 Vue 3 Composition API 最佳实践
5. **状态管理**: 使用 Pinia stores，避免组件间直接传递复杂状态

## 后续开发计划

- [ ] 集成 Markdown 渲染与代码高亮
- [ ] 实现思维链可视化组件
- [ ] 完善多模态文件上传
- [ ] 增加暗色主题支持
- [ ] 国际化 (i18n) 支持
- [ ] 单元测试覆盖

## 相关文档

- [Vue 3 文档](https://cn.vuejs.org/)
- [Element Plus 文档](https://element-plus.org/)
- [Pinia 文档](https://pinia.vuejs.org/zh/)
- [Vite 文档](https://cn.vitejs.dev/)

## 许可证

MIT
