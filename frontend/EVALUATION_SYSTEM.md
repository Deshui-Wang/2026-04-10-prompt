# 评估与优化系统设计文档

## 概述

评估与优化系统是PromptLab平台的核心功能模块，支持从提示词工坊和学习训练中心导入项目，进行全方位的评估、分析和优化。

## 核心功能

### 1. 项目管理

#### 项目来源
- **工坊导入**：从提示词工坊直接导入已创建的提示词项目
- **训练导入**：从学习与训练中心导入完成的任务项目
- **手动创建**：直接在评估系统中创建新的评估项目

#### 项目数据结构
```typescript
interface EvaluationProject {
  id: string;                    // 项目唯一标识
  name: string;                  // 项目名称
  source: 'workshop' | 'training' | 'manual';  // 来源
  promptContent: string;         // 提示词内容
  modelResponse?: string;        // 模型响应（可选）
  metadata?: {                   // 元数据
    taskId?: string;
    taskName?: string;
    difficulty?: string;
    category?: string;
  };
  createdAt: string;            // 创建时间
}
```

### 2. 评估流程

#### 4步评估流程

**步骤1：选择项目**
- 从项目列表中选择待评估的项目
- 支持按来源筛选（工坊/训练/手动）
- 显示项目详细信息和元数据

**步骤2：配置模型**
- 选择评估使用的LLM模型
- 支持的模型：
  - 智谱 GLM-4
  - 文心 ERNIE
  - Kimi
  - 通义千问 VL（多模态）
  - GPT-4V（多模态）

- 模型参数配置：
  - **Temperature** (0-2)：控制输出随机性
  - **Max Tokens** (100-4000)：最大生成长度
  - **Top P** (0-1)：核采样参数
  - **Frequency Penalty** (0-2)：降低重复
  - **Presence Penalty** (0-2)：鼓励新话题
  - **Stop Sequences**：停止生成序列
  - **Timeout**：超时设置

- 快速预设：
  - 精确模式：temperature=0.1, topP=0.5
  - 平衡模式：temperature=0.7, topP=0.9
  - 创造模式：temperature=1.2, topP=0.95

**步骤3：选择评测集**
- 从预定义评测集中选择
- 评测集包含：
  - 测试用例（inputs + expected outputs）
  - 评估规则（keyword/format/length/sentiment/custom）
  - 权重配置

- 支持创建自定义评测集

**步骤4：执行评估**
- 实时显示评估进度
- 执行步骤可视化：
  1. 初始化评估环境
  2. 加载模型配置
  3. 准备测试用例
  4. 执行批量评测
  5. 分析评测结果
  6. 生成评估报告

### 3. 评测报告

#### 报告摘要
- **测试用例总数**：执行的测试用例数量
- **通过用例数**：通过评估的用例数
- **通过率**：通过用例占总用例的百分比
- **平均得分**：所有用例的平均分数（0-100）
- **总耗时**：完整评测流程的执行时间

#### 详细结果
每个测试用例包含：
- 输入内容
- 模型输出
- 通过/失败状态
- 综合得分
- 规则评估详情
- 执行时间

#### 统计分析
- **得分分布**：
  - 90-100分（优秀）
  - 80-89分（良好）
  - 70-79分（中等）
  - 60-69分（及格）
  - 0-59分（不及格）

- **执行时间分析**：
  - 总耗时
  - 平均耗时
  - 最快/最慢用例

#### 评级系统
基于平均得分的5星评级：
- ⭐ (0-59分)：需改进
- ⭐⭐ (60-69分)：及格
- ⭐⭐⭐ (70-79分)：良好
- ⭐⭐⭐⭐ (80-89分)：优秀
- ⭐⭐⭐⭐⭐ (90-100分)：卓越

### 4. 评价机制

#### 评估规则类型

**1. 关键词规则 (keyword)**
- 检查输出是否包含预期关键词
- 配置参数：
  - `minCoverage`: 最小覆盖率（0-1）
  - `keywords`: 关键词列表
- 权重可配置

**2. 格式规则 (format)**
- 检查输出格式是否符合要求
- 配置参数：
  - `hasSteps`: 是否包含步骤
  - `hasSections`: 是否有章节
  - `pattern`: 正则表达式模式
- 适用于结构化输出

**3. 长度规则 (length)**
- 检查输出长度是否在范围内
- 配置参数：
  - `minLength`: 最小长度
  - `maxLength`: 最大长度
- 确保输出适度

**4. 情感规则 (sentiment)**
- 分析输出的情感倾向
- 配置参数：
  - `minSentiment`: 最小情感分数（0-1）
  - `targetSentiment`: 目标情感（positive/neutral/negative）
- 适用于营销文案等

**5. 自定义规则 (custom)**
- 用户自定义评估逻辑
- 灵活配置
- 支持复杂评估场景

#### 综合评分算法
```
综合得分 = Σ(规则得分 × 规则权重) / Σ(规则权重)
```

### 5. 优化建议系统

#### 建议生成机制
基于评测结果自动分析并生成优化建议，按优先级排序：

**高优先级建议**（需立即处理）
- 结构优化：提示词缺乏清晰结构
- 明确性提升：指令不够明确具体

**中优先级建议**（建议处理）
- 具体性增强：缺少关键细节要求
- 上下文补充：缺少必要背景信息

**低优先级建议**（可选处理）
- 格式规范：输出格式需要明确
- 语言优化：措辞可以更精准

#### 建议类型

**1. 结构优化 (structure)**
- 问题：提示词结构混乱
- 建议：使用角色-任务-要求的清晰结构
- 示例：
  ```
  优化前：写一篇产品介绍
  
  优化后：
  # 角色
  你是一位专业的产品文案撰写专家
  
  # 任务
  为以下产品撰写吸引人的介绍文案
  
  # 要求
  - 突出产品核心卖点
  - 使用生动的描述语言
  - 字数控制在200字左右
  ```

**2. 明确性改进 (clarity)**
- 问题：指令模糊不清
- 建议：使用明确的动词和约束条件
- 避免"好一点"、"更好"等模糊表达

**3. 具体性提升 (specificity)**
- 问题：缺少具体要求
- 建议：列出必须包含的信息点
- 明确需要避免的内容

**4. 上下文补充 (context)**
- 问题：缺少背景信息
- 建议：提供目标受众、使用场景等上下文
- 帮助模型更好理解任务

**5. 格式规范 (format)**
- 问题：输出格式不明确
- 建议：指定Markdown、JSON等格式
- 提供输出样例

#### 建议应用
- **一键应用**：直接将建议应用到提示词
- **批量导出**：导出所有建议为文本文件
- **忽略功能**：标记不相关的建议

### 6. 自动优化器

#### 优化目标
- **提高简洁性**：减少冗余表达，提炼核心要点
- **增强创造性**：增加开放性，鼓励创新思维
- **提升专业性**：使用专业术语，提高权威感
- **改善结构**：优化组织逻辑，提高可读性
- **增加细节**：补充具体要求，减少歧义

#### 工作流程
1. 选择基准提示词（来自评估项目）
2. 设定优化目标
3. 配置变体数量（1-5个）
4. 自动生成优化变体
5. 显示每个变体的改动点
6. 可选：对变体进行评估
7. 选择最佳变体应用

#### 变体生成
每个变体包含：
- 优化后的提示词内容
- 改动点列表（如"添加角色定义"、"明确输出格式"）
- 可选的评估得分
- 应用和再评估操作

## 数据流转

### 从工坊导入
```
PromptWorkshop → 保存提示词 → 发送到评估 → EvaluationSystem.addProject()
```

### 从训练导入
```
TrainingCenter → 完成任务 → 提交评估 → EvaluationSystem.addProject()
```

### 评估流程
```
选择项目 → 配置模型 → 选择评测集 → 执行评估 → 生成报告 → 查看建议 → 应用优化
```

### 优化循环
```
评估报告 → 生成建议 → 应用建议 → 重新评估 → 对比结果 → 持续优化
```

## 组件架构

```
EvaluationSystem.vue (主容器)
├── ProjectList.vue (项目列表)
├── EvaluationFlow.vue (评估流程)
├── ReportViewer.vue (报告查看器)
├── OptimizationSuggestions.vue (优化建议)
└── ModelConfigDialog.vue (模型配置对话框)
```

## 状态管理

使用Pinia store管理评估系统状态：

```typescript
// stores/evaluation.ts
- projects: EvaluationProject[]        // 所有评估项目
- evalSets: EvalSet[]                  // 评测集
- reports: EvalReport[]                // 评测报告
- optimizationTasks: OptimizationTask[] // 优化任务
- currentProject: EvaluationProject    // 当前项目
- currentReport: EvalReport            // 当前报告
```

## API接口

### 评估相关
- `POST /api/evaluation/projects` - 创建评估项目
- `GET /api/evaluation/projects` - 获取项目列表
- `POST /api/evaluation/run` - 运行评估
- `GET /api/evaluation/reports/:id` - 获取报告详情

### 评测集相关
- `GET /api/eval-sets` - 获取评测集列表
- `POST /api/eval-sets` - 创建评测集
- `PUT /api/eval-sets/:id` - 更新评测集

### 优化相关
- `POST /api/optimizer/generate` - 生成优化变体
- `POST /api/optimizer/suggestions` - 获取优化建议
- `POST /api/optimizer/apply` - 应用优化建议

## 使用示例

### 1. 从工坊导入并评估
```typescript
// 在PromptWorkshop中
const sendToEvaluation = () => {
  const project = evaluationStore.addProject({
    name: '产品文案项目',
    source: 'workshop',
    promptContent: currentPrompt.value,
    metadata: {
      category: '营销文案'
    }
  });
  
  router.push('/evaluation');
};
```

### 2. 运行完整评估
```typescript
// 选择项目、模型、评测集后
const report = await evaluationStore.runEvaluation(
  projectId,
  evalSetId,
  modelId
);

// 查看报告
currentView.value = 'report';
```

### 3. 应用优化建议
```typescript
const suggestions = evaluationStore.generateSuggestions(reportId);

// 应用某个建议
const applySuggestion = (suggestion) => {
  // 更新提示词内容
  project.promptContent = applyOptimization(
    project.promptContent,
    suggestion
  );
  
  // 重新评估
  runEvaluation();
};
```

### 4. 使用自动优化器
```typescript
const task = await evaluationStore.createOptimizationTask(
  projectId,
  'concise' // 优化目标
);

// 查看生成的变体
task.variants.forEach(variant => {
  console.log(variant.content);
  console.log(variant.changes);
});

// 选择最佳变体
const best = task.variants.find(v => v.id === task.bestVariantId);
```

## 扩展性

### 添加新的评估规则
```typescript
// 在stores/evaluation.ts中定义新规则类型
type NewRuleType = 'custom-rule';

// 实现规则逻辑
const evaluateCustomRule = (output: string, config: any) => {
  // 自定义评估逻辑
  return {
    passed: boolean,
    score: number,
    details: string
  };
};
```

### 集成外部评估服务
```typescript
// 调用第三方API进行评估
const externalEvaluation = async (prompt: string, response: string) => {
  const result = await fetch('https://api.example.com/evaluate', {
    method: 'POST',
    body: JSON.stringify({ prompt, response })
  });
  
  return result.json();
};
```

## 最佳实践

1. **选择合适的评测集**：根据提示词类型选择对应的评测集
2. **配置合理的模型参数**：根据任务特点调整temperature等参数
3. **关注高优先级建议**：优先处理影响较大的优化建议
4. **迭代优化**：多次评估-优化循环，持续提升质量
5. **保存评估历史**：便于对比不同版本的效果

## 未来规划

- [ ] 支持A/B测试对比
- [ ] 集成人工评审功能
- [ ] 添加更多预定义评测集
- [ ] 支持团队协作评估
- [ ] 导出专业评估报告（PDF）
- [ ] 集成成本分析（Token消耗）
- [ ] 支持批量项目评估
- [ ] 添加评估数据分析和可视化
