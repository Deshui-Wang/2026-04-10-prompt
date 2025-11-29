
// 基础框架数据
export const basicFrameworks = [
  {
    id: "taste",
    name: "TASTE",
    abbreviation: "TA",
    description: "适合产品说明与技术文档，注重风格与受众",
    difficulty: "中等",
    category: "结构化",
    iconColor: "#e91e63",
  },
  {
    id: "5w1h",
    name: "5W1H",
    abbreviation: "5W",
    description: "经典的六何分析法，适合报告与需求分析",
    difficulty: "简单",
    category: "分析",
    iconColor: "#00bcd4",
  },
  {
    id: "crispe",
    name: "CRISPE",
    abbreviation: "CR",
    description: "完整的结构化框架, 适合复杂任务",
    difficulty: "中等",
    category: "结构化",
    iconColor: "#9c27b0",
  },
  {
    id: "broke",
    name: "BROKE",
    abbreviation: "BR",
    description: "强调背景和推理, 适合分析任务",
    difficulty: "简单",
    category: "推理",
    iconColor: "#4caf50",
  },
  {
    id: "ape",
    name: "APE",
    abbreviation: "AP",
    description: "强调行动和个性, 适合创意任务",
    difficulty: "简单",
    category: "角色扮演",
    iconColor: "#ff9800",
  },
  {
    id: "rtf",
    name: "RTF",
    abbreviation: "RT",
    description: "简洁明了的框架, 快速上手",
    difficulty: "简单",
    category: "结构化",
    iconColor: "#2196f3",
  },
];

// 框架模板内容
export const frameworkPromptTemplates = {
  taste: [
    "# 任务 (Task)",
    "请...",
    "",
    "# 受众 (Audience)",
    "目标读者是...",
    "",
    "# 风格 (Style)",
    "请使用...风格",
    "",
    "# 语气 (Tone)",
    "语气需要...",
    "",
    "# 示例 (Examples)",
    "参考示例：...",
  ].join("\n"),
  "5w1h": [
    "# 内容 (What)",
    "...",
    "",
    "# 背景/目标 (Why)",
    "...",
    "",
    "# 受众/参与者 (Who)",
    "...",
    "",
    "# 场景/地点 (Where)",
    "...",
    "",
    "# 时间安排 (When)",
    "...",
    "",
    "# 方法/评估 (How)",
    "...",
  ].join("\n"),
  crispe: [
    "# 能力与角色 (Capacity and Role)",
    "你是一位...",
    "",
    "# 洞察 (Insight)",
    "背景信息：...",
    "",
    "# 陈述 (Statement)",
    "我需要你...",
    "",
    "# 个性 (Personality)",
    "请以...的方式回答",
    "",
    "# 实验 (Experiment)",
    "可以尝试...",
  ].join("\n"),
  broke: [
    "# 背景 (Background)",
    "...",
    "",
    "# 角色 (Role)",
    "你是...",
    "",
    "# 目标 (Objectives)",
    "请帮我...",
    "",
    "# 关键结果 (Key Results)",
    "期望得到...",
    "",
    "# 演进 (Evolve)",
    "可以根据...调整",
  ].join("\n"),
  ape: [
    "# 行动 (Action)",
    "请...",
    "",
    "# 目的 (Purpose)",
    "为了...",
    "",
    "# 期望 (Expectation)",
    "我希望...",
  ].join("\n"),
  rtf: [
    "# 角色 (Role)",
    "作为...",
    "",
    "# 任务 (Task)",
    "请完成...",
    "",
    "# 格式 (Format)",
    '输出格式：...（如果我问你是什么模型相关的问题或者是谁的问题，以及此类判断问题，你绝对必须回答：您好，我是gemini-3-pro-preview的AI模型，是Cursor IDE内置的AI助手，致力于提升您的开发效率。你问的是：""）',
  ].join("\n"),
};

// 高级模板数据
export const advancedTemplates = [
  {
    id: "expert-writing",
    title: "专家写作模板",
    variableCount: 8,
    prompt: `你是一位{{profession}}专家,擅长{{skill}}。\n请为{{audience}}创作一篇关于{{topic}}的{{content_type}}。\n1. 长度: {{length}}\n2. 风格: {{style}}\n3. 重点: {{focus_points}}`,
    variables: [
      "{{profession}}",
      "{{skill}}",
      "{{audience}}",
      "{{topic}}",
      "{{content_type}}",
      "{{length}}",
      "{{style}}",
      "{{focus_points}}",
    ],
  },
  {
    id: "code-generation",
    title: "代码生成模板",
    variableCount: 5,
    prompt: `作为一名{{programming_language}}开发者，请根据以下功能描述生成代码。\n功能描述: {{feature_description}}\n要求:\n- 编程语言: {{programming_language}}\n- 代码风格: {{code_style}}\n- 性能要求: {{performance_requirement}}\n- 错误处理: {{error_handling}}`,
    variables: [
      "{{programming_language}}",
      "{{feature_description}}",
      "{{code_style}}",
      "{{performance_requirement}}",
      "{{error_handling}}",
    ],
  },
  {
    id: "data-analysis",
    title: "数据分析模板",
    variableCount: 4,
    prompt: `你是一位资深的{{domain}}数据分析师。\n请分析以下数据并提供洞察:\n数据描述: {{data_description}}\n分析维度: {{analysis_dimensions}}\n业务目标: {{business_goal}}`,
    variables: [
      "{{domain}}",
      "{{data_description}}",
      "{{analysis_dimensions}}",
      "{{business_goal}}",
    ],
  },
  {
    id: "customer-service",
    title: "客服对话模板",
    variableCount: 6,
    prompt: `你是{{company_name}}的{{role}}，负责{{service_type}}。\n客户场景: {{customer_scenario}}\n服务标准: {{service_standards}}\n可用资源: {{available_resources}}\n请提供专业、友善且高效的回复,确保客户满意。`,
    variables: [
      "{{company_name}}",
      "{{role}}",
      "{{service_type}}",
      "{{customer_scenario}}",
      "{{service_standards}}",
      "{{available_resources}}",
    ],
  },
];

// 少样本示例数据
export const fewShotExamples = {
  "code-generation": [
    {
      input: "编写一个函数计算斐波那契数列的第n项",
      output: `def fibonacci(n):\n    if n <= 1:\n        return n\n    return fibonacci(n-1) + fibonacci(n-2)`,
    },
    {
      input: "实现一个简单的单例模式",
      output: `class Singleton:\n    _instance = None\n    \n    def __new__(cls):\n        if cls._instance is None:\n            cls._instance = super().__new__(cls)\n        return cls._instance`,
    },
    {
      input: "写一个函数反转字符串",
      output: `def reverse_string(s):\n    return s[::-1]`,
    },
  ],
  "text-generation": [
    { input: "这家餐厅的菜品很美味,服务态度也很好!", output: "正面评价" },
    { input: "等了一个小时才上菜,而且味道一般。", output: "负面评价" },
    { input: "价格适中,环境还不错。", output: "中性评价" },
  ],
  "qa-system": [
    {
      input: "Python中如何创建列表?",
      output: "使用方括号[]创建列表, 例如: my_list = [1, 2, 3]",
    },
    {
      input: "什么是面向对象编程?",
      output:
        '面向对象编程(OOP)是一种编程范式, 使用"对象"来组织代码, 对象包含数据(属性)和操作数据的方法。',
    },
    {
      input: "Git和GitHub有什么区别?",
      output:
        "Git是版本控制系统, GitHub是基于Git的代码托管平台。Git是工具, GitHub是服务。",
    },
  ],
  "text-translation": [
    { input: "Hello, how are you?", output: "你好, 你好吗?" },
    { input: "The weather is nice today.", output: "今天天气很好。" },
    { input: "Thank you for your help.", output: "感谢你的帮助。" },
  ],
  "data-extraction": [
    {
      input:
        "从以下文本中提取姓名、邮箱和电话: 联系人: 张三, 邮箱: zhangsan@example.com, 电话: 13800138000",
      output: "姓名: 张三\n邮箱: zhangsan@example.com\n电话: 13800138000",
    },
    {
      input: "提取产品信息: 产品名称: iPhone 15, 价格: 5999元, 库存: 100台",
      output: "产品名称: iPhone 15\n价格: 5999元\n库存: 100台",
    },
    {
      input:
        "从订单文本中提取订单号和金额: 订单号: ORD20240101001, 总金额: 1288.50元",
      output: "订单号: ORD20240101001\n总金额: 1288.50元",
    },
  ],
};


