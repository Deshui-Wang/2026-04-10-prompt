/**
 * 预设评测集 - 覆盖所有常见应用场景
 */

// export interface EvalTestCase {
//   id: string;
//   input: string;
//   expectedOutput;
//   criteria: string[];
// }

// export interface EvalRule {
//   id: string;
//   name: string;
//   description: string;
//   weight: number;
// }

// export interface PresetEvalSet {
//   id: string;
//   name: string;
//   description: string;
//   category: string;
//   icon: string;
//   testCases: EvalTestCase[];
//   rules: EvalRule[];
// }

export const presetEvalSets = [
  // ==================== 内容创作类 ====================
  {
    id: 'marketing-copywriting',
    name: '营销文案评测集',
    description: '评估营销类文案的吸引力、说服力和转化能力',
    category: '内容创作',
    icon: '📢',
    testCases: [
      {
        id: 'tc-mk-1',
        input: '智能手表，具备健康监测、运动追踪、消息通知功能',
        criteria: ['突出用户利益', '包含行动号召', '语言生动', '字数适中']
      },
      {
        id: 'tc-mk-2',
        input: '环保购物袋，可折叠，承重20kg，多种颜色',
        criteria: ['强调环保价值', '突出实用性', '吸引眼球', '符合品牌调性']
      },
      {
        id: 'tc-mk-3',
        input: '在线教育课程，职场技能提升，200+课时',
        criteria: ['明确目标受众', '展示课程价值', '制造紧迫感', '可信度强']
      }
    ],
    rules: [
      { id: 'rule-mk-1', name: '吸引力', description: '标题和开头是否吸引目标受众', weight: 25 },
      { id: 'rule-mk-2', name: '价值主张', description: '是否清晰传达产品价值和用户利益', weight: 30 },
      { id: 'rule-mk-3', name: '说服力', description: '是否有足够的理由促使行动', weight: 25 },
      { id: 'rule-mk-4', name: '行动号召', description: '是否包含明确的行动指引', weight: 20 }
    ]
  },
  {
    id: 'article-writing',
    name: '文章写作评测集',
    description: '评估文章的结构、逻辑和可读性',
    category: '内容创作',
    icon: '✍️',
    testCases: [
      {
        id: 'tc-aw-1',
        input: '主题：人工智能对未来工作的影响',
        criteria: ['结构清晰', '论据充分', '观点新颖', '语言流畅']
      },
      {
        id: 'tc-aw-2',
        input: '主题：如何培养良好的阅读习惯',
        criteria: ['实用性强', '步骤明确', '易于理解', '有启发性']
      },
      {
        id: 'tc-aw-3',
        input: '主题：城市绿色出行的重要性',
        criteria: ['观点明确', '数据支持', '逻辑连贯', '呼吁有力']
      }
    ],
    rules: [
      { id: 'rule-aw-1', name: '结构性', description: '文章结构是否合理，层次是否清晰', weight: 25 },
      { id: 'rule-aw-2', name: '逻辑性', description: '论述是否逻辑严密，前后连贯', weight: 25 },
      { id: 'rule-aw-3', name: '可读性', description: '语言表达是否流畅易懂', weight: 25 },
      { id: 'rule-aw-4', name: '内容质量', description: '观点是否有价值，论据是否充分', weight: 25 }
    ]
  },

  // ==================== 客服对话类 ====================
  {
    id: 'customer-service',
    name: '客服对话评测集',
    description: '评估客服场景下的响应质量和问题解决能力',
    category: '对话场景',
    icon: '💬',
    testCases: [
      {
        id: 'tc-cs-1',
        input: '用户：我的订单还没发货，已经3天了',
        criteria: ['礼貌态度', '及时响应', '提供解决方案', '安抚情绪']
      },
      {
        id: 'tc-cs-2',
        input: '用户：这个产品怎么使用？说明书看不懂',
        criteria: ['耐心解答', '步骤清晰', '通俗易懂', '提供补充帮助']
      },
      {
        id: 'tc-cs-3',
        input: '用户：我要退货，质量有问题',
        criteria: ['表达歉意', '了解详情', '说明流程', '跟进承诺']
      }
    ],
    rules: [
      { id: 'rule-cs-1', name: '响应速度', description: '是否及时理解和回应用户需求', weight: 20 },
      { id: 'rule-cs-2', name: '专业性', description: '回答是否专业准确', weight: 25 },
      { id: 'rule-cs-3', name: '同理心', description: '是否体现对用户的理解和关心', weight: 25 },
      { id: 'rule-cs-4', name: '解决能力', description: '是否有效解决或推进问题', weight: 30 }
    ]
  },

  // ==================== 技术开发类 ====================
  {
    id: 'code-generation',
    name: '代码生成评测集',
    description: '评估生成代码的正确性、可读性和最佳实践',
    category: '技术开发',
    icon: '💻',
    testCases: [
      {
        id: 'tc-cg-1',
        input: '编写一个Python函数，判断一个数是否为质数',
        criteria: ['算法正确', '性能优化', '边界处理', '代码规范']
      },
      {
        id: 'tc-cg-2',
        input: '实现JavaScript数组去重函数',
        criteria: ['功能完整', '兼容性好', '注释清晰', '类型安全']
      },
      {
        id: 'tc-cg-3',
        input: '编写SQL查询，统计每个部门的平均工资',
        criteria: ['查询准确', '语法正确', '效率考虑', '可维护性']
      }
    ],
    rules: [
      { id: 'rule-cg-1', name: '正确性', description: '代码逻辑是否正确，是否能实现功能', weight: 35 },
      { id: 'rule-cg-2', name: '可读性', description: '代码是否清晰易懂，命名是否规范', weight: 25 },
      { id: 'rule-cg-3', name: '最佳实践', description: '是否遵循编程最佳实践和规范', weight: 20 },
      { id: 'rule-cg-4', name: '健壮性', description: '是否处理边界情况和异常', weight: 20 }
    ]
  },

  // ==================== 数据分析类 ====================
  {
    id: 'data-analysis',
    name: '数据分析评测集',
    description: '评估数据分析报告的准确性和洞察力',
    category: '分析解读',
    icon: '📊',
    testCases: [
      {
        id: 'tc-da-1',
        input: '销售数据：Q1增长15%，Q2下降8%，Q3增长20%，Q4增长5%',
        criteria: ['趋势分析', '原因推测', '数据可视化', '建议具体']
      },
      {
        id: 'tc-da-2',
        input: '用户留存率：第1天80%，第7天45%，第30天20%',
        criteria: ['关键指标', '流失分析', '对比基准', '优化方向']
      },
      {
        id: 'tc-da-3',
        input: '产品反馈：满意度4.2分，投诉主要集中在配送和质量',
        criteria: ['问题识别', '优先级排序', '解决方案', '预期效果']
      }
    ],
    rules: [
      { id: 'rule-da-1', name: '准确性', description: '数据解读是否准确无误', weight: 30 },
      { id: 'rule-da-2', name: '洞察力', description: '是否能发现深层次的规律和问题', weight: 30 },
      { id: 'rule-da-3', name: '实用性', description: '建议是否具有可操作性', weight: 25 },
      { id: 'rule-da-4', name: '表达力', description: '是否清晰易懂地呈现结论', weight: 15 }
    ]
  },

  // ==================== 教育培训类 ====================
  {
    id: 'educational-content',
    name: '教育内容评测集',
    description: '评估教学内容的有效性和适配性',
    category: '教育培训',
    icon: '🎓',
    testCases: [
      {
        id: 'tc-ec-1',
        input: '讲解主题：Python变量和数据类型（面向零基础学习者）',
        criteria: ['概念清晰', '示例丰富', '循序渐进', '互动练习']
      },
      {
        id: 'tc-ec-2',
        input: '讲解主题：市场营销4P理论（面向商科学生）',
        criteria: ['理论准确', '案例生动', '实践结合', '启发思考']
      },
      {
        id: 'tc-ec-3',
        input: '讲解主题：摄影构图技巧（面向爱好者）',
        criteria: ['技巧实用', '图文结合', '难度适中', '激发兴趣']
      }
    ],
    rules: [
      { id: 'rule-ec-1', name: '易学性', description: '内容是否适合目标学习者的水平', weight: 30 },
      { id: 'rule-ec-2', name: '有效性', description: '是否能帮助学习者掌握知识', weight: 30 },
      { id: 'rule-ec-3', name: '趣味性', description: '是否能保持学习者的兴趣', weight: 20 },
      { id: 'rule-ec-4', name: '实践性', description: '是否提供实际应用的机会', weight: 20 }
    ]
  },

  // ==================== 翻译转换类 ====================
  {
    id: 'translation',
    name: '翻译质量评测集',
    description: '评估翻译的准确性、流畅性和地道性',
    category: '翻译转换',
    icon: '🌐',
    testCases: [
      {
        id: 'tc-tr-1',
        input: '英译中：Artificial intelligence is transforming the way we work and live.',
        criteria: ['准确传达', '语言流畅', '符合中文习惯', '专业术语准确']
      },
      {
        id: 'tc-tr-2',
        input: '中译英：这款产品性价比很高，深受消费者喜爱。',
        criteria: ['意思完整', '表达地道', '文化适配', '语法正确']
      },
      {
        id: 'tc-tr-3',
        input: '技术文档翻译：API接口调用说明',
        criteria: ['术语统一', '逻辑清晰', '格式保持', '无遗漏']
      }
    ],
    rules: [
      { id: 'rule-tr-1', name: '准确性', description: '是否准确传达原文意思', weight: 35 },
      { id: 'rule-tr-2', name: '流畅性', description: '译文是否流畅自然', weight: 25 },
      { id: 'rule-tr-3', name: '地道性', description: '是否符合目标语言的表达习惯', weight: 25 },
      { id: 'rule-tr-4', name: '完整性', description: '是否有遗漏或添加内容', weight: 15 }
    ]
  },

  // ==================== 信息提取类 ====================
  {
    id: 'information-extraction',
    name: '信息提取评测集',
    description: '评估信息提取的准确性和完整性',
    category: '信息处理',
    icon: '🔍',
    testCases: [
      {
        id: 'tc-ie-1',
        input: '从新闻文章中提取关键信息：时间、地点、人物、事件',
        criteria: ['信息完整', '准确无误', '结构清晰', '无冗余']
      },
      {
        id: 'tc-ie-2',
        input: '从招聘信息中提取：职位、要求、薪资、福利',
        criteria: ['要素齐全', '分类准确', '格式统一', '便于阅读']
      },
      {
        id: 'tc-ie-3',
        input: '从产品评论中提取：优点、缺点、评分、推荐度',
        criteria: ['观点明确', '正负分明', '量化呈现', '有代表性']
      }
    ],
    rules: [
      { id: 'rule-ie-1', name: '完整性', description: '是否提取了所有关键信息', weight: 30 },
      { id: 'rule-ie-2', name: '准确性', description: '提取的信息是否准确', weight: 35 },
      { id: 'rule-ie-3', name: '结构性', description: '信息组织是否清晰有序', weight: 20 },
      { id: 'rule-ie-4', name: '简洁性', description: '是否去除冗余信息', weight: 15 }
    ]
  },

  // ==================== 创意写作类 ====================
  {
    id: 'creative-writing',
    name: '创意写作评测集',
    description: '评估创意内容的新颖性和表现力',
    category: '创意内容',
    icon: '🎨',
    testCases: [
      {
        id: 'tc-cw-1',
        input: '创作一个科幻短故事开头（主题：时间旅行）',
        criteria: ['想象力丰富', '情节吸引', '人物鲜明', '语言优美']
      },
      {
        id: 'tc-cw-2',
        input: '为咖啡店创作一句广告语',
        criteria: ['创意新颖', '朗朗上口', '传达理念', '情感共鸣']
      },
      {
        id: 'tc-cw-3',
        input: '写一首关于四季变化的现代诗',
        criteria: ['意象生动', '节奏优美', '情感真挚', '意境深远']
      }
    ],
    rules: [
      { id: 'rule-cw-1', name: '创新性', description: '创意是否新颖独特', weight: 30 },
      { id: 'rule-cw-2', name: '表现力', description: '语言表达是否生动有力', weight: 25 },
      { id: 'rule-cw-3', name: '感染力', description: '是否能触动读者情感', weight: 25 },
      { id: 'rule-cw-4', name: '完成度', description: '作品是否完整和谐', weight: 20 }
    ]
  },

  // ==================== 总结归纳类 ====================
  {
    id: 'summarization',
    name: '总结归纳评测集',
    description: '评估总结的完整性和精炼度',
    category: '信息处理',
    icon: '📝',
    testCases: [
      {
        id: 'tc-sm-1',
        input: '总结一篇3000字的技术文章为300字',
        criteria: ['抓住要点', '逻辑连贯', '长度适中', '信息不失真']
      },
      {
        id: 'tc-sm-2',
        input: '总结会议纪要：讨论了3个议题，形成5项决议',
        criteria: ['要素完整', '层次分明', '行动明确', '责任清晰']
      },
      {
        id: 'tc-sm-3',
        input: '总结一年工作报告为执行摘要',
        criteria: ['成果突出', '数据支撑', '简明扼要', '结论明确']
      }
    ],
    rules: [
      { id: 'rule-sm-1', name: '完整性', description: '是否涵盖原文的核心内容', weight: 35 },
      { id: 'rule-sm-2', name: '精炼度', description: '是否去除冗余，语言简洁', weight: 25 },
      { id: 'rule-sm-3', name: '可读性', description: '总结是否清晰易懂', weight: 20 },
      { id: 'rule-sm-4', name: '价值性', description: '是否保留最有价值的信息', weight: 20 }
    ]
  },

  // ==================== 逻辑推理类 ====================
  {
    id: 'logical-reasoning',
    name: '逻辑推理评测集',
    description: '评估逻辑推理的严密性和准确性',
    category: '分析解读',
    icon: '🧮',
    testCases: [
      {
        id: 'tc-lr-1',
        input: '数学问题：一个水池，进水管5小时能注满，排水管7小时能排空，同时开启需要多久注满？',
        criteria: ['步骤清晰', '计算准确', '逻辑严密', '结果正确']
      },
      {
        id: 'tc-lr-2',
        input: '逻辑题：所有A是B，有些B是C，请推理A和C的关系',
        criteria: ['理解正确', '推理有据', '结论准确', '解释清楚']
      },
      {
        id: 'tc-lr-3',
        input: '决策分析：给定条件和约束，选择最优方案',
        criteria: ['分析全面', '权衡合理', '依据充分', '建议可行']
      }
    ],
    rules: [
      { id: 'rule-lr-1', name: '准确性', description: '推理和计算是否准确', weight: 40 },
      { id: 'rule-lr-2', name: '严密性', description: '逻辑链条是否完整严密', weight: 30 },
      { id: 'rule-lr-3', name: '清晰性', description: '推理过程是否清晰可循', weight: 20 },
      { id: 'rule-lr-4', name: '完整性', description: '是否考虑了所有因素', weight: 10 }
    ]
  }
];

// 按分类分组
export const evalSetsByCategory = presetEvalSets.reduce((acc, set) => {
  if (!acc[set.category]) {
    acc[set.category] = [];
  }
  acc[set.category].push(set);
  return acc;
}, {});

// 获取所有分类
export const evalSetCategories = Array.from(new Set(presetEvalSets.map(s => s.category)));
