# 工坊模板库集成文档

## 📚 功能说明

成功将**提示词工坊的标准模板库**集成到**评估系统的提示词优化器**中，实现真实的模板共享和导入功能。

---

## ✨ 实现的功能

### 1. 真实数据源集成

**数据来源：**
```javascript
import { standardTemplates } from '@/data/standardTemplates';
```

**说明：**
- 使用工坊实际的标准模板数据（`standardTemplates.js`）
- 不是mock数据，是真实可用的模板库
- 与工坊共享同一套模板定义

---

### 2. 模板分类展示

**按模态类型分类：**
```
📋 全部模板  |  📝 文生文  |  🎨 文生图  |  🎬 文生视频
```

**分类逻辑：**
```javascript
const workshopTemplatesByCategory = computed(() => {
  const categories = {
    text: [],      // 文生文模板
    image: [],     // 文生图模板
    video: [],     // 文生视频模板
    all: []        // 全部模板
  };
  
  workshopStandardTemplates.value.forEach(template => {
    const modalityType = template.modalityType || 'text';
    if (categories[modalityType]) {
      categories[modalityType].push(template);
    }
    categories.all.push(template);
  });
  
  return categories;
});
```

---

### 3. 模板库对话框

**界面布局：**
```
┌─────────────────────────────────────────────────┐
│  📚 从工坊标准模板库导入                         │
├─────────────────────────────────────────────────┤
│  提示：从提示词工坊的标准模板库中选择...         │
├─────────────────────────────────────────────────┤
│  📊 统计信息                                     │
│  共 X 个标准模板 | 文生文: X | 文生图: X | 文生视频: X │
├─────────────────────────────────────────────────┤
│  [📋全部] [📝文生文] [🎨文生图] [🎬文生视频]      │
├─────────────────────────────────────────────────┤
│  ┌──────────┐ ┌──────────┐ ┌──────────┐        │
│  │ 📐 [入门] │ │ 🧠 [进阶] │ │ 🎨 [入门] │        │
│  │ RTF框架  │ │ CoT推理  │ │ 图像提示 │        │
│  │ 最经典的 │ │ 引导AI逐 │ │ 生成精美 │        │
│  │ 提示词... │ │ 步思考... │ │ 的图像... │        │
│  │───────── │ │───────── │ │───────── │        │
│  │ 基础结构 │ │ 高级技巧 │ │ 图像生成 │        │
│  └──────────┘ └──────────┘ └──────────┘        │
└─────────────────────────────────────────────────┘
```

**显示信息：**
- ✅ 模板图标（emoji）
- ✅ 难度标签（入门/进阶/高级）
- ✅ 模态类型标签（文生文/文生图/文生视频）
- ✅ 模板名称
- ✅ 模板描述
- ✅ 所属分类

---

### 4. 智能模板加载

**加载逻辑：**
```javascript
const loadWorkshopStandardTemplate = (template) => {
  // 1. 生成示例提示词
  const exampleValues = {};
  template.fields.forEach(field => {
    if (field.example) {
      exampleValues[field.id] = field.example;
    } else if (field.type === 'tags') {
      exampleValues[field.id] = [];
    } else if (field.type === 'select' && field.options) {
      exampleValues[field.id] = field.options[0];
    } else {
      exampleValues[field.id] = field.placeholder || '';
    }
  });
  
  // 2. 使用模板的generatePrompt方法
  const generatedPrompt = template.generatePrompt 
    ? template.generatePrompt(exampleValues) 
    : `模板说明...`;
  
  // 3. 填充到输入框
  promptInput.value = generatedPrompt;
  
  // 4. 关闭对话框
  showTemplateLibrary.value = false;
  
  // 5. 成功提示
  ElMessage.success({
    message: `已导入工坊标准模板"${template.name}"`,
    duration: 3000,
    showClose: true
  });
};
```

**特点：**
- 自动填充字段示例值
- 使用模板的`generatePrompt`方法生成提示词
- 生成的提示词结构完整，可直接使用
- 用户可以在生成的基础上修改

---

## 📊 模板库统计

### 工坊标准模板包含：

根据`standardTemplates.js`中的实际数据：

#### **文生文模板**
- 角色-任务-格式 (RTF) - 入门
- 思维链推理 (CoT) - 进阶
- CRISPE框架 - 进阶
- Few-Shot学习 - 中级
- 等等...

#### **文生图模板**
- 图像生成提示 - 入门
- 风格化图像 - 进阶
- 商业摄影 - 高级
- 等等...

#### **文生视频模板**
- 视频脚本 - 入门
- 动画场景 - 进阶
- 等等...

**实际数量：** 根据`standardTemplates`数组的长度动态显示

---

## 🎯 使用流程

### 用户操作流程：

```
1. 进入"评估与优化"模块
   ↓
2. 切换到"✨ 提示词优化"标签
   ↓
3. 在步骤1，点击"从模板库导入"按钮
   ↓
4. 打开"📚 从工坊标准模板库导入"对话框
   ↓
5. 浏览不同分类的模板
   - 📋 全部模板
   - 📝 文生文
   - 🎨 文生图
   - 🎬 文生视频
   ↓
6. 点击任意模板卡片
   ↓
7. 模板自动生成提示词并填充到输入框
   ↓
8. 对话框自动关闭
   ↓
9. 用户可以修改生成的提示词
   ↓
10. 点击"下一步"继续优化流程
```

---

## 🔧 技术实现细节

### 数据流

```
standardTemplates.js
        ↓
workshopStandardTemplates (computed)
        ↓
workshopTemplatesByCategory (computed)
        ↓
模板库对话框显示
        ↓
用户选择模板
        ↓
loadWorkshopStandardTemplate()
        ↓
generatePrompt()
        ↓
promptInput.value = 生成的提示词
```

### 响应式数据

```javascript
// 计算属性 - 工坊标准模板
const workshopStandardTemplates = computed(() => standardTemplates);

// 计算属性 - 按类别分组
const workshopTemplatesByCategory = computed(() => {
  // 分类逻辑
});

// 响应式状态
const showTemplateLibrary = ref(false);
const activeTemplateCategory = ref('all');
```

### 模板字段处理

**标准模板字段类型：**
- `text` - 单行文本
- `textarea` - 多行文本
- `select` - 下拉选择
- `tags` - 标签列表

**生成策略：**
1. 优先使用`field.example`
2. 标签类型初始化为空数组
3. 选择类型使用第一个选项
4. 其他使用`placeholder`

---

## 🎨 界面特性

### 卡片设计

**标签配色：**
- 🟢 入门 - `success`（绿色）
- 🟠 进阶 - `warning`（橙色）
- 🔴 高级 - `danger`（红色）

**模态标签：**
- 📝 文生文 - 默认色
- 🎨 文生图 - `success`（绿色）
- 🎬 文生视频 - `warning`（橙色）

### 交互效果

```css
.library-template-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
  border-color: var(--primary-color);
}
```

- ✅ 悬停抬升效果
- ✅ 阴影增强
- ✅ 边框高亮
- ✅ 平滑过渡动画

---

## 📝 代码示例

### 导入模板数据
```javascript
import { standardTemplates } from '@/data/standardTemplates';
```

### 使用模板
```javascript
// 显示模板库
showTemplateLibrary.value = true;

// 加载模板
loadWorkshopStandardTemplate(template);
```

### 生成提示词
```javascript
const generatedPrompt = template.generatePrompt({
  role: '专业的产品文案撰写专家',
  task: '为智能手表产品撰写吸引人的介绍文案',
  // ... 其他字段
});
```

---

## ✅ 功能验证清单

- [x] 从工坊导入真实模板数据
- [x] 按模态类型正确分类
- [x] 显示模板统计信息
- [x] 支持全部/文生文/文生图/文生视频切换
- [x] 显示难度和模态标签
- [x] 点击模板卡片加载
- [x] 使用generatePrompt生成提示词
- [x] 填充到输入框
- [x] 自动关闭对话框
- [x] 成功提示消息
- [x] 悬停交互效果
- [x] 响应式布局

---

## 🚀 优势

### 1. **真实数据共享**
- 与工坊共用同一套模板
- 数据同步更新
- 避免重复维护

### 2. **无缝集成**
- 一键导入
- 自动生成提示词
- 即用即走

### 3. **分类清晰**
- 按模态分类
- 统计信息直观
- 快速定位需要的模板

### 4. **智能生成**
- 自动填充示例
- 结构完整
- 可直接使用或修改

### 5. **用户友好**
- 界面美观
- 交互流畅
- 提示明确

---

## 📚 模板示例

### RTF框架模板生成效果

**选择模板：** 角色-任务-格式 (RTF)

**生成的提示词：**
```
# 角色
你是一位拥有10年经验的资深产品经理

# 任务
请为我们的新产品撰写一份营销文案，突出产品的核心优势

# 要求
- 字数200字左右
- 突出健康监测功能
- 使用积极的语气

# 输出格式
自然文本

# 语气风格
专业正式
```

**用户可以：**
- 直接使用这个提示词
- 修改任意字段内容
- 继续下一步优化

---

## 🔮 未来扩展

### 可能的改进方向

1. **搜索功能**
   - 按名称搜索模板
   - 按分类筛选
   - 按难度过滤

2. **收藏功能**
   - 收藏常用模板
   - 快速访问

3. **最近使用**
   - 记录使用历史
   - 推荐常用模板

4. **自定义模板**
   - 保存优化后的提示词为模板
   - 分享到模板库

5. **模板预览**
   - 悬停显示完整信息
   - 查看字段说明

---

## 📊 性能优化

### Computed属性

使用`computed`而非`ref`存储分类数据：
```javascript
const workshopTemplatesByCategory = computed(() => {
  // 自动响应standardTemplates变化
  // 避免手动维护
});
```

**优势：**
- 自动缓存
- 响应式更新
- 无需手动同步

---

## 🎉 总结

成功实现了评估系统与工坊的模板库集成，用户现在可以：

✅ **从评估优化器直接访问工坊的所有标准模板**  
✅ **一键导入并生成结构化提示词**  
✅ **按模态类型浏览和筛选模板**  
✅ **查看难度和分类信息**  
✅ **无缝的用户体验**

这实现了真正的模块间数据共享和功能协同！

---

**版本：** v2.2.0  
**更新时间：** 2024-11-20  
**状态：** ✅ 已完成并可用
