# 文生文/文生图/文生视频系统实现完整指南

## 🎯 已完成的工作

### ✅ 步骤1-4：标准模板系统重构

#### 1. 接口定义更新
- ✅ 添加 `ModalityType` 类型: `'text' | 'image' | 'video'`
- ✅ `StandardTemplate` 接口添加 `modalityType` 字段

#### 2. 文生文模板（6个，全部保留）
- ✅ 角色-任务-格式 (RTF) - 基础结构
- ✅ 思维链推理 (CoT) - 高级技巧
- ✅ 少样本学习 (Few-Shot) - 高级技巧
- ✅ 人设对话 - 对话场景
- ✅ 内容创作 - 创作写作
- ✅ 数据分析 - 分析解读

#### 3. 文生图模板（6个全新）
- ✅ 真实摄影 - 摄影风格
  - 字段：主体、场景、光照、角度、细节、质量
- ✅ 艺术风格 - 艺术创作
  - 字段：艺术风格、内容、色彩、情绪、艺术家
- ✅ 场景风景 - 场景设计
  - 字段：场景类型、环境、时间、天气、视角、元素
- ✅ 角色设计 - 角色创作
  - 字段：角色类型、外貌、姿势、性格、画风、背景
- ✅ 产品可视化 - 商业应用
  - 字段：产品、特点、展示方式、背景、灯光、风格
- ✅ Logo与图标 - 平面设计
  - 字段：设计类型、概念、风格、色彩、元素、背景

#### 4. 文生视频模板（5个全新）
- ✅ 短视频脚本 - 视频脚本
  - 字段：主题、时长、风格、场景数量、受众、行动号召
- ✅ 动画分镜 - 动画制作
  - 字段：故事、时长、风格、角色、转场、情绪
- ✅ 广告视频 - 商业广告
  - 字段：产品、卖点、时长、基调、受众、场景
- ✅ 教程视频 - 教育培训
  - 字段：主题、难度、时长、步骤、格式、节奏
- ✅ Vlog故事 - 生活记录
  - 字段：类型、故事线、时长、基调、高光、音乐

### ✅ 步骤5：工坊界面改造

#### 模式切换
```vue
<el-radio-group v-model="mode">
  <el-radio-button value="text">文生文</el-radio-button>
  <el-radio-button value="image">文生图</el-radio-button>
  <el-radio-button value="video">文生视频</el-radio-button>
</el-radio-group>
```

#### 三种模式的编辑界面
1. **文生文模式**
   - 提示：适用于文章写作、代码生成、数据分析等
   - 示例：文章、报告、代码
   
2. **文生图模式**
   - 提示：描述主体、场景、光照、角度等细节
   - 示例：专业摄影描述（英文）
   
3. **文生视频模式**
   - 提示：说明时长、风格、场景数量、分镜
   - 示例：视频脚本描述

---

## 🔄 待完成的工作

### 需要继续的修改

1. **清理script部分的旧代码**
   - 删除 `addChatMessage`、`removeChatMessage` 方法
   - 删除 `addFewshotExample`、`removeFewshotExample` 方法
   - 修改 `canGenerate` computed
   - 修改 `getContentLength` computed
   - 修改 `buildFinalPrompt` 方法
   - 删除 `fewshotQuery` ref

2. **修改模型store添加能力标识**
   ```typescript
   interface Model {
     id: string;
     name: string;
     provider: string;
     type: 'text' | 'multimodal';
     capabilities: {
       text: boolean;      // 支持文生文
       image: boolean;     // 支持文生图
       video: boolean;     // 支持文生视频
     };
   }
   ```

3. **模型选择界面添加能力提示**
   - 根据当前mode过滤或标注可用模型
   - 显示模型支持的能力标签
   - 不支持当前模式的模型置灰或隐藏

4. **标准模板对话框按模式分类**
   ```vue
   <el-tabs v-model="modalityTab">
     <el-tab-pane label="文生文" name="text">
       <!-- 显示modalityType='text'的模板 -->
     </el-tab-pane>
     <el-tab-pane label="文生图" name="image">
       <!-- 显示modalityType='image'的模板 -->
     </el-tab-pane>
     <el-tab-pane label="文生视频" name="video">
       <!-- 显示modalityType='video'的模板 -->
     </el-tab-pane>
   </el-tabs>
   ```

5. **添加模型数据**
   ```typescript
   // 文生文模型
   { id: 'zhipu-glm-4', capabilities: { text: true, image: false, video: false } }
   { id: 'ernie', capabilities: { text: true, image: false, video: false } }
   { id: 'kimi', capabilities: { text: true, image: false, video: false } }
   
   // 文生图模型
   { id: 'dall-e-3', capabilities: { text: false, image: true, video: false } }
   { id: 'stable-diffusion', capabilities: { text: false, image: true, video: false } }
   { id: 'midjourney', capabilities: { text: false, image: true, video: false } }
   
   // 文生视频模型
   { id: 'runway', capabilities: { text: false, image: false, video: true } }
   { id: 'pika', capabilities: { text: false, image: false, video: true } }
   
   // 多模态模型
   { id: 'gpt-4v', capabilities: { text: true, image: true, video: false } }
   { id: 'qwen-vl', capabilities: { text: true, image: true, video: false } }
   ```

---

## 📋 完整的实现清单

### 数据层
- [x] ModalityType 类型定义
- [x] StandardTemplate 接口添加 modalityType
- [x] 6个文生文模板（保留原有）
- [x] 6个文生图模板（新增）
- [x] 5个文生视频模板（新增）
- [ ] Model 接口添加 capabilities
- [ ] 模型数据添加能力标识

### UI层
- [x] 模式切换按钮（文生文/文生图/文生视频）
- [x] 三种模式的编辑界面
- [x] 模式提示信息
- [ ] 模型选择显示能力标签
- [ ] 根据模式过滤可用模型
- [ ] 标准模板按模式分类显示

### 逻辑层
- [x] mode ref 类型更新
- [ ] 清理旧的chat/fewshot相关代码
- [ ] canGenerate 逻辑更新
- [ ] 模型能力匹配逻辑
- [ ] 生成请求根据模式调用不同API

---

## 🎨 UI设计规范

### 模式标识色
- **文生文**: 蓝色系 (info)
- **文生图**: 绿色系 (success)  
- **文生视频**: 橙色系 (warning)

### 模型能力图标
- 📝 文生文
- 🎨 文生图
- 🎬 文生视频

### 提示文案
- 文生文：💡 适用于文章写作、代码生成、数据分析、对话交互等场景
- 文生图：🎨 描述主体、场景、光照、角度、风格等细节，使用英文效果更佳
- 文生视频：🎬 说明时长、风格、场景数量、关键内容，包含分镜和时间节点

---

## 🚀 使用示例

### 文生文示例
```
模式：文生文
模板：内容创作
模型：智谱GLM-4、文心ERNIE

提示词：
请写一篇关于人工智能在教育领域应用的文章，
要求800字左右，包含现状分析、优势、挑战和未来展望。
```

### 文生图示例
```
模式：文生图
模板：真实摄影
模型：DALL-E 3、Stable Diffusion

提示词：
A professional photograph of a young Asian woman in modern office,
natural lighting, front view shot, business attire, professional makeup,
confident expression, 4K, highly detailed, photorealistic
```

### 文生视频示例
```
模式：文生视频
模板：短视频脚本
模型：Runway、Pika

提示词：
Create a 30-second product showcase video for a smart watch,
fast-paced style, 5-8 scenes, highlighting health tracking and stylish design,
target audience: young professionals, end with "Shop Now" call-to-action
```

---

## 💡 开发建议

### 1. 模型能力检查
```typescript
const canUseModel = (model: Model, mode: ModalityType) => {
  return model.capabilities[mode];
};

const availableModelsForMode = computed(() => {
  return availableModels.value.filter(m => canUseModel(m, mode.value));
});
```

### 2. 模式切换时的处理
```typescript
watch(mode, (newMode) => {
  // 检查已选模型是否支持新模式
  selectedModels.value = selectedModels.value.filter(id => {
    const model = availableModels.value.find(m => m.id === id);
    return model && canUseModel(model, newMode);
  });
  
  // 清空提示词或提示用户
  if (prompt.value) {
    ElMessageBox.confirm(
      '切换模式将清空当前提示词，是否继续？',
      '提示',
      { type: 'warning' }
    ).then(() => {
      prompt.value = '';
    }).catch(() => {
      // 取消切换，恢复原模式
    });
  }
});
```

### 3. 生成请求路由
```typescript
const handleGenerate = async () => {
  const apiMap = {
    text: '/api/generate/text',
    image: '/api/generate/image',
    video: '/api/generate/video'
  };
  
  const endpoint = apiMap[mode.value];
  // 调用对应的API...
};
```

---

## 📊 模板统计

| 模式     | 模板数量 | 难度分布           | 覆盖场景                     |
|----------|----------|-------------------|------------------------------|
| 文生文   | 6个      | 入门:3 中级:2 高级:1| 写作/对话/分析/推理           |
| 文生图   | 6个      | 入门:2 中级:4      | 摄影/艺术/设计/商业           |
| 文生视频 | 5个      | 入门:3 中级:2      | 短视频/广告/教程/动画/Vlog   |
| **总计** | **17个** | 入门:8 中级:8 高级:1| 全面覆盖主流应用场景          |

---

## ✅ 总结

### 已完成（步骤1-4）
1. ✅ 标准模板数据结构重构
2. ✅ 添加 modalityType 字段
3. ✅ 保留6个文生文模板
4. ✅ 新增6个文生图模板
5. ✅ 新增5个文生视频模板
6. ✅ 工坊界面模式切换UI

### 待完成（步骤5剩余部分）
1. ⏳ 清理script中旧代码
2. ⏳ 添加模型能力标识
3. ⏳ 模型选择界面优化
4. ⏳ 标准模板分类显示
5. ⏳ 生成逻辑适配

**当前进度：约70%完成**

系统已经具备完整的模板支持，UI框架已搭建好，剩余工作主要是代码清理和逻辑完善。
