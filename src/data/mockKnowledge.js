// 知识中心 Mock 数据 - 提示词工程知识库

// export interface KnowledgeArticle {
//   id: string;
//   title: string;
//   category: string;
//   subcategory;
//   industry;
//   difficulty;
//   author: string;
//   publishDate: string;
//   readTime: number;
//   tags: string[];
//   summary: string;
//   content: string;
//   relatedTasks[];
//   examples[];
//   canAddToNotes: boolean;
// }

// export interface CodeExample {
//   id: string;
//   title: string;
//   prompt: string;
//   expectedOutput;
//   model;
//   reproducible: boolean;
// }

// export interface KnowledgeCategory {
//   id: string;
//   name: string;
//   description: string;
//   icon: string;
//   subcategories: string[];
// }

// 知识分类体系
export const knowledgeCategories = [
  {
    id: 'cat_basics',
    name: '基础理论',
    description: 'Prompt Engineering核心概念与原理',
    icon: '📚',
    subcategories: ['提示词基础', 'LLM原理', 'Transformer架构', '注意力机制']
  },
  {
    id: 'cat_techniques',
    name: '技术方法',
    description: '各类提示词工程技术与最佳实践',
    icon: '🛠️',
    subcategories: ['Few-shot学习', 'Chain-of-Thought', 'ReAct', 'Self-Consistency']
  },
  {
    id: 'cat_scenarios',
    name: '场景应用',
    description: '不同行业与场景的应用实践',
    icon: '🎯',
    subcategories: ['文案创作', '代码生成', '数据分析', '客户服务', '教育培训']
  },
  {
    id: 'cat_models',
    name: '模型特性',
    description: '国内外主流大模型的特点与使用',
    icon: '🤖',
    subcategories: ['GPT系列', '智谱AI', '百度文心', 'Kimi', '通义千问']
  },
  {
    id: 'cat_ethics',
    name: '伦理安全',
    description: 'AI伦理、安全与负责任使用',
    icon: '🛡️',
    subcategories: ['偏见与公平', '隐私保护', '内容安全', '法律合规']
  }
];

// 知识文章库（部分示例）
export const knowledgeArticles = [
  {
    id: 'article_001',
    title: 'Prompt Engineering完全入门指南',
    category: '基础理论',
    subcategory: '提示词基础',
    difficulty: 'beginner',
    author: 'PromptLab团队',
    publishDate: '2024-01-15',
    readTime: 15,
    tags: ['入门', '基础', '概念'],
    summary: '全面介绍什么是Prompt Engineering，为什么重要，以及如何开始。',
    content: `# Prompt Engineering完全入门指南

## 什么是Prompt？
Prompt（提示词）是我们与大语言模型（LLM）交互的"指令"。就像你对助手说话一样，提示词告诉AI你需要什么。

## 为什么需要Prompt Engineering？
- **控制输出**：精确的提示词能得到更准确的结果
- **提升效率**：好的提示词减少迭代次数
- **发挥潜力**：释放模型的最大能力

## 核心原则
1. **清晰具体**：明确告诉模型你要什么
2. **提供上下文**：给出必要的背景信息
3. **设定角色**：让模型扮演专家角色
4. **分步引导**：复杂任务拆解成步骤

## 第一个提示词
❌ 不好的示例：写一篇文章
✅ 好的示例：你是一位科技博主，请写一篇800字的文章，介绍ChatGPT的工作原理，目标读者是非技术背景的普通用户。

## 延伸学习
- Few-shot Learning（少样本学习）
- Chain-of-Thought（思维链）
- 提示词模板化`,
    canAddToNotes: true,
    relatedTasks: ['task_001', 'task_002'],
    examples: [
      {
        id: 'ex_001_1',
        title: '基础提示词示例',
        prompt: '你是一位科技博主，请用通俗易懂的语言解释"神经网络"这个概念，字数控制在200字以内。',
        expectedOutput: '神经网络就像人脑的简化版。想象一下，你的大脑有无数神经元相互连接，信息在它们之间传递。人工神经网络也是这样：由许多"人工神经元"组成，每个都能接收信息、处理后传给下一个。通过大量训练，这些连接会变得"聪明"——就像你通过练习学会骑自行车一样。现在AI能认人脸、翻译语言，都是神经网络学习的结果。简单说，它是让计算机模仿人脑学习的技术。',
        model: 'GPT-4',
        reproducible: true
      }
    ]
  },
  {
    id: 'article_002',
    title: 'Chain-of-Thought：让AI学会思考',
    category: '技术方法',
    subcategory: 'Chain-of-Thought',
    difficulty: 'intermediate',
    author: '张研究员',
    publishDate: '2024-02-20',
    readTime: 20,
    tags: ['CoT', '推理', '高级技巧'],
    summary: '深入理解思维链提示技术，显著提升模型推理能力。',
    content: `# Chain-of-Thought：让AI学会思考

## 什么是CoT？
Chain-of-Thought（CoT）是一种让模型"展示推理过程"的提示技术。不是直接要答案，而是让模型像人一样一步步思考。

## 为什么有效？
研究表明，CoT能将复杂推理任务的准确率提升20-50%。原因是：
- 分解复杂问题
- 避免跳步错误
- 便于发现逻辑漏洞

## 使用方法

### 1. Zero-shot CoT
最简单：在问题后加"让我们一步步思考"

\`\`\`
问题：一个班级有30人，其中60%是女生，女生中又有40%戴眼镜。戴眼镜的女生有多少人？

提示词：让我们一步步思考这个问题。
\`\`\`

### 2. Few-shot CoT  
提供思考过程的示例

\`\`\`
示例：
Q: 我有10个苹果，吃了3个，又买了5个，现在有多少个？
A: 让我们分步计算：
1. 初始：10个苹果
2. 吃了3个：10 - 3 = 7个
3. 又买了5个：7 + 5 = 12个
答案：12个

现在请解决：...
\`\`\`

## 应用场景
- 数学题求解
- 逻辑推理
- 代码调试
- 复杂决策

## 注意事项
- 适合推理任务，不适合创意写作
- Token消耗会增加
- 某些简单任务反而变复杂`,
    canAddToNotes: true,
    relatedTasks: ['task_003'],
    examples: [
      {
        id: 'ex_002_1',
        title: 'CoT数学推理',
        prompt: `问题：小明有20元，买了3支笔每支2.5元，又买了一本书花了8元。他还剩多少钱？

请一步步计算并说明推理过程。`,
        expectedOutput: `让我一步步计算：

步骤1：计算买笔的花费
- 3支笔，每支2.5元
- 总花费 = 3 × 2.5 = 7.5元

步骤2：计算总支出
- 笔的花费：7.5元
- 书的花费：8元  
- 总支出 = 7.5 + 8 = 15.5元

步骤3：计算剩余金额
- 初始金额：20元
- 总支出：15.5元
- 剩余 = 20 - 15.5 = 4.5元

答案：小明还剩4.5元。`,
        model: 'GPT-4',
        reproducible: true
      }
    ]
  },
  {
    id: 'article_003',
    title: '国产大模型实战：智谱GLM系列',
    category: '模型特性',
    subcategory: '智谱AI',
    industry: 'AI模型',
    difficulty: 'intermediate',
    author: '李工程师',
    publishDate: '2024-03-10',
    readTime: 18,
    tags: ['智谱AI', 'GLM', '国产模型'],
    summary: '智谱AI GLM系列模型的特点、优势及提示词优化技巧。',
    content: `# 国产大模型实战：智谱GLM系列

## 模型概览
智谱AI的GLM（General Language Model）系列是国内领先的大语言模型，包括：
- **GLM-4**：最新旗舰模型，综合能力强
- **GLM-3-Turbo**：平衡性能与成本
- **CodeGeeX**：专注代码生成

## 核心优势
1. **中文理解**：深度优化中文语料，理解更准确
2. **垂直能力**：法律、医疗等领域表现优异
3. **长文本**：支持最高128K上下文
4. **合规性**：符合国内法规要求

## 提示词优化技巧

### 利用中文优势
GLM对成语、古诗词理解出色，可以这样写：

\`\`\`
请用"精益求精"的态度，帮我优化这段代码...
\`\`\`

### 垂直领域应用
\`\`\`
你是一位资深的劳动法专家，精通《劳动合同法》...
\`\`\`

### 长文本处理
支持输入整篇文档，无需分段：
\`\`\`
以下是一份20页的合同文本：[全文]
请总结要点...
\`\`\`

## 与GPT的对比
| 维度 | GLM-4 | GPT-4 |
|------|-------|-------|
| 中文能力 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| 英文能力 | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| 代码生成 | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| 价格 | 💰💰 | 💰💰💰💰 |

## 最佳实践
1. 中文任务优先选择GLM
2. 明确指定输出格式
3. 利用System Prompt设定角色
4. 多轮对话保持上下文连贯`,
    canAddToNotes: true,
    examples: [
      {
        id: 'ex_003_1',
        title: 'GLM中文优化示例',
        prompt: '请以"字字珠玑、言简意赅"的风格，为"智能家居控制系统"撰写一句广告语（15字以内）。',
        expectedOutput: '一语掌控，智享生活每一刻。',
        model: 'GLM-4',
        reproducible: true
      }
    ]
  }
];

// 按行业分类的知识
export const knowledgeByIndustry = {
  '电商零售': ['article_001', 'article_005'],
  '教育培训': ['article_002', 'article_007'],
  '软件开发': ['article_003', 'article_006'],
  '医疗健康': ['article_008'],
  '金融服务': ['article_009'],
  '法律合规': ['article_010']
};

// 学习路径推荐
export const learningPaths = [
  {
    id: 'path_beginner',
    title: '入门路径',
    description: '0基础到掌握基本技能',
    duration: '2周',
    articles: ['article_001', 'article_004', 'article_005']
  },
  {
    id: 'path_advanced',
    title: '进阶路径',
    description: '掌握高级技巧与优化方法',
    duration: '4周',
    articles: ['article_002', 'article_003', 'article_006', 'article_007']
  }
];

// 术语表
export const glossary = [
  {
    term: 'Few-shot Learning',
    translation: '少样本学习',
    definition: '通过提供少量示例让模型学习任务模式的技术',
    example: '给3个情感分类示例，让模型学会分类新句子'
  },
  {
    term: 'Temperature',
    translation: '温度参数',
    definition: '控制模型输出随机性的参数，0-2之间，越高越随机',
    example: '创意写作用0.8-1.0，事实问答用0.1-0.3'
  },
  {
    term: 'Token',
    translation: '标记',
    definition: '模型处理文本的最小单位，中文约1.5-2字/token',
    example: '"你好世界"约为4个tokens'
  },
  {
    term: 'System Prompt',
    translation: '系统提示词',
    definition: '设定模型角色和行为规则的全局指令',
    example: '"你是一位专业的客服，回复要礼貌且简洁"'
  }
];

// 搜索知识文章
export const searchArticles = (keyword)=> {
  return knowledgeArticles.filter(article => 
    article.title.includes(keyword) || 
    article.tags.some(tag => tag.includes(keyword)) ||
    article.content.includes(keyword)
  );
};

// 按分类获取文章
export const getArticlesByCategory = (category)=> {
  return knowledgeArticles.filter(article => article.category === category);
};
