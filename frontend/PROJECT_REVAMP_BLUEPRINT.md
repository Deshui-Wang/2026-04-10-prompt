# Project Revamp Blueprint

> 目标：在保持现有左侧导航样式、右侧主体背景与布局基调的前提下，完成一次围绕“AI 驾驭能力训练场”愿景的系统化改版，确保全局按钮 / Tab / 输入等通用样式保持一致，可复用、易扩展。

---

## 0. 硬性约束与现状
- **保持不变**：`AppLayout` 左侧菜单（含玻璃拟态外观与 hover 动效）、右侧 `main.content` 的浅蓝底色与 padding 布局。
- **主题变量**：`src/styles/global.css` 已定义浅蓝色系设计令牌；改版只可在该体系内扩展，不可引入新主色。
- **核心路由**：`/home`、`/workshop`、`/training`、`/evaluation`、`/knowledge`、`/debug`、`/dashboard`、`/templates`。改版须围绕这 8 条主干路由扩展，而非新增顶级入口。

---

## 1. 全局体验守护
### 1.1 布局基线
- 继续沿用 `AppLayout.vue` 的两栏结构；右侧区域内部按“板块卡片 + 分栏 + 固定工具条”组合，避免破坏原始背景。
- 统一使用 `PageSection` 容器（新建一个轻量组件）来约束板块间距、标题、说明与操作行，减少各视图手写样式。

### 1.2 设计系统加固
- **按钮 / Tab / 输入**：只允许通过 CSS 变量调节色阶、阴影；新增态（ghost、dashed、icon-only）也应继承现有 tokens。
- **卡片 & 面板**：抽象 `CardStack`（多列响应式网格）与 `InsightPanel`（含图例、指示灯的小卡片）组件，统一阴影、圆角与内边距。
- **状态与反馈**：统一使用 `status-pill` 与 `status-dot` 工具类，配套 success / warning / error / info 色阶，避免各模块自定义 badge。

### 1.3 数据与交互一致性
- **空状态 / Loading / Error**：建立 `useAsyncPane` composable，输出 `status`、`retry`，并配合统一的空状态插画。
- **评分 / 进度**：定义 `ScoreMeter`（环形）与 `ProgressTimeline`（步骤 + 描述）可复用组件，供多个场景引用。

---

## 2. 信息架构映射
| 平台旅程 | 现有路由 | 新增/重构视图 |
| --- | --- | --- |
| 1. 入门理解 | `/home` (Prompt Home) | 重构为“交互式学习中心”总览页，聚合概念图谱、黄金法则练习入口。 |
| 2. 理论夯实 | `/training` | 拆分为“训练模式选择 + 5W1H 助手”等分栏模块。 |
| 3. IDE 实战 | `/workshop`、`/debug` | `PromptWorkshopNew` 负责 Wizard / Few-shot / 多模态卡片，`PromptDebugger` 提供 CoT 调试、模型输出对比。 |
| 4. 评估调优 | `/evaluation` | 承载 Prompt Doctor、Model Arena、迭代助手。 |
| 5. 资源拓展 | `/templates`、`/knowledge` | 模板市场、API 实验室入口、框架速查表。 |

---

## 3. 五大板块设计

### 3.1 交互式学习中心（讲义 1-2 章）
1. **概念可视化图谱**
   - 组件：`ConceptGraph.vue`（基于 force-directed 或 chord 图）
   - 交互：悬停展示 tooltip，点击调用 `highlightPromptSegment(id)`，联动右侧 Prompt 预览。

2. **黄金法则“找茬”练习**
   - 结构：左侧“错误 Prompt”卡片 + 右侧编辑器（使用 `el-input` + diff 高亮）。
   - 流程：用户提交 → `RuleEvaluator` 服务评分 → 返回星级 + 解析。

3. **结构化框架构建器 (Wizard)**
   - UI：五栏 form (`Task`…`Example`) + 右侧实时预览（`PromptPreview` 组件）。
   - 技术：使用 `watch`+`computed` 拼接 Prompt，支持一键复制和保存为模板。

4. **5W1H 需求分析助手**
   - 对话式卡片：timeline bubble 展示系统追问。
   - 使用 `useChatFlow` composable 管理 step 状态，最终生成结构化 Prompt 并可推送到工作台。

### 3.2 智能提示词工作台（讲义 2-3 章）
1. **上下文模拟实验室**
   - Token 进度条 + 漏斗动画展示截断。
   - 集成 `TextSummarizationChain`，提供“摘要注入”按钮。

2. **思维链调试器**
   - Zero-shot toggle（切换提示文案）+ 输出对比 diff。
   - Few-shot 编辑器以可折叠卡片管理“问题-推理-答案”三元组，支持 CSV 导入。

3. **少样本样本库管理**
   - 列表 + 拖拽（使用 `vue3-dnd`）将样本注入 Prompt 输入区。
   - 样本健康度指示灯（多样性、相关性评分）。

4. **多模态提示画布**
   - 图片上传区 + Bounding Box 编辑器（借助 `fabric.js` 或 `rough-notation` 风格 overlay）。
   - 右侧文本块与标注绑定，支持多模型（GPT-4V、Gemini）预览结果列表。

### 3.3 场景化实战演练场（讲义 4 章）
1. **代码生成沙盒**
   - 三分栏：Prompt 输入、生成代码（Monaco Editor）、下方运行日志 + 结果验证。
   - 支持上传数据集 / 下载结果的按钮保持全局样式。

2. **营销文案 A/B 测试台**
   - `PromptVariantCard` 组件呈现双列输入，右侧并排输出卡片 + 点击率模拟评分。

3. **数据分析师模拟器**
   - 数据源选择器 + 查询日志 + 输出 Markdown 预览（`<el-tabs>` 切换“概览/图表/报告”）。

4. **创意设计预览室**
   - Prompt 输入 + 模型切换 pill + 结果画廊；提供“约束提示检查”提醒。

### 3.4 评估与优化引擎（讲义 5 章）
1. **Prompt Doctor**
   - `DiagnosticChecklist` 组件显示模糊词 / 信息量 / 约束三项评分。
   - 提供“一键修复”将建议注入工作台。

2. **多模型对比竞技场**
   - 表格 + Radar Chart 展示各模型维度评分；可保存对比记录。

3. **迭代优化助手**
   - 版本时间线（diff 视图）+ 输出质量曲线。
   - 支持将任一版本回写到 Prompt 编辑器。

### 3.5 资源与工具集成（讲义 6 章）
1. **模板市场**
   - 分类 tabs + 卡片列表 + “Fork 到工作台”按钮。

2. **自动化优化器**
   - 输入框 + “一键优化”按钮（共用 primary 样式）+ 结果 diff。

3. **API 实验室**
   - 可视化节点编辑器（轻量 block 图）配置 PromptTemplate，实时预览示例填充。

---

## 4. 跨模块系统
- **模型适配层**：在 `stores/model.js` 增加多模型配置（上下文窗口、特长）供 Model Arena / Context Lab 复用。
- **评分 & 分析服务**：抽象 `services/analysisService.js` 管理评分、Diff、Token 估算，避免各功能重复实现。
- **版本与历史**：使用 `stores/workspace.js` 记录 Prompt 版本，提供时间线数据给迭代助手与 5W1H 导出。

---

## 5. 交付节奏建议
1. **Sprint 1**：交互式学习中心 + 全局布局容器 (`PageSection`, `CardStack`)。
2. **Sprint 2**：智能提示词工作台重构（Context Lab、CoT 调试、Few-shot 管理）。
3. **Sprint 3**：场景化实战（Code Sandbox、A/B 测试、模拟器、设计预览）。
4. **Sprint 4**：评估与优化引擎（Prompt Doctor、Model Arena、迭代助手）。
5. **Sprint 5**：资源与工具（模板市场升级、Auto-Prompt、API 实验室）+ 统一 QA。

---

## 6. 下一步行动
- 在 `/home` 创建“学习中心”总览页面骨架，引入 `PageSection` 与 `CardStack`。
- 与产品确认各实验功能的 API 依赖与数据来源，补齐 `services` 层接口草图。
- 审核现有 Element Plus 主题覆盖，列出需要新增的按钮态/输入态样式，确保一次性全局生效。


