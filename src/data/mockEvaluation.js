// 评估与优化系统 Mock 数据

// export interface EvaluationModel {
//   id: string;
//   name: string;
//   description: string;
//   category: string;
//   criteria: EvaluationCriterion[];
//   scoreRange: {min: number; max: number};
//   weightDistribution: Record<string, number>;
// }

// export interface EvaluationCriterion {
//   id: string;
//   name: string;
//   description: string;
//   weight: number;
//   metrics: string[];
// }

// export interface EvaluationResult {
//   id: string;
//   promptId: string;
//   modelId: string;
//   timestamp: string;
//   overallScore: number;
//   criteriaScores: Record<string, number>;
//   feedback: string[];
//   suggestions: string[];
//   passRate;
// }

// export interface OptimizationStep {
//   step: number;
//   action: string;
//   description: string;
//   status;
//   result;
// }

// 三组评估模型
export const evaluationModels = [
  {
    id: 'eval_model_001',
    name: '通用质量评估模型',
    description: '适用于各类提示词的综合质量评估',
    category: '通用',
    scoreRange: {min: 0, max: 100},
    weightDistribution: {
      '清晰度': 25,
      '完整性': 20,
      '有效性': 30,
      '创新性': 15,
      '可维护性': 10
    },
    criteria: [
      {
        id: 'crit_001_1',
        name: '清晰度',
        description: '提示词表达是否清晰明确，无歧义',
        weight: 25,
        metrics: ['语义明确性', '结构清晰度', '术语准确性']
      },
      {
        id: 'crit_001_2',
        name: '完整性',
        description: '是否包含完成任务所需的所有信息',
        weight: 20,
        metrics: ['上下文完整', '约束条件明确', '输出格式指定']
      },
      {
        id: 'crit_001_3',
        name: '有效性',
        description: '能否引导模型生成预期结果',
        weight: 30,
        metrics: ['目标达成率', '输出质量', '一致性']
      },
      {
        id: 'crit_001_4',
        name: '创新性',
        description: '技术应用的巧妙程度',
        weight: 15,
        metrics: ['技巧运用', '问题解决思路', '独特性']
      },
      {
        id: 'crit_001_5',
        name: '可维护性',
        description: '是否易于理解和修改',
        weight: 10,
        metrics: ['可读性', '模块化', '可扩展性']
      }
    ]
  },
  {
    id: 'eval_model_002',
    name: '业务场景评估模型',
    description: '侧重业务价值与实用性的评估',
    category: '业务',
    scoreRange: {min: 0, max: 100},
    weightDistribution: {
      '业务匹配度': 35,
      '用户体验': 25,
      '效率提升': 20,
      '成本效益': 12,
      '风险控制': 8
    },
    criteria: [
      {
        id: 'crit_002_1',
        name: '业务匹配度',
        description: '与实际业务需求的契合程度',
        weight: 35,
        metrics: ['需求覆盖', '场景适配', '业务理解']
      },
      {
        id: 'crit_002_2',
        name: '用户体验',
        description: '最终用户的使用体验',
        weight: 25,
        metrics: ['响应速度', '结果质量', '易用性']
      },
      {
        id: 'crit_002_3',
        name: '效率提升',
        description: '相比传统方式的效率改善',
        weight: 20,
        metrics: ['时间节省', '准确率提升', '迭代减少']
      },
      {
        id: 'crit_002_4',
        name: '成本效益',
        description: 'Token消耗与产出的平衡',
        weight: 12,
        metrics: ['Token效率', 'ROI', '可扩展性']
      },
      {
        id: 'crit_002_5',
        name: '风险控制',
        description: '安全性与合规性',
        weight: 8,
        metrics: ['内容安全', '隐私保护', '偏见控制']
      }
    ]
  },
  {
    id: 'eval_model_003',
    name: '技术卓越评估模型',
    description: '面向高级用户的技术深度评估',
    category: '技术',
    scoreRange: {min: 0, max: 100},
    weightDistribution: {
      '技术深度': 30,
      '工程化': 25,
      '鲁棒性': 20,
      '性能优化': 15,
      '文档规范': 10
    },
    criteria: [
      {
        id: 'crit_003_1',
        name: '技术深度',
        description: '高级技术的应用水平',
        weight: 30,
        metrics: ['CoT应用', 'Few-shot设计', 'ReAct框架', 'Self-Consistency']
      },
      {
        id: 'crit_003_2',
        name: '工程化',
        description: '模块化与可维护性',
        weight: 25,
        metrics: ['模板化', '参数化', '版本管理', '测试覆盖']
      },
      {
        id: 'crit_003_3',
        name: '鲁棒性',
        description: '异常情况处理能力',
        weight: 20,
        metrics: ['边界处理', '错误容忍', '回退机制']
      },
      {
        id: 'crit_003_4',
        name: '性能优化',
        description: 'Token与速度优化',
        weight: 15,
        metrics: ['Token压缩', '缓存策略', '并发处理']
      },
      {
        id: 'crit_003_5',
        name: '文档规范',
        description: '文档完整性与规范性',
        weight: 10,
        metrics: ['使用说明', '示例完备', '变更日志']
      }
    ]
  }
];

// 优化流程步骤可视化
export const optimizationWorkflow = [
  {
    step: 1,
    action: '初始分析',
    description: '分析原始提示词，识别改进空间',
    status: 'completed',
    result: '发现3处可优化点：缺少角色设定、输出格式不明确、缺少示例'
  },
  {
    step: 2,
    action: '基准评估',
    description: '使用评估模型对原始提示词打分',
    status: 'completed',
    result: '综合得分：62/100，主要问题在清晰度和完整性'
  },
  {
    step: 3,
    action: '生成优化变体',
    description: '基于分析结果生成3-5个优化版本',
    status: 'completed',
    result: '已生成4个变体，分别优化：角色、格式、示例、综合'
  },
  {
    step: 4,
    action: '批量测试',
    description: '在评测集上运行所有变体',
    status: 'in_progress',
    result: '变体3表现最佳，通过率提升至85%'
  },
  {
    step: 5,
    action: '对比分析',
    description: '对比各变体的优劣，选择最佳方案',
    status: 'pending'
  },
  {
    step: 6,
    action: '精细调优',
    description: '对最佳变体进行参数微调',
    status: 'pending'
  },
  {
    step: 7,
    action: '最终验证',
    description: '在更大测试集上验证效果',
    status: 'pending'
  },
  {
    step: 8,
    action: '生成报告',
    description: '输出优化报告与最佳实践',
    status: 'pending'
  }
];

// 评估历史记录（示例）
export const mockEvaluationHistory = [
  {
    id: 'eval_result_001',
    promptId: 'mp_001',
    modelId: 'eval_model_001',
    timestamp: '2024-11-15T10:30:00',
    overallScore: 78,
    criteriaScores: {
      '清晰度': 85,
      '完整性': 72,
      '有效性': 80,
      '创新性': 65,
      '可维护性': 75
    },
    feedback: [
      '✅ 角色设定清晰，专家人设建立得当',
      '✅ 输出要求明确，包含字数和风格约束',
      '⚠️ 可以增加Few-shot示例提升效果',
      '⚠️ 建议添加评判标准说明'
    ],
    suggestions: [
      '在提示词开头增加1-2个优秀卖点示例',
      '明确"情感共鸣"的具体表现形式',
      '增加失败案例的负面示例'
    ],
    passRate: 82
  },
  {
    id: 'eval_result_002',
    promptId: 'cp_001',
    modelId: 'eval_model_002',
    timestamp: '2024-11-16T14:20:00',
    overallScore: 85,
    criteriaScores: {
      '业务匹配度': 90,
      '用户体验': 82,
      '效率提升': 88,
      '成本效益': 78,
      '风险控制': 80
    },
    feedback: [
      '✅ 完全贴合科普场景需求',
      '✅ 生成内容通俗易懂，用户反馈好',
      '✅ 相比人工撰写节省70%时间',
      '⚠️ 可优化Token使用，当前略冗余'
    ],
    suggestions: [
      '压缩系统提示词中的冗余表述',
      '使用更精简的Few-shot示例',
      '增加内容审查机制确保科学准确性'
    ],
    passRate: 90
  }
];

// 优化建议模板
export const optimizationTemplates = [
  {
    id: 'opt_temp_001',
    name: '增强清晰度',
    description: '通过明确角色、目标和约束提升清晰度',
    template: `原提示词：{original_prompt}

优化后：
你是{role}，擅长{expertise}。

任务：{task_description}

要求：
1. {requirement_1}
2. {requirement_2}
3. {requirement_3}

输出格式：{format}

注意事项：{constraints}`
  },
  {
    id: 'opt_temp_002',
    name: '添加示例',
    description: 'Few-shot学习提升效果',
    template: `{task_context}

示例1：
输入：{example_1_input}
输出：{example_1_output}

示例2：
输入：{example_2_input}
输出：{example_2_output}

现在请处理：
输入：{actual_input}`
  },
  {
    id: 'opt_temp_003',
    name: '引入思维链',
    description: '复杂任务使用CoT分解',
    template: `{task_description}

请按以下步骤思考：
1. 分析：{analysis_focus}
2. 规划：{planning_focus}
3. 执行：{execution_focus}  
4. 检查：{validation_focus}

最后输出：{expected_output}`
  }
];

// 获取评估模型
export const getEvaluationModel = (id) => {
  return evaluationModels.find(model => model.id === id);
};

// 计算综合得分
export const calculateOverallScore = (
  criteriaScores, number>,
  model)=> {
  let totalScore = 0;
  let totalWeight = 0;
  
  Object.entries(criteriaScores).forEach(([criterion, score]) => {
    const weight = model.weightDistribution[criterion] || 0;
    totalScore += score * (weight / 100);
    totalWeight += weight;
  });
  
  return totalWeight > 0 ? Math.round(totalScore) : 0;
};
