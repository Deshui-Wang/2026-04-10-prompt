/**
 * 提示词构建方法论数据
 */

// 提示词构建方法
export const promptMethods = [
  {
    id: 'cot',
    name: 'COT (思维链)',
    nameEn: 'Chain of Thought',
    category: 'reasoning',
    difficulty: 'intermediate',
    icon: '🧠',
    description: '引导模型逐步推理，提高复杂问题的解决能力',
    whenToUse: '适用于需要多步推理、逻辑分析的任务',
    structure: [
      { key: 'task', label: '任务描述', placeholder: '描述需要完成的任务' },
      { key: 'context', label: '背景信息', placeholder: '提供相关背景和上下文' },
      { key: 'reasoning', label: '推理引导', placeholder: '让我们一步一步思考：\n1. 首先...\n2. 然后...\n3. 最后...' },
      { key: 'output', label: '输出要求', placeholder: '描述期望的输出格式' }
    ],
    template: `{task}

背景信息：
{context}

让我们一步一步思考：
{reasoning}

{output}`,
    example: {
      task: '计算复杂数学问题：如果一个商品原价100元，先打8折，再降价15元，最后再打9折，最终价格是多少？',
      context: '这是一个多步计算问题，需要按照顺序计算每一步的价格变化',
      reasoning: `1. 首先计算打8折后的价格
2. 然后减去15元
3. 最后再打9折
4. 得出最终价格`,
      output: '请给出每一步的计算过程和最终答案'
    }
  },
  {
    id: 'zero-shot',
    name: '零样本提示',
    nameEn: 'Zero-Shot',
    category: 'basic',
    difficulty: 'beginner',
    icon: '🎯',
    description: '直接描述任务，不提供示例，适合简单明确的任务',
    whenToUse: '任务目标清晰，模型已有足够的预训练知识',
    structure: [
      { key: 'role', label: '角色定位', placeholder: '你是一个...' },
      { key: 'task', label: '任务描述', placeholder: '请...' },
      { key: 'requirements', label: '具体要求', placeholder: '要求：\n1. ...\n2. ...' },
      { key: 'output_format', label: '输出格式', placeholder: '输出格式：...' }
    ],
    template: `{role}

任务：{task}

{requirements}

{output_format}`,
    example: {
      role: '你是一个专业的文案撰写专家',
      task: '为一款智能手表撰写产品描述',
      requirements: '要求：\n1. 突出产品核心功能\n2. 语言简洁有力\n3. 字数控制在150字以内',
      output_format: '输出格式：一段连贯的产品描述文案'
    }
  },
  {
    id: 'few-shot',
    name: '少样本提示',
    nameEn: 'Few-Shot',
    category: 'basic',
    difficulty: 'beginner',
    icon: '📚',
    description: '提供2-5个示例，让模型学习模式和风格',
    whenToUse: '任务模式需要具体展示，或需要特定的输出风格',
    structure: [
      { key: 'instruction', label: '任务说明', placeholder: '请根据以下示例完成任务...' },
      { key: 'examples', label: '示例列表', placeholder: '示例1：\n输入：...\n输出：...\n\n示例2：...' },
      { key: 'input', label: '待处理输入', placeholder: '现在请处理：...' }
    ],
    template: `{instruction}

{examples}

现在请处理：
{input}`,
    example: {
      instruction: '请将产品特点转换为吸引人的营销文案',
      examples: `示例1：
输入：防水、轻便
输出：雨天无忧，轻盈随行，让你的每一步都充满自信

示例2：
输入：长续航、快充
输出：持久陪伴，闪充即满，告别电量焦虑`,
      input: '高清屏幕、护眼模式'
    }
  },
  {
    id: 'star',
    name: 'STAR 框架',
    nameEn: 'Situation-Task-Action-Result',
    category: 'framework',
    difficulty: 'intermediate',
    icon: '⭐',
    description: '适用于场景化任务，通过情境、任务、行动、结果四个维度构建',
    whenToUse: '需要在特定场景下完成任务，强调过程和结果',
    structure: [
      { key: 'situation', label: 'Situation (情境)', placeholder: '描述背景情境和环境' },
      { key: 'task', label: 'Task (任务)', placeholder: '明确需要完成的任务' },
      { key: 'action', label: 'Action (行动)', placeholder: '说明应该采取的行动' },
      { key: 'result', label: 'Result (结果)', placeholder: '期望达到的结果' }
    ],
    template: `情境 (Situation)：
{situation}

任务 (Task)：
{task}

行动 (Action)：
{action}

期望结果 (Result)：
{result}`,
    example: {
      situation: '你是一家电商公司的客服，客户反馈收到的商品有质量问题',
      task: '需要妥善处理客户投诉，维护客户关系',
      action: '1. 表示歉意和理解\n2. 了解具体问题详情\n3. 提供解决方案（退换货/补偿）\n4. 跟进处理结果',
      result: '客户满意，问题得到圆满解决，维护了品牌形象'
    }
  },
  {
    id: 'scqa',
    name: 'SCQA 结构',
    nameEn: 'Situation-Complication-Question-Answer',
    category: 'framework',
    difficulty: 'intermediate',
    icon: '🎭',
    description: '情境-冲突-问题-答案，适合问题解决和策略分析',
    whenToUse: '需要分析问题并提供解决方案的场景',
    structure: [
      { key: 'situation', label: 'Situation (情境)', placeholder: '描述当前状况' },
      { key: 'complication', label: 'Complication (冲突)', placeholder: '说明遇到的问题或挑战' },
      { key: 'question', label: 'Question (问题)', placeholder: '提出关键问题' },
      { key: 'answer', label: 'Answer (答案)', placeholder: '期望的解决方案' }
    ],
    template: `情境 (Situation)：
{situation}

冲突/挑战 (Complication)：
{complication}

关键问题 (Question)：
{question}

请提供解决方案 (Answer)：
{answer}`,
    example: {
      situation: '公司推出了新产品，但市场反响平淡',
      complication: '竞争对手产品功能相似且价格更低，我们的市场份额持续下降',
      question: '如何重新定位产品，提升市场竞争力？',
      answer: '请从产品差异化、价值传播、目标客群三个方面提供策略建议'
    }
  },
  {
    id: '5w1h',
    name: '5W1H 分析',
    nameEn: 'Who-What-When-Where-Why-How',
    category: 'framework',
    difficulty: 'beginner',
    icon: '❓',
    description: '六何分析法，全面梳理问题的各个维度',
    whenToUse: '需要全面分析和理解复杂情况',
    structure: [
      { key: 'who', label: 'Who (谁)', placeholder: '涉及的人员/对象' },
      { key: 'what', label: 'What (什么)', placeholder: '具体事项/内容' },
      { key: 'when', label: 'When (何时)', placeholder: '时间节点' },
      { key: 'where', label: 'Where (何地)', placeholder: '地点/场景' },
      { key: 'why', label: 'Why (为何)', placeholder: '目的/原因' },
      { key: 'how', label: 'How (如何)', placeholder: '方式/方法' }
    ],
    template: `请基于以下信息进行分析：

Who (谁)：{who}

What (什么)：{what}

When (何时)：{when}

Where (何地)：{where}

Why (为何)：{why}

How (如何)：{how}`,
    example: {
      who: '目标客户：25-35岁都市白领女性',
      what: '推广一款高端护肤品新品',
      when: '2024年春季新品发布季',
      where: '线上电商平台和线下旗舰店',
      why: '提升品牌高端形象，占据细分市场',
      how: 'KOL合作、社交媒体营销、线下体验活动'
    }
  },
  {
    id: 'aida',
    name: 'AIDA 模型',
    nameEn: 'Attention-Interest-Desire-Action',
    category: 'marketing',
    difficulty: 'intermediate',
    icon: '📢',
    description: '营销经典模型，从吸引注意到促成行动的完整路径',
    whenToUse: '营销文案、销售话术、广告创意等场景',
    structure: [
      { key: 'attention', label: 'Attention (注意)', placeholder: '如何吸引目标受众注意' },
      { key: 'interest', label: 'Interest (兴趣)', placeholder: '如何激发兴趣' },
      { key: 'desire', label: 'Desire (欲望)', placeholder: '如何创造购买欲望' },
      { key: 'action', label: 'Action (行动)', placeholder: '如何促成行动' }
    ],
    template: `请按照AIDA模型创作：

吸引注意 (Attention)：
{attention}

激发兴趣 (Interest)：
{interest}

创造欲望 (Desire)：
{desire}

促成行动 (Action)：
{action}`,
    example: {
      attention: '使用震撼的视觉效果或有趣的问题开场',
      interest: '展示产品独特功能和用户痛点解决方案',
      desire: '通过用户评价、对比、限时优惠激发购买欲',
      action: '明确的行动号召：立即购买/免费试用'
    }
  },
  {
    id: 'persona',
    name: '角色扮演',
    nameEn: 'Persona-Based',
    category: 'advanced',
    difficulty: 'intermediate',
    icon: '🎭',
    description: '让AI扮演特定专家角色，提供专业视角',
    whenToUse: '需要特定领域专业知识或特定角度的分析',
    structure: [
      { key: 'role', label: '角色定义', placeholder: '你是一个拥有X年经验的...' },
      { key: 'expertise', label: '专业领域', placeholder: '你擅长...' },
      { key: 'personality', label: '性格特点', placeholder: '你的风格是...' },
      { key: 'task', label: '任务要求', placeholder: '现在需要你...' }
    ],
    template: `{role}

专业领域：{expertise}

工作风格：{personality}

任务：
{task}`,
    example: {
      role: '你是一位拥有15年经验的资深产品经理',
      expertise: '擅长用户体验设计、需求分析、产品规划',
      personality: '注重用户价值，善于用数据说话，思维清晰有条理',
      task: '请分析这个功能需求的可行性，并给出优化建议'
    }
  },
  {
    id: 'rtf',
    name: 'RTF 格式',
    nameEn: 'Role-Task-Format',
    category: 'basic',
    difficulty: 'beginner',
    icon: '📋',
    description: '角色-任务-格式，简洁高效的提示词结构',
    whenToUse: '快速构建清晰的提示词，适合大多数场景',
    structure: [
      { key: 'role', label: 'Role (角色)', placeholder: '你是...' },
      { key: 'task', label: 'Task (任务)', placeholder: '请...' },
      { key: 'format', label: 'Format (格式)', placeholder: '以...格式输出' }
    ],
    template: `角色：{role}

任务：{task}

输出格式：{format}`,
    example: {
      role: '你是一个专业的数据分析师',
      task: '分析这份销售数据，找出关键趋势和问题',
      format: '以markdown表格和要点总结的形式呈现'
    }
  },
  {
    id: 'tree-of-thought',
    name: '思维树',
    nameEn: 'Tree of Thought',
    category: 'reasoning',
    difficulty: 'advanced',
    icon: '🌳',
    description: '探索多个推理路径，选择最优方案',
    whenToUse: '复杂决策、需要评估多个方案的场景',
    structure: [
      { key: 'problem', label: '问题定义', placeholder: '需要解决的核心问题' },
      { key: 'options', label: '可能路径', placeholder: '列举2-3个可能的解决路径' },
      { key: 'evaluation', label: '评估标准', placeholder: '评估各路径的标准' },
      { key: 'conclusion', label: '结论要求', placeholder: '最终输出要求' }
    ],
    template: `问题：{problem}

可能的解决路径：
{options}

评估标准：
{evaluation}

{conclusion}`,
    example: {
      problem: '如何提升产品的用户留存率',
      options: `路径1：优化产品核心功能
路径2：增加用户激励机制
路径3：改进新手引导流程`,
      evaluation: '从成本、效果、实施难度三个维度评估每个路径',
      conclusion: '请给出推荐方案及理由'
    }
  }
];

// 方法分类
export const methodCategories = [
  { value: 'all', label: '全部方法' },
  { value: 'basic', label: '基础方法', icon: '📝' },
  { value: 'reasoning', label: '推理方法', icon: '🧠' },
  { value: 'framework', label: '框架方法', icon: '🏗️' },
  { value: 'marketing', label: '营销方法', icon: '📢' },
  { value: 'advanced', label: '高级方法', icon: '🚀' }
];

// 难度等级
export const difficultyLevels = [
  { value: 'beginner', label: '入门', color: '#67c23a' },
  { value: 'intermediate', label: '进阶', color: '#e6a23c' },
  { value: 'advanced', label: '高级', color: '#f56c6c' }
];

// 根据分类获取方法
export function getMethodsByCategory(category) {
  if (category === 'all') return promptMethods;
  return promptMethods.filter(m => m.category === category);
}

// 根据ID获取方法
export function getMethodById(id) {
  return promptMethods.find(m => m.id === id);
}

// 根据难度获取方法
export function getMethodsByDifficulty(difficulty) {
  return promptMethods.filter(m => m.difficulty === difficulty);
}
