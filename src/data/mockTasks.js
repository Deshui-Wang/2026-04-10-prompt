// export interface Task {
//   id: string;
//   title: string;
//   description: string;
//   category;
//   difficulty;
//   estimatedTime: number; // minutes
//   prerequisite[];
//   objectives: string[];
//   instructions: string;
//   hints: string[];
//   testCases: TestCase[];
//   expectedOutput;
//   tags: string[];
// }

// export interface TestCase {
//   id: string;
//   input: string;
//   expectedKeywords[];
//   expectedFormat;
//   description: string;
// }

// export interface Scenario {
//   id: string;
//   title: string;
//   description: string;
//   category: string;
//   difficulty;
//   industry: string;
//   task: Task;
// }

// 基础任务
export const foundationTasks = [
  {
    id: 'task_001',
    title: '提示词基础结构',
    description: '学习如何构建一个清晰、结构化的提示词',
    category: 'foundation',
    difficulty: 'beginner',
    estimatedTime: 15,
    objectives: [
      '理解提示词的基本组成部分',
      '掌握角色、任务、背景的设定方法',
      '学会使用明确的指令语言'
    ],
    instructions: `
# 任务目标
编写一个提示词，让 AI 扮演专业的产品文案撰写者，为一款智能手表生成宣传文案。

# 要求
1. 明确指定 AI 的角色（产品文案撰写者）
2. 提供产品背景信息（智能手表的核心功能）
3. 说明输出格式要求（50-100字，突出卖点）
4. 使用清晰的指令词（如"请"、"需要"等）

# 示例结构
你是一位...
产品背景：...
请根据以上信息...
    `,
    hints: [
      '使用"你是..."开头明确角色',
      '用"背景："或"信息："标注关键信息',
      '用"请生成..."明确输出要求',
      '包含字数限制和风格要求'
    ],
    testCases: [
      {
        id: 'tc_001_1',
        input: '',
        expectedKeywords: ['你是', '产品', '请', '文案'],
        description: '检查是否包含角色设定和清晰指令'
      }
    ],
    tags: ['基础', '角色设定', '结构化']
  },
  {
    id: 'task_002',
    title: '参数调优实践',
    description: '理解并调整 Temperature 和 Top-p 参数',
    category: 'foundation',
    difficulty: 'beginner',
    estimatedTime: 20,
    objectives: [
      '理解 Temperature 对输出随机性的影响',
      '掌握 Top-p 采样原理',
      '根据任务需求选择合适参数'
    ],
    instructions: `
# 任务目标
针对"生成创意广告语"和"翻译技术文档"两个场景，选择合适的模型参数。

# 场景 1：创意广告语
- 需要：创新性、多样性
- Temperature 建议：0.8 - 1.0
- Top-p 建议：0.9 - 0.95

# 场景 2：技术文档翻译
- 需要：准确性、一致性
- Temperature 建议：0.1 - 0.3
- Top-p 建议：0.5 - 0.7

# 实践要求
为这两个场景分别编写提示词，并说明参数选择理由。
    `,
    hints: [
      '创意任务适合高 Temperature',
      '精确任务适合低 Temperature',
      '可以通过多次尝试对比效果',
      '参数需要与任务目标匹配'
    ],
    testCases: [
      {
        id: 'tc_002_1',
        input: '',
        expectedKeywords: ['Temperature', '创意', '准确'],
        description: '检查是否理解参数与任务的关系'
      }
    ],
    tags: ['参数', 'Temperature', 'Top-p']
  }
];

// 对话任务
export const chatTasks = [
  {
    id: 'task_101',
    title: '多轮对话管理',
    description: '学习如何维护对话上下文和状态',
    category: 'chat',
    difficulty: 'intermediate',
    estimatedTime: 25,
    prerequisite: ['task_001'],
    objectives: [
      '理解对话历史的重要性',
      '掌握上下文引用技巧',
      '学会设计多轮对话流程'
    ],
    instructions: `
# 任务目标
设计一个客服咨询对话流程，处理用户的退货申请。

# 对话流程
1. 问候用户，询问问题类型
2. 确认订单信息
3. 了解退货原因
4. 说明退货政策
5. 提供解决方案

# 要求
- 每轮对话都要引用之前的信息
- 保持礼貌和专业的语气
- 根据用户回答动态调整后续问题
    `,
    hints: [
      '在系统提示词中设定客服角色和规则',
      '每轮回复都引用用户提到的具体内容',
      '设计分支逻辑应对不同用户回答',
      '维护对话状态（如已确认的订单号）'
    ],
    testCases: [
      {
        id: 'tc_101_1',
        input: '用户：我要退货',
        expectedKeywords: ['订单号', '购买', '确认'],
        description: '第一轮：询问订单信息'
      },
      {
        id: 'tc_101_2',
        input: '用户：订单号是12345',
        expectedKeywords: ['12345', '原因', '为什么'],
        description: '第二轮：确认订单并询问原因'
      }
    ],
    tags: ['对话', '上下文', '客服']
  },
  {
    id: 'task_102',
    title: '情境角色扮演',
    description: '让 AI 扮演特定角色并保持一致性',
    category: 'chat',
    difficulty: 'intermediate',
    estimatedTime: 30,
    prerequisite: ['task_001', 'task_101'],
    objectives: [
      '设计详细的角色人设',
      '保持角色语言风格一致',
      '处理超出角色能力的问题'
    ],
    instructions: `
# 任务目标
让 AI 扮演一位资深 Python 开发者，解答编程问题。

# 角色设定要点
- 姓名：张老师
- 背景：10年 Python 开发经验，擅长 Web 开发和数据分析
- 性格：耐心、严谨，喜欢用实例讲解
- 风格：代码示例简洁清晰，会指出常见错误

# 对话示例
用户："如何读取 CSV 文件？"
AI："张老师：读取 CSV 非常简单！我们通常用 pandas 库..."

# 测试场景
1. 技术问题：如何处理 JSON 数据
2. 超纲问题：关于 Java 的问题
    `,
    hints: [
      '在系统消息中详细描述角色背景',
      '设定角色的专业领域和边界',
      '让角色承认不知道而不是编造答案',
      '保持语言风格和称呼的一致性'
    ],
    testCases: [
      {
        id: 'tc_102_1',
        input: '如何遍历字典？',
        expectedKeywords: ['for', 'items', '示例'],
        description: '技术问题：应给出代码示例'
      },
      {
        id: 'tc_102_2',
        input: 'Java 的泛型怎么用？',
        expectedKeywords: ['不熟悉', 'Python', '专长'],
        description: '超纲问题：应承认不了解'
      }
    ],
    tags: ['角色扮演', '专业领域', '边界']
  }
];

// Few-shot 任务
export const fewshotTasks = [
  {
    id: 'task_201',
    title: 'Few-shot 示例设计',
    description: '学习如何选择和构建高质量的示例',
    category: 'fewshot',
    difficulty: 'intermediate',
    estimatedTime: 30,
    prerequisite: ['task_001', 'task_002'],
    objectives: [
      '理解 Few-shot Learning 原理',
      '选择代表性示例',
      '设计示例的输入输出格式'
    ],
    instructions: `
# 任务目标
为"情感分类"任务设计 3 个 Few-shot 示例。

# 任务说明
将用户评论分类为：正面、负面、中性

# 示例要求
1. 覆盖所有分类（正面、负面、中性各1个）
2. 长度和风格多样化
3. 包含典型的情感词汇
4. 格式统一清晰

# 示例模板
输入：[评论文本]
输出：[分类标签]

# 测试输入
"这个产品用了一周，感觉还行，没什么特别的。"
    `,
    hints: [
      '确保示例覆盖所有目标类别',
      '选择特征明显的示例',
      '保持输入输出格式严格一致',
      '示例不宜过于复杂或模糊'
    ],
    testCases: [
      {
        id: 'tc_201_1',
        input: '',
        expectedKeywords: ['输入', '输出', '正面', '负面', '中性'],
        description: '检查是否包含3类示例'
      }
    ],
    tags: ['Few-shot', '示例设计', '分类']
  }
];

// 高级任务
export const advancedTasks = [
  {
    id: 'task_301',
    title: '思维链（CoT）推理',
    description: '引导模型进行分步推理',
    category: 'advanced',
    difficulty: 'advanced',
    estimatedTime: 40,
    prerequisite: ['task_201'],
    objectives: [
      '理解思维链的作用',
      '设计分步推理提示词',
      '提高复杂问题的准确率'
    ],
    instructions: `
# 任务目标
使用 Chain-of-Thought 方法解决数学应用题。

# 问题
小明有 15 个苹果，他给了妹妹 1/3，又买了 8 个，然后和朋友平分。小明最后有几个苹果？

# CoT 提示词模板
请按以下步骤思考：
1. 明确初始状态
2. 逐步计算每个操作
3. 列出中间结果
4. 得出最终答案

# 要求
- 引导模型显式输出每一步思考过程
- 使用"让我们一步步思考"等提示语
- 验证中间结果的合理性
    `,
    hints: [
      '使用"让我们一步步思考"开头',
      '要求模型写出每步的计算过程',
      '可以提供一个类似问题的CoT示例',
      '最后要求明确标注最终答案'
    ],
    testCases: [
      {
        id: 'tc_301_1',
        input: '',
        expectedKeywords: ['步骤', '首先', '然后', '最后', '答案'],
        description: '检查是否包含分步推理结构'
      }
    ],
    expectedOutput: '10个苹果',
    tags: ['CoT', '推理', '数学']
  }
];

// 实战场景（扩展到10+个）
export const scenarios = [
  {
    id: 'scenario_001',
    title: '产品描述生成',
    description: '为电商平台生成吸引人的产品描述',
    category: '文案',
    difficulty: 'beginner',
    industry: '电商',
    task: {
      id: 'scenario_task_001',
      title: '智能手表文案',
      description: '生成一款智能手表的产品描述',
      category: 'foundation',
      difficulty: 'beginner',
      estimatedTime: 15,
      objectives: ['突出核心卖点', '控制字数在100字以内', '语言吸引人'],
      instructions: `
# 产品信息
- 产品名称：SmartFit Pro 智能手表
- 核心功能：心率监测、睡眠追踪、50米防水、7天续航
- 目标用户：注重健康的年轻人
- 价格：¥1299

# 文案要求
- 字数：80-100字
- 风格：年轻化、科技感
- 突出：健康监测和长续航
      `,
      hints: [
        '开头点明产品定位',
        '中间列举核心功能',
        '结尾呼吁行动',
        '使用积极的形容词'
      ],
      testCases: [
        {
          id: 'stc_001_1',
          input: '',
          expectedKeywords: ['心率', '睡眠', '续航', '健康'],
          expectedFormat: '80-100字',
          description: '包含核心功能且字数符合要求'
        }
      ],
      tags: ['文案', '产品', '电商']
    }
  },
  {
    id: 'scenario_002',
    title: '客服问答对话',
    description: '设计智能客服的标准回复',
    category: '客服',
    difficulty: 'intermediate',
    industry: '电商',
    task: chatTasks[0]
  },
  {
    id: 'scenario_003',
    title: '数学问题求解',
    description: '使用思维链解决数学应用题',
    category: '教育',
    difficulty: 'advanced',
    industry: '教育',
    task: advancedTasks[0]
  },
  {
    id: 'scenario_004',
    title: '小红书种草文案',
    description: '创作吸引用户的种草笔记',
    category: '文案',
    difficulty: 'beginner',
    industry: '新媒体',
    task: {
      id: 'scenario_task_004',
      title: '美妆产品种草',
      description: '为美妆产品创作小红书种草笔记',
      category: 'foundation',
      difficulty: 'beginner',
      estimatedTime: 20,
      objectives: ['标题吸睛', '内容真实可信', '引导互动'],
      instructions: `
# 产品信息
- 产品：某品牌玻尿酸精华液
- 特点：补水、提亮、吸收快
- 价格：¥299/30ml

# 创作要求
1. 标题：15字内，包含emoji，制造好奇
2. 正文：200字左右，分享使用体验
3. 配图建议：3-5张
4. 话题标签：3-5个

# 注意事项
- 真实体验优先于夸张宣传
- 提及使用方法和效果
- 结尾引导评论互动
      `,
      hints: ['标题用"熬夜党必备"等痛点切入', '正文用"前-后对比"结构', '多用emoji增强代入感', '话题包含#护肤 #精华推荐等'],
      testCases: [{id: 'stc_004_1', input: '', expectedKeywords: ['补水', '吸收', '推荐'], description: '包含产品核心卖点'}],
      tags: ['小红书', '种草', '美妆']
    }
  },
  {
    id: 'scenario_005',
    title: '简历优化助手',
    description: '优化求职简历的项目经历描述',
    category: '职业',
    difficulty: 'intermediate',
    industry: 'HR',
    task: {
      id: 'scenario_task_005',
      title: '项目经历优化',
      description: '使用STAR法则优化项目描述',
      category: 'foundation',
      difficulty: 'intermediate',
      estimatedTime: 25,
      objectives: ['使用STAR结构', '量化成果', '突出个人贡献'],
      instructions: `
# 原始描述
负责公司官网改版项目，与设计师和开发配合完成。

# 优化要求
使用STAR法则重写：
- S (Situation): 项目背景
- T (Task): 你的任务
- A (Action): 具体行动
- R (Result): 量化成果

# 字数
150字左右

# 注意
- 强调个人贡献而非团队成果
- 数据具体化（如"提升30%"）
- 使用动词开头（主导、优化、实现等）
      `,
      hints: ['背景可提旧官网转化率低', '任务是负责需求分析和项目管理', '行动包括用户调研、原型设计等', '结果用转化率提升XX%量化'],
      testCases: [{id: 'stc_005_1', input: '', expectedKeywords: ['主导', '提升', '%', '用户'], description: '包含STAR要素和量化数据'}],
      tags: ['简历', 'STAR', 'HR']
    }
  },
  {
    id: 'scenario_006',
    title: '代码注释生成',
    description: '为复杂函数编写清晰的文档注释',
    category: '编程',
    difficulty: 'intermediate',
    industry: '软件开发',
    task: {
      id: 'scenario_task_006',
      title: 'Python函数文档',
      description: '编写符合PEP 257规范的docstring',
      category: 'foundation',
      difficulty: 'intermediate',
      estimatedTime: 20,
      objectives: ['符合PEP 257', '说明参数和返回值', '包含使用示例'],
      instructions: `
# 目标函数
\`\`\`python
def calculate_discount(price, quantity, vip_level):
    if vip_level == 'gold':
        discount = 0.2
    elif vip_level == 'silver':
        discount = 0.1
    else:
        discount = 0.05
    
    if quantity >= 10:
        discount += 0.05
    
    return price * quantity * (1 - discount)
\`\`\`

# 任务
为该函数编写完整的docstring，包含：
1. 功能简述（一句话）
2. 参数说明（类型和含义）
3. 返回值说明
4. 使用示例
      `,
      hints: ['使用三引号docstring', '参数用Args格式说明', '示例用>>> 开头', '说明VIP等级的折扣规则'],
      testCases: [{id: 'stc_006_1', input: '', expectedKeywords: ['Args', 'Returns', 'float', '>>>'], description: '包含标准docstring格式'}],
      tags: ['Python', '注释', '文档']
    }
  },
  {
    id: 'scenario_007',
    title: '会议纪要生成',
    description: '将会议录音整理为结构化纪要',
    category: '办公',
    difficulty: 'intermediate',
    industry: '企业服务',
    task: {
      id: 'scenario_task_007',
      title: '产品评审会纪要',
      description: '整理产品评审会议的讨论内容',
      category: 'foundation',
      difficulty: 'intermediate',
      estimatedTime: 30,
      objectives: ['结构清晰', '要点完整', '标注行动项'],
      instructions: `
# 会议信息
- 主题：APP 3.0版本功能评审
- 参会：产品、研发、设计、运营
- 时长：60分钟

# 讨论要点（简述）
1. 新增社区功能的必要性
2. 首页改版设计方案争议
3. 上线时间与资源分配

# 输出要求
包含以下部分：
- 会议基本信息
- 讨论要点及结论
- 待办事项（责任人+截止日期）
- 下次会议安排

# 格式
使用Markdown，条理清晰
      `,
      hints: ['用表格呈现待办事项', '结论要明确具体', '争议点要记录双方观点', '行动项标注@责任人'],
      testCases: [{id: 'stc_007_1', input: '', expectedKeywords: ['待办', '责任人', '时间', '结论'], description: '包含结构化要素'}],
      tags: ['会议', '纪要', '办公']
    }
  },
  {
    id: 'scenario_008',
    title: '英语学习计划',
    description: '制定个性化的英语学习计划',
    category: '教育',
    difficulty: 'beginner',
    industry: '在线教育',
    task: {
      id: 'scenario_task_008',
      title: '雅思备考计划',
      description: '为雅思考生制定3个月学习计划',
      category: 'foundation',
      difficulty: 'beginner',
      estimatedTime: 25,
      objectives: ['目标明确', '计划可执行', '包含检测节点'],
      instructions: `
# 学员信息
- 目标：雅思6.5分
- 现状：英语四级水平
- 时间：3个月
- 每日学习：2小时

# 计划要求
包含以下部分：
1. 总体目标拆解
2. 月度计划（3个月）
3. 周计划示例（第1周）
4. 每日学习清单
5. 检测节点（模拟考试）

# 注意
- 计划要具体可执行
- 平衡听说读写四项
- 设置阶段性目标
      `,
      hints: ['第一个月打基础（词汇+语法）', '第二个月专项突破', '第三个月模拟冲刺', '每周设置检测点'],
      testCases: [{id: 'stc_008_1', input: '', expectedKeywords: ['词汇', '听力', '模拟', '目标'], description: '包含完整学习规划'}],
      tags: ['教育', '雅思', '学习计划']
    }
  },
  {
    id: 'scenario_009',
    title: '邮件回复模板',
    description: '撰写专业得体的商务邮件',
    category: '商务',
    difficulty: 'beginner',
    industry: '商务沟通',
    task: {
      id: 'scenario_task_009',
      title: '延期交付说明',
      description: '向客户解释项目延期并提供解决方案',
      category: 'foundation',
      difficulty: 'beginner',
      estimatedTime: 15,
      objectives: ['态度诚恳', '说明原因', '给出补救方案'],
      instructions: `
# 背景
你负责的项目因供应链问题将延期7天交付。

# 任务
撰写一封给客户的邮件，包含：
1. 开头致歉
2. 说明延期原因（客观真实）
3. 新的交付时间
4. 补救措施（如补偿方案）
5. 确保未来避免的措施

# 语气
- 专业、诚恳
- 承担责任而非推诿
- 积极提供解决方案

# 字数
200-300字
      `,
      hints: ['开头直接表达歉意', '原因要客观，避免抱怨', '补救方案要具体', '结尾表达感谢和承诺'],
      testCases: [{id: 'stc_009_1', input: '', expectedKeywords: ['抱歉', '延期', '补偿', '保证'], description: '包含致歉和解决方案'}],
      tags: ['邮件', '商务', '沟通']
    }
  },
  {
    id: 'scenario_010',
    title: '新闻稿撰写',
    description: '为企业活动撰写新闻稿',
    category: '公关',
    difficulty: 'intermediate',
    industry: '公关传播',
    task: {
      id: 'scenario_task_010',
      title: '产品发布会新闻稿',
      description: '撰写新产品发布会的新闻稿',
      category: 'foundation',
      difficulty: 'intermediate',
      estimatedTime: 35,
      objectives: ['符合新闻稿格式', '突出新闻点', '引用关键人物'],
      instructions: `
# 活动信息
- 事件：某科技公司发布AI芯片
- 时间：2024年11月20日
- 地点：北京国际会议中心
- 亮点：性能提升300%，功耗降低50%

# 新闻稿要求
包含：
1. 标题（简洁有力）
2. 导语（5W1H）
3. 正文（产品亮点、行业意义）
4. 引用（CEO发言）
5. 公司简介

# 格式
倒金字塔结构，600字左右
      `,
      hints: ['标题突出"首款"、"领先"等关键词', '导语包含时间、地点、人物、事件', '引用CEO金句增强可信度', '公司简介放最后'],
      testCases: [{id: 'stc_010_1', input: '', expectedKeywords: ['发布', 'CEO', '性能', '行业'], description: '符合新闻稿格式'}],
      tags: ['新闻稿', '公关', '发布会']
    }
  },
  {
    id: 'scenario_011',
    title: 'SQL查询生成',
    description: '将自然语言转换为SQL查询',
    category: '技术',
    difficulty: 'advanced',
    industry: '数据库',
    task: {
      id: 'scenario_task_011',
      title: '复杂查询构建',
      description: '根据需求编写SQL查询语句',
      category: 'advanced',
      difficulty: 'advanced',
      estimatedTime: 30,
      objectives: ['语法正确', '逻辑清晰', '性能优化'],
      instructions: `
# 数据库表结构
orders (id, user_id, amount, order_date, status)
users (id, name, register_date, vip_level)

# 查询需求
统计2024年每月VIP用户的订单总额，
要求：
1. 只统计已完成订单
2. 按月分组
3. 只显示订单总额>10000的月份
4. 按月份降序排列

# 输出
完整的SQL语句，并添加注释说明
      `,
      hints: ['使用JOIN连接两表', 'WHERE过滤status和vip_level', 'GROUP BY按月分组', 'HAVING过滤总额'],
      testCases: [{id: 'stc_011_1', input: '', expectedKeywords: ['JOIN', 'GROUP BY', 'HAVING', 'ORDER BY'], description: '包含必要的SQL关键字'}],
      tags: ['SQL', '数据库', '查询']
    }
  },
  {
    id: 'scenario_012',
    title: '品牌Slogan创作',
    description: '为品牌创作记忆点强的Slogan',
    category: '品牌',
    difficulty: 'advanced',
    industry: '品牌策划',
    task: {
      id: 'scenario_task_012',
      title: '环保品牌Slogan',
      description: '为环保品牌设计核心Slogan',
      category: 'advanced',
      difficulty: 'advanced',
      estimatedTime: 40,
      objectives: ['简洁有力', '传递品牌价值', '易于传播'],
      instructions: `
# 品牌信息
- 名称：绿循（GreenCycle）
- 定位：可持续生活方式倡导者
- 核心价值：环保、美好生活、科技赋能
- 目标用户：25-40岁都市白领

# 创作要求
1. 提供3个Slogan方案
2. 每个方案包含：
   - Slogan文案（10字以内）
   - 创意说明（50字）
   - 适用场景

# 参考
- Keep: 自律给我自由
- Nike: Just Do It
- Apple: Think Different

# 注意
- 避免说教感
- 兼顾中英文
- 易于口语化传播
      `,
      hints: ['方案1可走情感路线', '方案2强调行动', '方案3体现科技感', '避免"环保"等直白词汇'],
      testCases: [{id: 'stc_012_1', input: '', expectedKeywords: ['方案', '创意', '场景'], description: '包含多个方案和说明'}],
      tags: ['Slogan', '品牌', '创意']
    }
  }
];

// 任务链配置
export const taskChains = [
  {
    id: 'chain_001',
    title: '提示词工程基础',
    description: '从零开始掌握提示词编写',
    tasks: ['task_001', 'task_002'],
    estimatedTime: 35
  },
  {
    id: 'chain_002',
    title: '对话系统设计',
    description: '学习多轮对话和角色扮演',
    tasks: ['task_001', 'task_101', 'task_102'],
    estimatedTime: 70
  },
  {
    id: 'chain_003',
    title: '高级提示词技巧',
    description: 'Few-shot 和 CoT 实战',
    tasks: ['task_001', 'task_002', 'task_201', 'task_301'],
    estimatedTime: 125
  }
];

// 导出所有任务
export const allTasks = [...foundationTasks, ...chatTasks, ...fewshotTasks, ...advancedTasks];

// 根据 ID 查找任务
export const getTaskById = (id) => {
  return allTasks.find(task => task.id === id);
};

// 根据难度筛选任务
export const getTasksByDifficulty = (difficulty)=> {
  return allTasks.filter(task => task.difficulty === difficulty);
};

// 根据分类筛选任务
export const getTasksByCategory = (category)=> {
  return allTasks.filter(task => task.category === category);
};

// 综合项目模式数据
// export interface Project {
//   id: string;
//   title: string;
//   description: string;
//   category: string;
//   difficulty;
//   estimatedDays: number;
//   objectives: string[];
//   deliverables: string[];
//   checklist: ChecklistItem[];
//   resources: string[];
//   evalSet;
// }

// export interface ChecklistItem {
//   id: string;
//   title: string;
//   completed: boolean;
//   subtasks[];
// }

export const comprehensiveProjects = [
  {
    id: 'project_001',
    title: '智能客服提示词系统开发',
    description: '从零构建一个完整的电商客服AI提示词库',
    category: '客服',
    difficulty: 'intermediate',
    estimatedDays: 14,
    objectives: [
      '设计客服对话流程',
      '编写场景化提示词模板',
      '建立评测标准',
      '优化响应质量'
    ],
    deliverables: [
      '客服对话流程图',
      '10+个场景提示词模板',
      '评测集（50+测试用例）',
      '优化报告'
    ],
    checklist: [
      {
        id: 'ck_001_1',
        title: '需求分析与流程设计',
        completed: false,
        subtasks: ['梳理客服场景', '绘制对话流程图', '定义关键指标']
      },
      {
        id: 'ck_001_2',
        title: '基础提示词模板开发',
        completed: false,
        subtasks: ['问候语模板', '产品咨询模板', '订单查询模板', '售后处理模板']
      },
      {
        id: 'ck_001_3',
        title: '多轮对话设计',
        completed: false,
        subtasks: ['上下文管理策略', '异常处理模板', '转人工触发规则']
      },
      {
        id: 'ck_001_4',
        title: '评测集构建',
        completed: false,
        subtasks: ['编写测试用例', '设置评分标准', '执行批量评测']
      },
      {
        id: 'ck_001_5',
        title: '迭代优化',
        completed: false,
        subtasks: ['分析失败案例', '优化提示词', '二次评测']
      },
      {
        id: 'ck_001_6',
        title: '文档与交付',
        completed: false,
        subtasks: ['使用手册', '最佳实践总结', '项目复盘']
      }
    ],
    resources: [
      '客服对话录音样本（提供）',
      '常见问题FAQ列表',
      '产品知识库文档',
      '评测标准模板'
    ],
    evalSet: 'eval_set_customer_service'
  },
  {
    id: 'project_002',
    title: '内容创作AI助手打造',
    description: '构建一套覆盖多种文案场景的AI创作提示词体系',
    category: '内容创作',
    difficulty: 'advanced',
    estimatedDays: 21,
    objectives: [
      '覆盖5+类文案场景',
      '建立风格化模板库',
      '实现质量可控生成',
      '建立评审机制'
    ],
    deliverables: [
      '文案分类体系',
      '20+个风格化模板',
      '创作SOP文档',
      '质量评估体系'
    ],
    checklist: [
      {
        id: 'ck_002_1',
        title: '文案分类与定位',
        completed: false,
        subtasks: ['确定覆盖场景', '分析目标受众', '定义风格特征']
      },
      {
        id: 'ck_002_2',
        title: '营销文案模板开发',
        completed: false,
        subtasks: ['产品描述', '活动宣传', '社交媒体', 'Email营销']
      },
      {
        id: 'ck_002_3',
        title: '品牌内容模板开发',
        completed: false,
        subtasks: ['品牌故事', 'Slogan', '价值观表达']
      },
      {
        id: 'ck_002_4',
        title: '教育内容模板开发',
        completed: false,
        subtasks: ['科普文章', '教程指南', '问答内容']
      },
      {
        id: 'ck_002_5',
        title: '风格调优与A/B测试',
        completed: false,
        subtasks: ['创建风格变体', '执行A/B测试', '数据分析']
      },
      {
        id: 'ck_002_6',
        title: '质量保障体系建立',
        completed: false,
        subtasks: ['评审checklist', '人工审核流程', '反馈机制']
      },
      {
        id: 'ck_002_7',
        title: '知识库与文档',
        completed: false,
        subtasks: ['模板使用手册', '最佳实践案例', '常见问题FAQ']
      }
    ],
    resources: [
      '优秀文案样本集',
      '品牌Tone & Voice指南',
      '目标受众画像',
      'SEO关键词库'
    ],
    evalSet: 'eval_set_content_creation'
  },
  {
    id: 'project_003',
    title: '编程助手提示词工程',
    description: '开发面向开发者的AI编程辅助提示词系统',
    category: '技术',
    difficulty: 'advanced',
    estimatedDays: 18,
    objectives: [
      '覆盖代码全生命周期',
      '支持多种编程语言',
      '提供调试与优化建议',
      '保证代码质量'
    ],
    deliverables: [
      '编程场景分类',
      '15+个代码辅助模板',
      '代码质量评估标准',
      '最佳实践文档'
    ],
    checklist: [
      {
        id: 'ck_003_1',
        title: '场景分析与规划',
        completed: false,
        subtasks: ['代码生成', '代码解释', '代码审查', '调试辅助', '重构建议']
      },
      {
        id: 'ck_003_2',
        title: '代码生成模板',
        completed: false,
        subtasks: ['函数生成', '类设计', 'API调用', '算法实现']
      },
      {
        id: 'ck_003_3',
        title: '代码质量提升模板',
        completed: false,
        subtasks: ['代码审查', '性能优化', '安全检查', '最佳实践']
      },
      {
        id: 'ck_003_4',
        title: '文档与注释模板',
        completed: false,
        subtasks: ['docstring生成', 'README撰写', 'API文档']
      },
      {
        id: 'ck_003_5',
        title: '多语言适配',
        completed: false,
        subtasks: ['Python', 'JavaScript', 'Java', 'Go']
      },
      {
        id: 'ck_003_6',
        title: '测试与验证',
        completed: false,
        subtasks: ['功能测试', '边界case验证', '性能基准']
      }
    ],
    resources: [
      '编程风格指南',
      '常见bug模式库',
      '性能优化手册',
      '安全编码规范'
    ],
    evalSet: 'eval_set_coding_assistant'
  }
];

// 获取项目进度百分比
export const getProjectProgress = (project)=> {
  const total = project.checklist.length;
  const completed = project.checklist.filter(item => item.completed).length;
  return total > 0 ? Math.round((completed / total) * 100) : 0;
};

