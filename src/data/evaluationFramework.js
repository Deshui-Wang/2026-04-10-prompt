/**
 * 提示词评估框架 - 完整的评估模型体系
 * 基于"目标导向 - 能力适配 - 结果可控"三大核心逻辑
 */

// ==================== 评估维度定义 ====================

// export interface EvaluationDimension {
//   id: string;
//   name: string;
//   description: string;
//   category; // 结构化维度 or 任务导向
//   weight: number; // 权重 0-100
//   positiveIndicators: string[]; // 正向表现
//   negativeIndicators: string[]; // 负向表现
// }

// 结构化维度框架的6个核心维度
export const structuralDimensions = [
  {
    id: 'goal-clarity',
    name: '目标清晰度',
    description: '是否明确"AI要做什么、做到什么标准"',
    category: 'structure',
    weight: 20,
    positiveIndicators: [
      '含具体任务（如"写300字产品文案"）',
      '明确结果要求（如"突出环保卖点，口语化"）',
      '有可衡量的标准',
      '目标单一明确'
    ],
    negativeIndicators: [
      '模糊表述（如"写个文案""分析一下这个问题"）',
      '缺少具体要求',
      '目标多重且矛盾',
      '无法判断完成标准'
    ]
  },
  {
    id: 'role-scene',
    name: '角色与场景定义',
    description: '是否为AI设定合理角色，补充场景背景',
    category: 'structure',
    weight: 15,
    positiveIndicators: [
      '角色匹配任务（如"以小学数学老师身份讲鸡兔同笼"）',
      '明确目标受众（如"面向00后用户"）',
      '提供场景背景信息',
      '角色专业度适配'
    ],
    negativeIndicators: [
      '无角色设定',
      '角色错位（如"以医生身份写代码"）',
      '缺少受众定义',
      '场景信息缺失'
    ]
  },
  {
    id: 'instruction-completeness',
    name: '指令完整性',
    description: '是否包含"输入信息、操作步骤、输出格式"三要素',
    category: 'structure',
    weight: 25,
    positiveIndicators: [
      '含输入（如"基于以下用户反馈：XXX"）',
      '明确步骤（如"先提炼问题，再给解决方案"）',
      '指定格式（如"分3点，每点配例子"）',
      '逻辑链路完整'
    ],
    negativeIndicators: [
      '缺关键信息（只给任务，不给输入数据）',
      '不给输出格式',
      '步骤不清晰',
      '信息链断裂'
    ]
  },
  {
    id: 'constraints-boundaries',
    name: '约束与边界',
    description: '是否明确"不能做什么、避免什么问题"',
    category: 'structure',
    weight: 15,
    positiveIndicators: [
      '含禁忌（如"文案不使用网络热词"）',
      '精度要求（如"数据误差不超过5%"）',
      '长度限制明确',
      '风格约束清晰'
    ],
    negativeIndicators: [
      '无约束导致AI发散',
      '偏离主题',
      '输出过长/过短',
      '违反隐性规则'
    ]
  },
  {
    id: 'result-consistency',
    name: '结果一致性',
    description: '同一提示词多次输入AI，产出结果的稳定度',
    category: 'structure',
    weight: 15,
    positiveIndicators: [
      '多次输出核心观点一致',
      '格式稳定',
      '精度一致',
      '结构可预期'
    ],
    negativeIndicators: [
      '每次输出差异大',
      '有时写文案，有时写分析报告',
      '格式不统一',
      '质量波动大'
    ]
  },
  {
    id: 'efficiency-cost',
    name: '效率与成本',
    description: '提示词是否"简洁且高效"（避免冗余指令）',
    category: 'structure',
    weight: 10,
    positiveIndicators: [
      '短指令实现目标',
      '无冗余描述',
      '减少AI思考成本',
      'Token使用优化'
    ],
    negativeIndicators: [
      '指令冗余（重复描述任务）',
      '加入无关背景',
      'Token浪费',
      '需多次迭代'
    ]
  }
];

// ==================== 量化评估指标 ====================

// export interface QuantitativeMetric {
//   id: string;
//   name: string;
//   taskType: string; // 任务类型
//   description: string;
//   calculationMethod: string;
//   targetThreshold: string; // 目标阈值
//   unit: string;
// }

export const quantitativeMetrics = [
  // 内容生成（文案）
  {
    id: 'content-theme-fit',
    name: '主题契合度',
    taskType: '内容生成',
    description: '输出内容与主题的匹配程度',
    calculationMethod: '人工标注"输出是否匹配主题"，契合样本数 / 总样本数',
    targetThreshold: '≥90%',
    unit: '%'
  },
  {
    id: 'content-format-compliance',
    name: '格式合规率',
    taskType: '内容生成',
    description: '输出格式符合要求的比例',
    calculationMethod: '符合格式（如"分点""300字内"）的样本数 / 总样本数',
    targetThreshold: '≥95%',
    unit: '%'
  },
  
  // 信息提取（摘要）
  {
    id: 'extract-coverage',
    name: '关键信息覆盖率',
    taskType: '信息提取',
    description: '提取出关键信息的完整度',
    calculationMethod: '提取出的关键信息数量 / 实际关键信息总数',
    targetThreshold: '≥85%',
    unit: '%'
  },
  {
    id: 'extract-redundancy',
    name: '冗余率',
    taskType: '信息提取',
    description: '无关内容的占比',
    calculationMethod: '无关内容字数 / 总字数',
    targetThreshold: '≤10%',
    unit: '%'
  },
  
  // 电商文案
  {
    id: 'ecom-keyword-hit',
    name: '关键词命中率',
    taskType: '电商文案',
    description: '核心关键词的覆盖情况',
    calculationMethod: '含核心关键词的样本数 / 总样本数',
    targetThreshold: '≥95%',
    unit: '%'
  },
  {
    id: 'ecom-selling-point',
    name: '卖点覆盖率',
    taskType: '电商文案',
    description: '指定卖点的突出程度',
    calculationMethod: '突出指定卖点的样本数 / 总样本数',
    targetThreshold: '≥90%',
    unit: '%'
  },
  
  // 代码生成
  {
    id: 'code-compile-rate',
    name: '编译通过率',
    taskType: '代码生成',
    description: '生成代码可编译的比例',
    calculationMethod: '可成功编译的代码样本数 / 总样本数',
    targetThreshold: '≥80%',
    unit: '%'
  },
  {
    id: 'code-function-rate',
    name: '功能达标率',
    taskType: '代码生成',
    description: '实现指定功能的比例',
    calculationMethod: '实现指定功能的样本数 / 总样本数',
    targetThreshold: '≥75%',
    unit: '%'
  },
  
  // 逻辑推理（数学）
  {
    id: 'logic-accuracy',
    name: '答案准确率',
    taskType: '逻辑推理',
    description: '答案正确的比例',
    calculationMethod: '答案正确的样本数 / 总样本数',
    targetThreshold: '≥85%',
    unit: '%'
  },
  {
    id: 'logic-step-completeness',
    name: '步骤完整性',
    taskType: '逻辑推理',
    description: '推理步骤的完整度',
    calculationMethod: '包含关键推理步骤的样本数 / 总样本数',
    targetThreshold: '≥80%',
    unit: '%'
  }
];

// ==================== 评估方法 ====================


// export interface EvaluationMethodConfig {
//   id: string;
//   name: string;
//   type: EvaluationMethod;
//   description: string;
//   applicableScenarios: string[];
//   steps: string[];
//   tools[];
// }

export const evaluationMethods = [
  {
    id: 'expert-review',
    name: '专家评审法',
    type: 'qualitative',
    description: '由熟悉AI能力和任务场景的专家进行人工打分',
    applicableScenarios: ['早期设计', '快速初筛', '主观质量判断'],
    steps: [
      '组建评审专家团队（Prompt工程师、业务专家）',
      '对照结构化维度框架逐项判断',
      '给出合格/需优化结论',
      '提供优化建议'
    ],
    tools: ['评分表', '检查清单']
  },
  {
    id: 'sample-test',
    name: '小样本测试法',
    type: 'qualitative',
    description: '用同一提示词在AI上测试3-5次，观察输出一致性',
    applicableScenarios: ['快速验证', '一致性检查', '早期迭代'],
    steps: [
      '准备测试提示词',
      '在AI上运行3-5次',
      '记录每次输出结果',
      '分析输出的方向一致性',
      '判断是否需要补充约束'
    ],
    tools: ['测试记录表']
  },
  {
    id: 'user-feedback',
    name: '用户反馈法',
    type: 'qualitative',
    description: '收集终端用户的主观反馈判断实用性',
    applicableScenarios: ['实际业务场景', '用户体验优化'],
    steps: [
      '部署提示词到实际业务',
      '收集用户使用反馈',
      '统计需要二次修改的比例',
      '评估是否符合使用场景'
    ],
    tools: ['反馈问卷', '使用统计']
  },
  {
    id: 'quantitative-eval',
    name: '定量评估',
    type: 'quantitative',
    description: '通过数据指标量化提示词效果',
    applicableScenarios: ['精准验证', '优化迭代', '效果对比'],
    steps: [
      '确定评估指标（根据任务类型）',
      '数据采集（N≥30个样本）',
      '计算指标得分',
      '对比基准或行业阈值',
      '判断是否达标'
    ],
    tools: ['数据采集工具', '统计分析工具']
  },
  {
    id: 'hybrid-eval',
    name: '混合评估',
    type: 'hybrid',
    description: '结合定性和定量方法的综合评估',
    applicableScenarios: ['全面评估', '重要项目', '专业场景'],
    steps: [
      '第一阶段：定性初筛（专家评审）',
      '第二阶段：小样本测试验证',
      '第三阶段：定量指标测量',
      '第四阶段：用户反馈收集',
      '综合分析形成评估报告'
    ],
    tools: ['综合评估平台', '多维度分析工具']
  }
];

// ==================== 任务类型定义 ====================

export const taskTypes = [
  { value: '内容生成', label: '内容生成（文案、文章）', icon: '✍️' },
  { value: '信息提取', label: '信息提取（摘要、关键词）', icon: '📑' },
  { value: '电商文案', label: '电商文案（标题、描述）', icon: '🛒' },
  { value: '代码生成', label: '代码生成（编程、调试）', icon: '💻' },
  { value: '逻辑推理', label: '逻辑推理（数学、分析）', icon: '🧮' },
  { value: '对话交互', label: '对话交互（客服、助手）', icon: '💬' },
  { value: '翻译转换', label: '翻译转换（语言、格式）', icon: '🌐' }
];

// ==================== 评估框架类型 ====================

// export interface EvaluationFramework {
//   id: string;
//   name: string;
//   type;
//   description: string;
//   dimensions: EvaluationDimension[];
//   applicableScenarios: string[];
// }

export const evaluationFrameworks = [
  {
    id: 'structural-framework',
    name: '结构化维度框架',
    type: 'structural',
    description: '从提示词的"设计要素"和"产出结果"双向拆解，适合新手快速上手',
    dimensions: structuralDimensions,
    applicableScenarios: [
      '通用场景评估',
      '新手学习使用',
      '快速质量检查',
      '标准化评估流程'
    ]
  },
  {
    id: 'task-oriented-framework',
    name: '任务导向型框架',
    type: 'task-oriented',
    description: '以"业务价值"为核心，倒推提示词质量，适合企业级场景',
    dimensions: [], // 动态根据任务类型选择指标
    applicableScenarios: [
      '明确业务目标的任务',
      '可量化效果的场景',
      '企业级应用',
      '效果优化迭代'
    ]
  }
];
