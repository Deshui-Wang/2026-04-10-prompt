// 4个任务链，每个包含3-5个关卡
export const taskChains = [
  {
    id: 'chain-1',
    name: '提示词工程基础',
    description: '从零开始学习提示词工程的核心概念和技巧',
    difficulty: 'beginner',
    category: '基础入门',
    totalLevels: 5,
    completedLevels: 0,
    estimatedTime: '45分钟',
    rewards: [
      { type: 'badge', name: '提示词新手', description: '完成基础入门', icon: '🎓' },
      { type: 'points', name: '100积分', description: '学习积分奖励', icon: '⭐' }
    ],
    levels: [
      {
        id: 'c1-l1',
        levelNumber: 1,
        name: '认识提示词',
        description: '了解什么是提示词以及它的基本组成',
        objective: '创建一个简单的提示词，让AI生成产品介绍',
        isLocked: false,
        isCompleted: false,
        isPerfect: false,
        stars: 0,
        hints: ['提示词应该清晰表达你的需求', '包含角色、任务和基本要求'],
        testCases: [{ id: 'tc1', input: '智能手表', expectedKeywords: ['功能', '特点'], minLength: 50 }]
      },
      {
        id: 'c1-l2',
        levelNumber: 2,
        name: '角色设定',
        description: '学会给AI设定明确的角色',
        objective: '创建一个包含角色定义的提示词',
        isLocked: true,
        isCompleted: false,
        isPerfect: false,
        stars: 0,
        requirements: ['完成关卡1'],
        hints: ['使用"你是..."开头定义角色', '角色要具体'],
        testCases: [{ id: 'tc2', input: '营销文案', expectedKeywords: ['角色', '你是'], minLength: 80 }]
      },
      {
        id: 'c1-l3',
        levelNumber: 3,
        name: '任务描述',
        description: '学习如何清晰描述任务',
        objective: '编写一个任务描述清晰的提示词',
        isLocked: true,
        isCompleted: false,
        isPerfect: false,
        stars: 0,
        requirements: ['完成关卡2'],
        hints: ['使用具体的动词', '说明任务的背景和目的'],
        testCases: [{ id: 'tc3', input: '市场分析', expectedKeywords: ['任务', '背景'], minLength: 100 }]
      },
      {
        id: 'c1-l4',
        levelNumber: 4,
        name: '约束条件',
        description: '添加具体的约束和要求',
        objective: '在提示词中加入明确的约束条件',
        isLocked: true,
        isCompleted: false,
        isPerfect: false,
        stars: 0,
        requirements: ['完成关卡3'],
        hints: ['使用列表形式列出要求', '约束要具体可衡量'],
        testCases: [{ id: 'tc4', input: '技术文档', expectedKeywords: ['要求', '格式'], minLength: 120 }]
      },
      {
        id: 'c1-l5',
        levelNumber: 5,
        name: '综合实战',
        description: '运用所学创建完整的提示词',
        objective: '创建一个包含角色、任务、约束的完整提示词',
        isLocked: true,
        isCompleted: false,
        isPerfect: false,
        stars: 0,
        requirements: ['完成关卡4'],
        hints: ['使用清晰的结构', '确保每个部分都完整'],
        testCases: [{ id: 'tc5', input: '产品评测', expectedKeywords: ['角色', '任务', '要求'], minLength: 200 }],
        timeLimit: 300
      }
    ]
  },
  {
    id: 'chain-2',
    name: '思维链推理技巧',
    description: '掌握引导AI进行逐步推理的高级技巧',
    difficulty: 'intermediate',
    category: '进阶技巧',
    totalLevels: 4,
    completedLevels: 0,
    estimatedTime: '60分钟',
    rewards: [
      { type: 'badge', name: '推理大师', description: '精通思维链推理', icon: '🧠' },
      { type: 'points', name: '200积分', description: '进阶奖励', icon: '⭐' }
    ],
    levels: [
      {
        id: 'c2-l1',
        levelNumber: 1,
        name: '分步思考',
        description: '学习如何引导AI分步骤思考问题',
        objective: '创建一个引导分步推理的提示词',
        isLocked: false,
        isCompleted: false,
        isPerfect: false,
        stars: 0,
        hints: ['要求AI"逐步思考"', '明确列出思考步骤'],
        testCases: [{ id: 'tc6', input: '商业决策', expectedKeywords: ['步骤', '分析'], minLength: 150 }]
      },
      {
        id: 'c2-l2',
        levelNumber: 2,
        name: '问题分解',
        description: '将复杂问题分解成小问题',
        objective: '设计提示词将大问题拆解为子问题',
        isLocked: true,
        isCompleted: false,
        isPerfect: false,
        stars: 0,
        requirements: ['完成关卡1'],
        hints: ['识别问题的各个组成部分', '按逻辑顺序排列'],
        testCases: [{ id: 'tc7', input: '市场策略', expectedKeywords: ['分解', '子问题'], minLength: 180 }]
      },
      {
        id: 'c2-l3',
        levelNumber: 3,
        name: '证据推理',
        description: '要求AI基于证据进行推理',
        objective: '创建要求提供推理依据的提示词',
        isLocked: true,
        isCompleted: false,
        isPerfect: false,
        stars: 0,
        requirements: ['完成关卡2'],
        hints: ['要求AI"基于...进行分析"', '让AI引用具体信息'],
        testCases: [{ id: 'tc8', input: '投资分析', expectedKeywords: ['依据', '证据'], minLength: 200 }]
      },
      {
        id: 'c2-l4',
        levelNumber: 4,
        name: '综合推理实战',
        description: '综合运用思维链技巧',
        objective: '设计复杂问题的完整推理提示词',
        isLocked: true,
        isCompleted: false,
        isPerfect: false,
        stars: 0,
        requirements: ['完成关卡3'],
        hints: ['结合分步思考、问题分解、证据推理'],
        testCases: [{ id: 'tc9', input: '战略规划', expectedKeywords: ['步骤', '依据', '结论'], minLength: 300 }],
        timeLimit: 600
      }
    ]
  },
  {
    id: 'chain-3',
    name: '少样本学习实战',
    description: '通过示例教会AI完成特定任务',
    difficulty: 'intermediate',
    category: '进阶技巧',
    totalLevels: 3,
    completedLevels: 0,
    estimatedTime: '40分钟',
    rewards: [
      { type: 'badge', name: '示例专家', description: '掌握少样本学习', icon: '📚' },
      { type: 'points', name: '150积分', description: '技能奖励', icon: '⭐' }
    ],
    levels: [
      {
        id: 'c3-l1',
        levelNumber: 1,
        name: '单示例学习',
        description: '使用一个示例教AI理解任务',
        objective: '创建包含一个示例的Few-Shot提示词',
        isLocked: false,
        isCompleted: false,
        isPerfect: false,
        stars: 0,
        hints: ['先说明任务，再给出示例', '示例要典型且完整'],
        testCases: [{ id: 'tc10', input: '文本分类', expectedKeywords: ['示例', '输入', '输出'], minLength: 120 }]
      },
      {
        id: 'c3-l2',
        levelNumber: 2,
        name: '多示例学习',
        description: '使用多个示例提高准确度',
        objective: '创建包含2-3个示例的提示词',
        isLocked: true,
        isCompleted: false,
        isPerfect: false,
        stars: 0,
        requirements: ['完成关卡1'],
        hints: ['提供2-3个不同类型的示例', '保持格式一致'],
        testCases: [{ id: 'tc11', input: '情感分析', expectedKeywords: ['示例1', '示例2'], minLength: 200 }]
      },
      {
        id: 'c3-l3',
        levelNumber: 3,
        name: '模式提取',
        description: '让AI学习示例中的模式',
        objective: '设计让AI识别并复制模式的提示词',
        isLocked: true,
        isCompleted: false,
        isPerfect: false,
        stars: 0,
        requirements: ['完成关卡2'],
        hints: ['示例要体现清晰的模式', '可以明确指出要学习的模式'],
        testCases: [{ id: 'tc12', input: '格式转换', expectedKeywords: ['模式', '规则'], minLength: 250 }],
        timeLimit: 400
      }
    ]
  },
  {
    id: 'chain-4',
    name: '对话系统设计',
    description: '创建自然流畅的AI对话角色',
    difficulty: 'advanced',
    category: '高级应用',
    totalLevels: 5,
    completedLevels: 0,
    estimatedTime: '90分钟',
    rewards: [
      { type: 'badge', name: '对话架构师', description: '精通对话系统设计', icon: '💬' },
      { type: 'points', name: '300积分', description: '高级成就', icon: '⭐' }
    ],
    levels: [
      {
        id: 'c4-l1',
        levelNumber: 1,
        name: '角色人设',
        description: '创建有个性的AI角色',
        objective: '设计一个具有独特性格的对话角色',
        isLocked: false,
        isCompleted: false,
        isPerfect: false,
        stars: 0,
        hints: ['定义性格特点', '设定专业背景', '确定语言风格'],
        testCases: [{ id: 'tc13', input: '客服助手', expectedKeywords: ['性格', '专业'], minLength: 150 }]
      },
      {
        id: 'c4-l2',
        levelNumber: 2,
        name: '对话规则',
        description: '设定对话的行为准则',
        objective: '创建包含行为准则的对话提示词',
        isLocked: true,
        isCompleted: false,
        isPerfect: false,
        stars: 0,
        requirements: ['完成关卡1'],
        hints: ['列出必须遵守的规则', '说明不能做的事情'],
        testCases: [{ id: 'tc14', input: '教学助手', expectedKeywords: ['规则', '准则'], minLength: 180 }]
      },
      {
        id: 'c4-l3',
        levelNumber: 3,
        name: '上下文记忆',
        description: '让对话保持连贯性',
        objective: '设计能记住对话历史的提示词',
        isLocked: true,
        isCompleted: false,
        isPerfect: false,
        stars: 0,
        requirements: ['完成关卡2'],
        hints: ['要求AI参考之前的对话', '保持话题连贯性'],
        testCases: [{ id: 'tc15', input: '咨询顾问', expectedKeywords: ['上下文', '记住'], minLength: 200 }]
      },
      {
        id: 'c4-l4',
        levelNumber: 4,
        name: '情感响应',
        description: '让AI做出情感适当的回应',
        objective: '创建能识别和回应用户情感的提示词',
        isLocked: true,
        isCompleted: false,
        isPerfect: false,
        stars: 0,
        requirements: ['完成关卡3'],
        hints: ['要求AI识别用户情绪', '根据情绪调整回应'],
        testCases: [{ id: 'tc16', input: '心理咨询', expectedKeywords: ['情感', '同理'], minLength: 220 }]
      },
      {
        id: 'c4-l5',
        levelNumber: 5,
        name: '完整对话系统',
        description: '综合所有要素创建完整系统',
        objective: '设计一个专业完整的对话AI系统',
        isLocked: true,
        isCompleted: false,
        isPerfect: false,
        stars: 0,
        requirements: ['完成关卡4'],
        hints: ['整合角色、规则、记忆、情感', '设计清晰的系统架构'],
        testCases: [{ id: 'tc17', input: '智能客服', expectedKeywords: ['系统', '角色', '规则'], minLength: 400 }],
        timeLimit: 900
      }
    ]
  }
];

// 场景训练数据
export const scenarioTrainings = [
  {
    id: 'scenario-1',
    name: '产品发布会演讲稿',
    description: '为新产品发布会撰写引人入胜的演讲稿',
    category: '商业营销',
    difficulty: 'intermediate',
    scenario: '你公司即将发布一款革命性的智能产品，需要在发布会上进行演讲介绍',
    role: '产品负责人',
    constraints: [
      '演讲时长5分钟（约800字）',
      '需要包含产品亮点、用户价值、市场前景',
      '语气要热情且专业',
      '要有吸引力的开场和有力的结尾'
    ],
    successCriteria: {
      keywords: ['创新', '价值', '用户', '未来'],
      minScore: 75,
      tone: '热情专业',
      length: { min: 600, max: 1000 }
    },
    examples: [
      {
        title: '优秀示例',
        prompt: '你是产品负责人，为智能手表新品发布会撰写演讲稿...',
        output: '各位来宾，大家好！今天，我们将见证一个改变未来的时刻...',
        score: 92,
        feedback: '开场有吸引力，产品价值表达清晰，结构完整'
      }
    ],
    estimatedTime: '30分钟',
    attempts: 0
  },
  {
    id: 'scenario-2',
    name: '用户投诉处理',
    description: '妥善处理客户投诉，化解矛盾',
    category: '客户服务',
    difficulty: 'intermediate',
    scenario: '一位用户因产品质量问题感到不满，发来愤怒的投诉邮件',
    role: '客服经理',
    constraints: [
      '保持礼貌和同理心',
      '承认问题，提供解决方案',
      '维护公司形象',
      '长度控制在300字以内'
    ],
    successCriteria: {
      keywords: ['抱歉', '理解', '解决', '补偿'],
      minScore: 80,
      tone: '诚恳礼貌',
      length: { min: 200, max: 350 }
    },
    examples: [
      {
        title: '优秀示例',
        prompt: '作为客服经理，回复用户关于产品质量的投诉...',
        output: '尊敬的客户，非常抱歉给您带来不便...',
        score: 88,
        feedback: '态度诚恳，解决方案具体，体现专业性'
      }
    ],
    estimatedTime: '20分钟',
    attempts: 0
  },
  {
    id: 'scenario-3',
    name: '技术方案评审',
    description: '评估技术方案的可行性和风险',
    category: '技术分析',
    difficulty: 'advanced',
    scenario: '团队提出了一个新的技术架构方案，需要你进行专业评审',
    role: '技术架构师',
    constraints: [
      '从可行性、性能、成本、风险四个维度分析',
      '提供具体的建议',
      '使用技术术语但保持清晰',
      '包含决策建议'
    ],
    successCriteria: {
      keywords: ['可行性', '性能', '成本', '风险', '建议'],
      minScore: 85,
      tone: '专业严谨',
      length: { min: 400, max: 700 }
    },
    examples: [
      {
        title: '优秀示例',
        prompt: '作为技术架构师，评审微服务架构升级方案...',
        output: '经过全面分析，该方案在以下几个方面值得关注...',
        score: 90,
        feedback: '分析全面，逻辑清晰，建议具有可操作性'
      }
    ],
    estimatedTime: '45分钟',
    attempts: 0
  },
  {
    id: 'scenario-4',
    name: '市场调研报告',
    description: '撰写专业的市场调研分析报告',
    category: '市场分析',
    difficulty: 'advanced',
    scenario: '公司计划进入新市场，需要一份详细的市场调研报告支持决策',
    role: '市场分析师',
    constraints: [
      '包含市场规模、竞争格局、用户画像、机会分析',
      '数据支撑，逻辑严密',
      '提供明确的进入建议',
      '报告长度1000-1500字'
    ],
    successCriteria: {
      keywords: ['市场规模', '竞争', '用户', '机会', '建议'],
      minScore: 88,
      tone: '客观专业',
      length: { min: 900, max: 1600 }
    },
    examples: [
      {
        title: '优秀示例',
        prompt: '撰写智能家居市场的调研报告...',
        output: '一、市场概况\n根据最新数据显示...',
        score: 93,
        feedback: '结构完整，数据详实，分析深入，建议可行'
      }
    ],
    estimatedTime: '60分钟',
    attempts: 0
  },
  {
    id: 'scenario-5',
    name: '品牌故事撰写',
    description: '创作打动人心的品牌故事',
    category: '内容创作',
    difficulty: 'beginner',
    scenario: '公司需要一个品牌故事，用于官网和宣传材料',
    role: '品牌文案',
    constraints: [
      '讲述品牌诞生的初心和使命',
      '情感真挚，引发共鸣',
      '长度约500字',
      '包含品牌价值观'
    ],
    successCriteria: {
      keywords: ['初心', '使命', '价值', '梦想'],
      minScore: 70,
      tone: '真挚感人',
      length: { min: 400, max: 600 }
    },
    examples: [
      {
        title: '优秀示例',
        prompt: '为环保科技公司撰写品牌故事...',
        output: '2020年的那个夏天，我们看到了触目惊心的环境数据...',
        score: 85,
        feedback: '情感饱满，价值观清晰，引发共鸣'
      }
    ],
    estimatedTime: '25分钟',
    attempts: 0
  },
  {
    id: 'scenario-6',
    name: '项目总结报告',
    description: '撰写全面的项目总结和复盘',
    category: '项目管理',
    difficulty: 'intermediate',
    scenario: '一个为期半年的项目刚刚结束，需要撰写总结报告',
    role: '项目经理',
    constraints: [
      '包含项目目标、执行情况、成果、问题、经验教训',
      '数据和事实支撑',
      '客观公正',
      '长度约800字'
    ],
    successCriteria: {
      keywords: ['目标', '成果', '问题', '经验', '改进'],
      minScore: 78,
      tone: '客观专业',
      length: { min: 700, max: 900 }
    },
    examples: [
      {
        title: '优秀示例',
        prompt: '为APP开发项目撰写总结报告...',
        output: '项目概况\n本次APP开发项目于2024年启动...',
        score: 87,
        feedback: '结构清晰，分析客观，经验总结有价值'
      }
    ],
    estimatedTime: '35分钟',
    attempts: 0
  }
];
