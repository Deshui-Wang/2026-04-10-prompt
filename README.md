# zljt-prompt-web

一款专注做提示词工程实训的智能平台

# PromptFlow Enterprise - 企业级提示词工程全生命周期管理系统

<div align="center">
  
[![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)](https://github.com/yourproject/promptflow)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-18.20.8-brightgreen.svg)](https://nodejs.org/)

**企业级提示词IDE + 批量测试 + 版本控制 + API发布**

[功能特性](#功能特性) • [技术栈](#技术栈) • [快速开始](#快速开始) • [核心模块](#核心模块) • [截图预览](#截图预览)

</div>

---

## 🎯 项目简介

**PromptFlow Enterprise** 是一个全功能的企业级提示词工程管理系统，不仅提供专业的提示词编写IDE，还涵盖版本控制、批量测试、团队协作和API发布等完整生命周期管理能力。

### ✨ 核心亮点

- 🎨 **深色主题** - 极客风格的现代化界面设计
- 💡 **智能IDE** - 双栏布局，支持TASTE/5W1H框架快捷插入
- 🧪 **批量测试** - CSV导入，表格式对比视图，1-5星评分系统
- 📦 **版本控制** - Git风格的Commit提交，完整版本历史
- 🚀 **一键发布** - 自动生成API Endpoint和代码示例
- 🌍 **多环境** - Dev / Staging / Prod 环境切换

---

## 🏗️ 技术栈

### 前端框架
- **Vue 3.3.4** - 组合式API + `<script setup>` 语法
- **Vue Router 4.2.4** - 前端路由
- **Pinia 2.1.6** - 状态管理
- **Element Plus 2.4.1** - UI组件库

### 构建工具
- **Vite 4.4.9** - 极速开发服务器
- **Sass** - CSS预处理器

### 开发环境
- **Node.js 18.20.8**

---

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 开发运行

```bash
npm run dev
```

访问 http://localhost:3000

### 构建打包

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

---

## 📚 核心模块

### 1️⃣ **Dashboard (仪表盘)**

实时监控系统性能和使用情况

- **关键指标卡片** - API调用次数、Token消耗、活跃用户、响应时间
- **数据可视化** - 调用趋势图表、Token分布分析
- **活动时间线** - 最近操作记录、版本发布历史
- **团队协作** - 成员活跃度、提交统计
- **快速访问** - 一键跳转到各功能模块

### 2️⃣ **Workbench (IDE核心)** ⭐ 重点升级

专业的提示词工程IDE，采用**三栏布局**设计

**🎨 左侧面板 - 框架模板库**
- **8大专业框架**（可视化卡片展示）：
  - **结构化框架**：TASTE、5W1H、BRTR
  - **推理框架**：Chain of Thought (CoT)、ReAct
  - **角色框架**：LangGPT
  - **高级框架**：CRISPE、APE（自动提示词优化）
- 每个框架包含：
  - 详细说明和结构组成
  - 适用场景和难度等级
  - 完整模板预览
  - 一键应用到编辑器

**📚 左侧面板 - 示例管理器**
- **Zero-Shot**（零样本）：无需示例，直接执行
- **One-Shot**（单样本）：提供1个参考示例
- **Few-Shot**（少样本）：提供多个示例学习模式
- 支持添加、编辑、删除示例
- 一键插入到提示词中

**✍️ 中间面板 - 智能编辑器**
- 变量自动识别 `{{variable}}` 语法
- 实时变量列表显示
- 快捷键支持（Ctrl+S保存，Ctrl+Enter运行）
- 代码级编辑体验

**📊 右侧面板 - 分析工具**
- **质量分析**：
  - 综合评分（0-100）
  - 四维度评估（清晰度/完整性/结构性/可执行性）
  - 问题检测（高/中/低严重性）
- **优化建议**：
  - Before/After对比
  - 优先级标记
  - 一键应用改进
- **变量检测**：
  - 命名规范检查
  - 使用次数统计
  - 改进建议
- **Token估算**：
  - 总Token数
  - 成本预估（GPT-4/3.5/Claude对比）

**🔧 其他特性**
- Git风格版本控制
- 提示词片段库
- 实时预览和测试运行

> 📖 详细使用指南：[Workbench 专业版使用指南](docs/WORKBENCH_GUIDE.md)

### 3️⃣ **The Lab (测试实验室)**

批量测试与质量评估

**测试功能：**
- 📊 CSV批量导入测试数据
- 🔄 并发测试执行（可配置并发数）
- 📋 表格式对比视图（Input → Prompt → Output）
- ⭐ 1-5星评分系统
- 📈 实时统计（总数/通过/失败/平均评分）
- 💾 导出测试报告

### 4️⃣ **Registry (资产库)**

已发布提示词的集中管理

**管理能力：**
- 🎯 网格/列表双视图切换
- 🔍 多维度筛选（分类/状态/排序）
- 📌 版本管理（查看历史/回滚）
- 👥 作者信息和使用统计
- 🏷️ 标签和元数据管理

### 5️⃣ **Deployment (发布中心)**

API生成与多环境部署

**发布流程：**
1. 选择提示词并配置API参数
2. 自动生成Endpoint和调用代码
3. 支持Python/cURL/JavaScript示例
4. 环境切换（Dev/Staging/Prod）
5. 限流配置和监控统计
6. 在线测试工具

**代码示例自动生成：**
```python
# Python示例
import requests
url = "https://api.promptflow.io/v1/your-endpoint"
# ... 完整可执行代码
```

---

## 🎨 UI/UX 设计

### 深色主题
- 采用 **VS Code / Linear** 风格的极客设计
- 精心调配的深色配色方案
- 流畅的页面切换动画
- 悬浮卡片效果（hover-lift）

### 交互体验
- ✨ 无刷新页面切换
- 🎯 关键操作Toast提示
- 🔔 实时状态更新
- 💬 友好的错误提示

---

## 📁 项目结构

```
promptstudio/
├── src/
│   ├── layout/
│   │   └── MainLayout.vue          # 企业级主布局（深色侧边栏）
│   ├── views/
│   │   ├── Dashboard.vue           # 仪表盘
│   │   ├── Workbench.vue           # IDE工作台
│   │   ├── Lab.vue                 # 测试实验室
│   │   ├── Registry.vue            # 资产库
│   │   ├── Deployment.vue          # 发布中心
│   │   └── Settings.vue            # 设置
│   ├── stores/
│   │   ├── user.js                 # 用户状态
│   │   └── prompt.js               # 提示词状态
│   ├── router/
│   │   └── index.js                # 路由配置
│   ├── styles/
│   │   ├── index.scss              # 全局样式
│   │   └── theme.scss              # 深色主题变量
│   ├── mock/
│   │   └── data.js                 # Mock数据
│   ├── App.vue
│   └── main.js
├── package.json
├── vite.config.js
└── README.md
```

---

## 🎯 使用场景

### 1. **AI产品团队**
- 统一管理所有提示词资产
- 版本控制确保质量稳定
- 批量测试提升效率

### 2. **开发者**
- IDE级别的编写体验
- 框架模板快速启动
- 一键发布API服务

### 3. **内容创作者**
- 模板市场获取灵感
- 协作共享优质提示词
- 数据驱动优化内容

---

## 🔧 配置说明

### 环境变量

创建 `.env.local` 文件：

```env
VITE_API_BASE_URL=https://api.yourserver.com
VITE_APP_TITLE=PromptFlow Enterprise
```

### 自定义主题

修改 `src/styles/theme.scss` 中的颜色变量：

```scss
:root {
  --primary-color: #6366f1;  // 主色调
  --bg-primary: #0a0a0f;     // 主背景
  // ... 更多变量
}
```

---

## 📝 开发指南

### 添加新页面

1. 在 `src/views/` 创建组件
2. 在 `src/router/index.js` 注册路由
3. 在导航栏配置meta信息

### 状态管理

使用Pinia进行状态管理：

```javascript
// stores/example.js
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useExampleStore = defineStore('example', () => {
  const data = ref([])
  const fetchData = async () => {
    // 异步逻辑
  }
  return { data, fetchData }
})
```

---

## 🤝 贡献指南

欢迎提交Issue和Pull Request！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启Pull Request

---

## 📄 开源协议

本项目采用 [MIT](LICENSE) 协议

---

## 🙏 致谢

- [Vue.js](https://vuejs.org/)
- [Element Plus](https://element-plus.org/)
- [Vite](https://vitejs.dev/)

---

<div align="center">

**⭐ 如果这个项目对你有帮助，请给个Star支持一下 ⭐**

Made with ❤️ by PromptFlow Team

</div>
