# 系统增强功能实现方案

## 一、场景训练详情页面（5步引导）

### 实现方案

**路由配置**：
```
/training/scenario/:id  → ScenarioTrainingDetail.vue
```

**5步实训流程**：

#### 步骤1：了解场景（Understanding）
- 📋 显示场景描述和角色设定
- ✅ 列出所有约束条件
- 🎯 展示成功标准（关键词、最低分、语气、长度）
- 按钮："理解了，下一步"

#### 步骤2：分析要求（Analysis）
- 💡 提供分析指导（折叠面板）
  - 如何分析场景需求
  - 参考优秀示例（完整展示）
  - 关键要素清单（可勾选）
- 按钮："上一步" | "开始构建"

#### 步骤3：构建提示词（Building）
- ✍️ 两种编写模式：
  - **结构化编写**：
    - 角色设定（textarea）
    - 任务描述（textarea）
    - 约束要求（textarea）
    - 示例参考（textarea，可选）
    - "生成完整提示词"按钮
  - **自由编写**：
    - 大文本框直接编写
    - 字符计数
- 快速插入：角色模板 | 任务模板 | 格式要求
- 按钮："上一步" | "测试生成"

#### 步骤4：测试生成（Testing）
- 🤖 选择模型（单选）
- 生成按钮（加载状态）
- 生成结果展示区：
  - 内容显示（pre标签）
  - 操作：复制 | 重新生成
- 初步分析：
  - 字符数（标签：偏短/合适/偏长）
  - 包含关键词数量
- 按钮："修改提示词" | "提交评估"

#### 步骤5：评估优化（Evaluation）
- 📊 评估结果展示：
  - 综合得分（大数字）
  - 是否通过（图标+文字）
  - 分项得分（进度条）：
    - 内容相关性
    - 结构完整性
    - 语言质量
    - 创新性
  - 详细反馈（卡片）
  - 优化建议列表
- 按钮："重新开始" | "修改提示词" | "发送到评估系统"

### 右侧辅助栏

**实时帮助卡片**：
- 根据当前步骤显示提示
- 时间线布局

**训练统计卡片**：
- 尝试次数
- 最高得分

**相关资源卡片**：
- 查看类似案例
- 相关技巧文档
- 寻求帮助

### 评分逻辑

```javascript
// 长度得分（25分）
const lengthScore = 符合范围 ? 25 : 15;

// 关键词得分（30分）
const keywordScore = (匹配数 / 总数) * 30;

// 结构得分（20分）
const structureScore = 有明确结构 ? 20 : 15;

// 语言质量（15分）
const languageScore = 10-15分随机;

// 创新性（10分）
const creativityScore = 5-10分随机;

// 总分
const totalScore = 以上相加;
const passed = totalScore >= 成功标准.minScore;
```

---

## 二、评估系统增强

### 1. 评估维度配置

**数据结构**：
```typescript
interface EvaluationDimension {
  id: string;
  name: string;
  description: string;
  weight: number;  // 权重0-100
  metrics: EvaluationMetric[];
  enabled: boolean;
}

interface EvaluationMetric {
  id: string;
  name: string;
  description: string;
  type: 'keyword' | 'length' | 'structure' | 'sentiment' | 'custom';
  config: any;
  weight: number;
}
```

**内置评估维度**：

1. **内容相关性**（30%）
   - 关键词匹配度
   - 主题一致性
   - 信息完整性

2. **结构完整性**（25%）
   - 逻辑连贯性
   - 段落组织
   - 格式规范性

3. **语言质量**（25%）
   - 语法正确性
   - 用词准确性
   - 表达流畅度

4. **创新性**（10%）
   - 独特视角
   - 新颖表达
   - 创意元素

5. **实用性**（10%）
   - 可操作性
   - 目标达成度
   - 受众适配度

### 2. 评估模型配置界面

**组件**：`EvaluationModelConfig.vue`

**功能模块**：

#### 模块A：评估模型选择
```vue
<el-select v-model="selectedEvaluator" placeholder="选择评估模型">
  <el-option label="GPT-4 评估" value="gpt-4" />
  <el-option label="Claude 评估" value="claude" />
  <el-option label="自定义规则评估" value="custom" />
  <el-option label="混合评估" value="hybrid" />
</el-select>
```

#### 模块B：评估维度配置
```vue
<el-table :data="dimensions">
  <el-table-column label="维度" prop="name" />
  <el-table-column label="描述" prop="description" />
  <el-table-column label="权重">
    <el-slider v-model="dim.weight" :max="100" />
  </el-table-column>
  <el-table-column label="启用">
    <el-switch v-model="dim.enabled" />
  </el-table-column>
  <el-table-column label="操作">
    <el-button @click="configureDimension(dim)">配置</el-button>
  </el-table-column>
</el-table>
```

#### 模块C：指标详细配置
```vue
<el-dialog title="配置评估维度">
  <el-form>
    <el-form-item label="维度名称">
      <el-input v-model="dimension.name" />
    </el-form-item>
    <el-form-item label="权重">
      <el-slider v-model="dimension.weight" :max="100" />
    </el-form-item>
    <el-form-item label="评估指标">
      <el-table :data="dimension.metrics">
        <el-table-column label="指标" prop="name" />
        <el-table-column label="类型" prop="type" />
        <el-table-column label="权重">
          <el-slider v-model="metric.weight" />
        </el-table-column>
      </el-table>
      <el-button @click="addMetric">添加指标</el-button>
    </el-form-item>
  </el-form>
</el-dialog>
```

#### 模块D：测评集配置
```vue
<el-card>
  <template #header>测评集配置</template>
  
  <!-- 测评集列表 -->
  <el-table :data="testSets">
    <el-table-column label="名称" prop="name" />
    <el-table-column label="测试用例数" prop="casesCount" />
    <el-table-column label="覆盖场景">
      <el-tag v-for="scenario in set.scenarios" :key="scenario">
        {{ scenario }}
      </el-tag>
    </el-table-column>
    <el-table-column label="操作">
      <el-button @click="editTestSet(set)">编辑</el-button>
      <el-button @click="runTestSet(set)">运行</el-button>
    </el-table-column>
  </el-table>
  
  <el-button @click="createTestSet">创建测评集</el-button>
</el-card>
```

### 3. 测评集管理

**测评集数据结构**：
```typescript
interface TestSet {
  id: string;
  name: string;
  description: string;
  scenarios: string[];  // 适用场景
  testCases: TestCase[];
  evaluationConfig: {
    dimensions: EvaluationDimension[];
    evaluator: string;
    threshold: number;
  };
  createdAt: string;
  updatedAt: string;
}

interface TestCase {
  id: string;
  input: string;
  expectedOutput?: string;
  expectedKeywords: string[];
  constraints: {
    minLength?: number;
    maxLength?: number;
    requiredStructure?: string[];
    tone?: string;
  };
  weight: number;
}
```

**创建测评集界面**：
```vue
<el-dialog title="创建测评集">
  <el-form>
    <el-form-item label="测评集名称">
      <el-input v-model="testSet.name" />
    </el-form-item>
    
    <el-form-item label="适用场景">
      <el-checkbox-group v-model="testSet.scenarios">
        <el-checkbox value="商业营销">商业营销</el-checkbox>
        <el-checkbox value="客户服务">客户服务</el-checkbox>
        <el-checkbox value="技术分析">技术分析</el-checkbox>
        <!-- 更多场景 -->
      </el-checkbox-group>
    </el-form-item>
    
    <el-form-item label="测试用例">
      <el-button @click="addTestCase">添加用例</el-button>
      <el-table :data="testSet.testCases">
        <el-table-column label="输入" prop="input" />
        <el-table-column label="关键词">
          <el-tag v-for="kw in testCase.expectedKeywords" :key="kw">
            {{ kw }}
          </el-tag>
        </el-table-column>
        <el-table-column label="权重" prop="weight" />
        <el-table-column label="操作">
          <el-button @click="editTestCase(testCase)">编辑</el-button>
        </el-table-column>
      </el-table>
    </el-form-item>
    
    <el-form-item label="评估配置">
      <el-button @click="showEvalConfig = true">配置评估规则</el-button>
    </el-form-item>
  </el-form>
</el-dialog>
```

### 4. 评估报告增强

**报告结构**：
```typescript
interface EnhancedEvaluationReport {
  id: string;
  projectId: string;
  testSetId?: string;
  
  // 总体评分
  overallScore: number;
  passed: boolean;
  
  // 分维度评分
  dimensionScores: {
    dimensionId: string;
    dimensionName: string;
    score: number;
    weight: number;
    details: MetricScore[];
  }[];
  
  // 详细反馈
  feedback: {
    dimension: string;
    aspect: string;
    score: number;
    comment: string;
    suggestions: string[];
  }[];
  
  // 对比分析
  comparison?: {
    previousScore: number;
    improvement: number;
    strengthAreas: string[];
    weaknessAreas: string[];
  };
  
  // 优化建议
  recommendations: {
    priority: 'high' | 'medium' | 'low';
    category: string;
    suggestion: string;
    impact: string;
  }[];
}
```

---

## 三、数据流转

### 训练 → 评估流程

```
场景训练详情页
  ↓ （步骤5：评估优化）
点击"发送到评估系统"
  ↓
创建评估项目
  - name: 场景名称
  - promptContent: 用户编写的提示词
  - generatedOutput: AI生成的内容
  - source: 'scenario-training'
  - metadata: {
      scenarioId,
      scenarioName,
      difficulty,
      attempts,
      initialScore
    }
  ↓
跳转到评估系统
  ↓
选择测评集（针对该场景的测评集）
  ↓
选择评估模型配置
  ↓
运行深度评估
  ↓
查看增强评估报告
  ↓
获取优化建议
  ↓
返回训练页面应用建议
```

---

## 四、文件清单

### 需要创建的文件

```
frontend/src/
├── views/training/
│   ├── ScenarioTrainingDetail.vue  # 场景训练详情页（5步引导）
│   └── components/
│       ├── StepUnderstanding.vue   # 步骤1组件
│       ├── StepAnalysis.vue        # 步骤2组件
│       ├── StepBuilding.vue        # 步骤3组件
│       ├── StepTesting.vue         # 步骤4组件
│       └── StepEvaluation.vue      # 步骤5组件
│
├── views/evaluation/
│   └── components/
│       ├── EvaluationModelConfig.vue      # 评估模型配置
│       ├── DimensionConfiguration.vue     # 维度配置
│       ├── TestSetManager.vue             # 测评集管理
│       ├── TestCaseEditor.vue             # 测试用例编辑器
│       └── EnhancedReportViewer.vue       # 增强报告查看器
│
├── data/
│   ├── evaluationDimensions.ts     # 评估维度定义
│   └── mockTestSets.ts             # 模拟测评集数据
│
└── stores/
    └── evaluation.ts                # 需要扩展
```

### 需要修改的文件

```
frontend/src/
├── views/training/TrainingCenterNew.vue
│   # 修改场景卡片，添加点击跳转
│
├── views/evaluation/EvaluationSystem.vue
│   # 集成新的评估配置组件
│
└── router/index.ts
    # 添加场景训练详情路由
```

---

## 五、实现优先级

### Phase 1: 场景训练详情页（核心）
1. ✅ 创建基础页面结构
2. ✅ 实现5步引导流程
3. ✅ 实现提示词编辑器
4. ✅ 实现生成和评估逻辑
5. ✅ 集成评估系统推送

### Phase 2: 评估系统增强
1. ⏳ 创建评估维度配置界面
2. ⏳ 实现测评集管理系统
3. ⏳ 创建测试用例编辑器
4. ⏳ 增强评估报告展示

### Phase 3: 数据集成和优化
1. ⏳ 完善数据流转
2. ⏳ 优化用户体验
3. ⏳ 添加更多内置测评集
4. ⏳ 性能优化

---

## 六、技术要点

### 1. 步骤导航状态管理
```javascript
const currentStep = ref(0);  // 0-4
const stepCompleted = ref([false, false, false, false, false]);
const canProceed = computed(() => {
  // 根据当前步骤检查是否可以进入下一步
});
```

### 2. 提示词模板系统
```javascript
const templates = {
  role: "你是一位{role}，具有{background}的专业背景...",
  task: "请{action}{target}。背景：{context}...",
  constraints: "要求：\n1. {constraint1}\n2. {constraint2}..."
};
```

### 3. 评分算法
- 可配置的权重系统
- 支持多种评分指标
- 支持自定义规则

### 4. 数据持久化
- LocalStorage暂存进度
- 后端API保存正式数据
- 支持断点续训

---

这是完整的实现方案，现在开始分步实现。
