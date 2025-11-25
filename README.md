# PromptLab (提示词工程实训平台)

## 1. 项目概述
PromptLab 是一个面向提示词工程教育与实训的全链路一体化平台，面向 AI 初学者、产品与设计从业者、开发者、研究人员以及内容创作者。平台通过“课程驱动 + 实训验证”的路径，帮助用户从理论学习到技能实战，再到项目优化与认证，完成提示词工程的闭环提升。

**核心价值**
- 以标准化课程大纲为牵引，构建“学-练-评-优”闭环。
- 覆盖多模态模型与多家国内主流 LLM SDK，贴合本地化部署需求。
- 提供提示词模板、评测集与优化器等工具，沉淀组织级知识资产。

## 2. 技术架构概览
### 前端（Vue 3 + Vite）
- **框架**: Vue 3 (Composition API)
- **UI 库**: Element Plus，统一交互与组件风格。
- **状态管理**: Pinia，模块化管理跨模块状态（账户、模型配置、任务进度等）。
- **构建工具**: Vite，提供快速开发与构建能力。
- **HTTP 请求**: Axios，结合拦截器处理鉴权与错误提示。
- **Markdown/代码渲染**: marked.js + highlight.js，用于知识中心与生成结果展示。

### 后端（Node.js + Express）
- Node.js v18.20.8 作为运行时，Express.js 构建 RESTful API。
- Mongoose 连接 MongoDB，管理课程、任务、评测、模板以及用户数据。
- 集成多家 LLM SDK（@zhipuai/zhipu-api、@baiducloud/sdk、Kimi API、OpenAI 等），通过统一抽象层提供 Prompt/Chat/Few-shot 等能力。
- 集成多模态模型（GPT-4V、Qwen-VL 等），支持文本 + 图片输入。

### 辅助能力
- **文件存储**: MinIO（本地）或云 OSS/S3，用于多模态素材与生成结果存档。
- **内容安全**: 可插拔第三方内容审查 API 或敏感词库，实现非阻断风险提示。
- **日志与监控**: 记录生成请求、评测执行、优化任务等关键操作，支持后续分析。

## 3. 核心功能模块
### 3.1 知识中心 (Knowledge Hub)
- 结构化课程章节：涵盖提示词理论、Transformer 基础、CoT、AI 伦理等，支持富文本与多媒体展示。
- 术语表 Glossary：提供零样本、温度等术语的快速查询与弹窗解释。
- 关联实训：每个知识点跳转至学习与训练中心的对应任务，实现“学后即练”。

### 3.2 提示词工坊 (The Workshop)
- 模式切换：单轮 Prompt、对话 Chat、少样本 Few-shot，通过顶部标签切换。
- 多模态输入：文本区附带文件上传，发送图文组合给支持的模型。
- 多模型对比：一次选择多个模型，结果区通过标签页对照输出。
- 思维链可视化：解析含特定标记的思考过程，渲染流程图或缩进列表。
- 结果操作：Markdown 渲染、代码高亮、复制、保存至智库、发起评估等快捷功能。

### 3.3 学习与训练中心 (Learning & Training Center)
- 任务链学习：以技能树或路径图呈现渐进式任务，跟踪完成度。
- 场景训练场：课程实战案例卡片化展示（产品描述、数学问答等），随时挑战。
- 综合项目模式：独立工作区，包含项目说明、Checklist、提示词模板管理及评测集调用。

### 3.4 评估与优化系统 (Evaluation & Optimization System)
- 即时评估：点赞/点踩、星级评分、AI 辅助评估文本反馈。
- 评测集管理：创建包含多测试用例与规则（关键词、格式等）的评测集。
- 批量评测报告：对评测集批量运行模板，输出通过率、得分、失败分析。
- 自动化优化器：基于初始提示词 + 目标（如“更简洁”）生成多个变体并可直接评测。
- 安全与伦理扫描：检测暴力/歧视等风险，前端给予提示，实现伦理教育实践。

### 3.5 提示词智库 (Prompt Intelligence Hub)
- 模板学习模式：行业/职能覆盖的高质量提示词模板，附设计思路解析。
- 模板比照研究：并排对比多个模板，可一键发送至工坊横向评测。
- 个人与公共库：支持收藏、自建、管理与分享模板，形成社区生态。

### 3.6 用户中心 (Dashboard)
- 账户管理：编辑用户名、头像等信息。
- API Key 管理：录入个人 LLM Key，后端加密存储。
- 历史记录：查看生成历史、评测报告、项目进度、优化记录等。

## 4. API 设计（RESTful）
- `POST /api/auth/register`：注册
- `POST /api/auth/login`：登录
- `POST /api/generate/prompt`：单轮模式生成
- `POST /api/generate/chat`：多轮对话生成（含历史）
- `GET /api/knowledge/articles`：获取理论文章
- `GET /api/knowledge/glossary`：术语表
- `GET /api/templates`：获取模板列表
- `POST /api/templates`：创建模板
- `GET /api/templates/:id`：模板详情
- `GET /api/eval-sets` & `POST /api/eval-sets`：评测集列表与创建
- `POST /api/eval-reports/run`：运行评测并生成报告
- `GET /api/eval-reports`：历史评测报告
- `POST /api/optimizer/generate-variants`：提示词优化器
- `POST /api/files/upload`：多模态文件上传

## 5. 数据与安全
- MongoDB 中心化存储课程内容、任务、模板、评测结果和用户权益。
- 用户 API Key 加密保存（如使用 KMS 或加盐对称加密），并对调用限流。
- 文件上传经对象存储签名 URL 管理，配合内容审查策略。

## 6. 后续实施建议
1. **原型设计**：先完成知识中心、工坊、训练中心三大主界面的 UX 线框与交互稿。
2. **后端骨架**：初始化 Express + Mongoose 项目，完成认证、模板、评测等基础模型与路由。
3. **LLM 适配层**：封装统一的模型调用接口，便于动态扩展国内/国际模型与多模态能力。
4. **前端模块化开发**：按功能模块拆分路由与 Layout，结合 Pinia 模块管理状态。
5. **CI/CD 与运维**：配置环境变量管理、API Key 安全策略及基础监控告警。

## 7. 前端页面与路由规划
| 模块 | 主要路由 | 关键组件 | 说明 |
| --- | --- | --- | --- |
| 知识中心 | `/knowledge`, `/knowledge/:articleId` | `KnowledgeLayout`, `ArticleViewer`, `GlossaryDrawer` | 章节目录 + 右侧术语抽屉，支持 Markdown 渲染与图文素材。 |
| 提示词工坊 | `/workshop` | `WorkshopTabs`, `PromptPanel`, `ChatPanel`, `FewShotPanel`, `ModelComparePane` | 顶部标签切换模式，下方输入区 + 多模型结果区 + CoT 可视化。 |
| 学习与训练中心 | `/training`, `/training/task/:taskId`, `/projects/:projectId` | `TaskTree`, `ScenarioCards`, `ProjectWorkspace` | 技能树、案例卡片、综合项目工作区。 |
| 评估系统 | `/evaluation/sets`, `/evaluation/reports` | `EvalSetList`, `EvalSetForm`, `ReportTable`, `ReportDetail` | 评测集 CRUD + 报告查看与过滤。 |
| 智库 | `/templates`, `/templates/:id` | `TemplateGallery`, `TemplateCompare`, `TemplateDetail` | 模板筛选、并排对比、一键发送到工坊。 |
| 用户中心 | `/dashboard/profile`, `/dashboard/keys`, `/dashboard/history` | `ProfileForm`, `ApiKeyVault`, `HistoryTimeline` | 个人信息、API Key 管理、历史记录。 |

其他前端约定：
- 全局状态：`useAuthStore`, `useWorkspaceStore`, `useModelStore`, `useTemplateStore` 等按照领域拆分。
- 国际化：建议引入 `vue-i18n`，方便在高校/企业版中切换语言。
- 可访问性：重点保证颜色对比度、键盘操作和屏幕阅读器友好。

## 8. 后端服务与数据模型
### 服务划分
1. **Auth Service**：注册、登录、Token 刷新、API Key 加密存储。
2. **Knowledge Service**：课程文章、术语、章节关系维护。
3. **Workshop Service**：统一 LLM 调用、模型配置、提示词历史、CoT 解析。
4. **Training Service**：任务链、任务进度、项目模式 Checklist。
5. **Evaluation Service**：评测集、报告、自动化优化器任务。
6. **Template Service**：模板库、收藏、分享、比对。
7. **File Service**：对象存储上传签名、回调与元数据记录。

### MongoDB 主要集合（示例字段）
- `users`: `{ username, email, passwordHash, avatar, roles, apiKeys[], preferences }`
- `apiKeys`: `{ userId, provider, encryptedKey, usageQuota, lastUsedAt }`
- `articles`: `{ title, slug, sections[], media[], relatedTasks[] }`
- `glossaries`: `{ term, definition, tags, relatedLinks }`
- `tasks`: `{ title, type, difficulty, prerequisites[], content, evaluationHints }`
- `taskProgress`: `{ userId, taskId, status, score, notes }`
- `projects`: `{ ownerId, checklist[], promptTemplates[], datasets[] }`
- `templates`: `{ ownerId, category, content, rationale, metricsHistory[] }`
- `evalSets`: `{ name, description, testCases[], rules[], ownerId }`
- `evalReports`: `{ evalSetId, templateId, runs[], summaryStats }`
- `optimizerJobs`: `{ userId, basePrompt, goal, variants[], status, reportId }`
- `promptLogs`: `{ userId, mode, modelId, payload, responseMeta, riskFlags }`

### 关键技术要点
- 使用 `mongoose` schema hooks 统一处理 `createdAt/updatedAt` 与软删除。
- API Key 加密：结合 KMS 或 `node-jose`，仅在调用前临时解密。
- 缓存：对热门文章、模板列表、评测结果摘要使用 Redis。
- 队列：长耗时任务（批量评测、优化器）通过 BullMQ + Redis 异步执行。

## 9. LLM 适配与多模态工作流
1. **模型抽象层**：定义 `ModelProvider` 接口（`sendPrompt`, `sendChat`, `sendFewShot`, `sendMultimodal`）。各 SDK 适配器实现该接口。
2. **多模型对比流**：前端在工坊选择多个模型 -> 后端批量分发到对应适配器 -> 聚合输出并标记响应时间、Token 消耗。
3. **多模态输入处理**：文本 + 文件上传后，文件存储服务返回临时 URL，传入支持多模态模型的适配器（如 GPT-4V、Qwen-VL）。
4. **思维链解析**：约定模型返回中包含 `"cot": [...]` 或 `"reasoning": "..."` 字段，后端预解析结构，前端再可视化。
5. **安全扫描**：生成结果经由内容审查模块（第三方 API 或本地词库）标注风险级别，前端展示黄/红色提示。
6. **评测与优化闭环**：
   - 用户在工坊保存提示词模板。
   - 选择评测集运行批量评估，生成报告。
   - 将报告中的失败用例提交到优化器，自动生成变体再回到评测集运行。

## 10. 开发与部署环境
- **开发环境**：Docker Compose 启动 MongoDB、MinIO、Redis；前后端分别使用 Vite/Node 的热更新。
- **测试环境**：接入实际的 LLM 沙盒 Key，运行端到端用例，覆盖评测与优化流程。
- **生产环境**：
  - 前端构建后部署至 CDN 或静态托管（如 OSS + CDN）。
  - 后端运行于 K8s/容器服务，配合 API 网关与 WAF。
  - 通过 GitHub Actions / GitLab CI 完成 Lint + Test + 部署流水线。

## 11. 后续迭代路线（示例）
1. **Milestone 1**：完成认证、知识中心最小可用版本。
2. **Milestone 2**：上线提示词工坊（单轮 + 对话）与模板库。
3. **Milestone 3**：交付评测系统 + 智库联动，支持批量评测。
4. **Milestone 4**：落地优化器、多模态上传、内容安全扫描。
5. **Milestone 5**：企业/教育版能力（组织管理、教学班级、数据导出）。

---

## 12. 快速开始

### 前端启动（已完成）

前端基础架构已搭建完成，包含所有核心页面与状态管理。

```bash
# 进入前端目录
cd frontend

# 安装依赖（如未安装）
npm install

# 复制环境变量配置
cp .env.example .env

# 启动开发服务器
npm run dev
```

前端将运行在 `http://localhost:5173`，当前为占位 UI + Mock 数据，待后端 API 就绪后可直接对接。

详细说明见 [frontend/README.md](./frontend/README.md)

### 后端开发（待实施）

后端架构尚未启动，建议按以下步骤推进：

#### 1. 初始化 Node.js + Express 项目

```bash
# 在项目根目录创建 backend 文件夹
mkdir backend && cd backend

# 初始化 npm 项目（指定 Node.js v18.20.8）
npm init -y

# 安装核心依赖
npm install express mongoose dotenv cors
npm install --save-dev typescript @types/node @types/express ts-node-dev

# 初始化 TypeScript
npx tsc --init
```

#### 2. 集成 LLM SDK

```bash
# 国内主流模型
npm install @zhipuai/zhipu-api @baiducloud/sdk

# 国际基准模型
npm install openai

# Kimi (Moonshot) 等根据官方文档集成
```

#### 3. 配置 MongoDB

- 本地安装 MongoDB 或使用 Docker：
  ```bash
  docker run -d -p 27017:27017 --name promptlab-mongo mongo:7
  ```
- 在 `.env` 中配置连接字符串：
  ```
  MONGODB_URI=mongodb://localhost:27017/promptlab
  ```

#### 4. 对象存储配置

- **本地开发**：使用 MinIO
  ```bash
  docker run -d -p 9000:9000 -p 9001:9001 \
    --name promptlab-minio \
    -e MINIO_ROOT_USER=admin \
    -e MINIO_ROOT_PASSWORD=password123 \
    minio/minio server /data --console-address ":9001"
  ```

- **生产环境**：配置阿里云 OSS 或 AWS S3

#### 5. 实现 API 端点

参考第 4 节"API 设计"和第 8 节"后端服务与数据模型"，依次实现：

1. **Auth Service** (`/api/auth/register`, `/api/auth/login`)
2. **Knowledge Service** (`/api/knowledge/articles`, `/api/knowledge/glossary`)
3. **Generate Service** (`/api/generate/prompt`, `/api/generate/chat`)
4. **Template Service** (`/api/templates`, `/api/templates/:id`)
5. **Evaluation Service** (`/api/eval-sets`, `/api/eval-reports/run`)
6. **Optimizer Service** (`/api/optimizer/generate-variants`)
7. **File Service** (`/api/files/upload`)

#### 6. 启动后端服务

```bash
npm run dev
```

后端默认运行在 `http://localhost:3000`，需确保前端 `.env` 中 `VITE_API_BASE_URL` 指向该地址。

---

## 13. 当前进度总结

### ✅ 已完成
- [x] 项目整体架构设计文档
- [x] 前端 Vue3 + TS + Element Plus 基础框架
- [x] 路由与布局系统（6 大核心模块页面 + 任务详情页）
- [x] Pinia 状态管理（auth/model/workspace/training stores）
- [x] Axios HTTP 封装与 API 接口定义
- [x] 知识中心、工坊、训练、评估、模板、用户中心占位 UI
- [x] **完整的实训任务系统**
  - [x] Mock 数据集（10+ 实训任务，涵盖基础/对话/Few-shot/高级）
  - [x] 任务链学习路径（3 条技能路线）
  - [x] 场景训练场（实战案例）
  - [x] 任务详情与执行界面
  - [x] 自动化评估系统（关键词、结构、指令检测）
  - [x] 进度跟踪与统计
  - [x] 得分反馈机制

### 🚧 进行中
- [ ] 后端 Express + Mongoose 项目初始化
- [ ] LLM SDK 适配层实现
- [ ] MongoDB 数据模型与种子数据
- [ ] 核心 API 端点开发

### 📋 待办事项
- [ ] 前端与后端 API 联调
- [ ] 多模态文件上传与处理
- [ ] Markdown 渲染与代码高亮集成
- [ ] 思维链可视化组件
- [ ] 批量评测与优化器实现
- [ ] 内容安全扫描集成
- [ ] 单元测试与 E2E 测试
- [ ] Docker Compose 开发环境
- [ ] 生产部署文档
