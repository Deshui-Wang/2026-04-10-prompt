/**
 * 扩展的任务链学习路径
 * 基于 standardTemplates 中的各种框架模板创建对应的学习任务链
 */

// export interface TaskChain {
//   id: string;
//   title: string;
//   description: string;
//   category: string;
//   difficulty;
//   tasks: string[];
//   estimatedTime: number; // 分钟
//   icon: string;
//   templateId; // 关联的模板ID
//   objectives: string[];
//   isCustom; // 是否为用户自定义
// }

// 基于各种框架模板的任务链
export const enhancedTaskChains = [
  // 基础框架任务链
  {
    id: 'chain_rtf',
    title: 'RTF框架精通之路',
    description: '掌握角色-任务-格式的经典框架',
    category: '基础框架',
    difficulty: 'beginner',
    tasks: ['task_001', 'task_002', 'task_101'],
    estimatedTime: 45,
    icon: '📐',
    templateId: 'role-task-format',
    objectives: [
      '理解RTF框架的核心要素',
      '掌握角色定义的技巧',
      '学会设计清晰的任务描述',
      '灵活运用格式要求'
    ]
  },
  
  // CoT 思维链任务链
  {
    id: 'chain_cot',
    title: 'CoT思维链训练营',
    description: '学习链式思考提示词，提升AI推理能力',
    category: '高级技巧',
    difficulty: 'advanced',
    tasks: ['task_201', 'task_301', 'task_001'],
    estimatedTime: 90,
    icon: '🧠',
    templateId: 'chain-of-thought',
    objectives: [
      '理解思维链的工作原理',
      '设计分步推理流程',
      '优化中间步骤质量',
      '提升复杂问题解决能力'
    ]
  },
  
  // Few-shot 学习任务链
  {
    id: 'chain_fewshot',
    title: 'Few-shot示例学习',
    description: '通过优质示例提升AI输出质量',
    category: '中级技巧',
    difficulty: 'intermediate',
    tasks: ['task_301', 'task_201', 'task_001'],
    estimatedTime: 60,
    icon: '📝',
    templateId: 'few-shot-learning',
    objectives: [
      '理解示例学习的价值',
      '选择高质量示例',
      '设计示例的多样性',
      '平衡示例数量与效果'
    ]
  },
  
  // STAR框架任务链
  {
    id: 'chain_star',
    title: 'STAR框架叙事训练',
    description: '用情境-任务-行动-结果讲好故事',
    category: '场景框架',
    difficulty: 'intermediate',
    tasks: ['task_001', 'task_101', 'task_002'],
    estimatedTime: 50,
    icon: '⭐',
    templateId: 'star-framework',
    objectives: [
      '掌握STAR框架结构',
      '提炼关键情境信息',
      '突出行动和结果',
      '应用于面试等场景'
    ]
  },
  
  // SCQA框架任务链
  {
    id: 'chain_scqa',
    title: 'SCQA结构化表达',
    description: '用麦肯锡金字塔原理组织内容',
    category: '商务框架',
    difficulty: 'advanced',
    tasks: ['task_001', 'task_002', 'task_101'],
    estimatedTime: 75,
    icon: '🏢',
    templateId: 'scqa-framework',
    objectives: [
      '理解SCQA逻辑结构',
      '快速定位核心问题',
      '构建有力的解决方案',
      '提升商务沟通效率'
    ]
  },
  
  // 5W1H框架任务链
  {
    id: 'chain_5w1h',
    title: '5W1H全面分析法',
    description: '用六何分析法全面思考问题',
    category: '分析框架',
    difficulty: 'beginner',
    tasks: ['task_001', 'task_002', 'task_101'],
    estimatedTime: 40,
    icon: '❓',
    templateId: '5w1h-framework',
    objectives: [
      '掌握5W1H分析框架',
      '全面梳理问题要素',
      '避免信息遗漏',
      '提升需求理解能力'
    ]
  },
  
  // AIDA营销框架任务链
  {
    id: 'chain_aida',
    title: 'AIDA营销文案创作',
    description: '掌握注意-兴趣-欲望-行动的营销公式',
    category: '营销框架',
    difficulty: 'intermediate',
    tasks: ['task_001', 'task_101', 'task_201'],
    estimatedTime: 55,
    icon: '📢',
    templateId: 'aida-framework',
    objectives: [
      '理解AIDA营销模型',
      '设计吸引注意的开头',
      '激发用户欲望',
      '引导明确行动'
    ]
  },
  
  // TASTE框架任务链
  {
    id: 'chain_taste',
    title: 'TASTE内容创作',
    description: '主题-受众-结构-语气-示例的内容创作框架',
    category: '内容框架',
    difficulty: 'intermediate',
    tasks: ['task_001', 'task_002', 'task_101'],
    estimatedTime: 65,
    icon: '✍️',
    templateId: 'taste-framework',
    objectives: [
      '明确内容主题定位',
      '深入理解目标受众',
      '设计清晰内容结构',
      '掌握语气和示例运用'
    ]
  },
  
  // ALIGN框架任务链
  {
    id: 'chain_align',
    title: 'ALIGN对齐策略',
    description: '对齐目标-限制-影响-需求-指标的提示词设计',
    category: '战略框架',
    difficulty: 'advanced',
    tasks: ['task_001', 'task_101', 'task_201'],
    estimatedTime: 70,
    icon: '🎯',
    templateId: 'align-framework',
    objectives: [
      '理解对齐框架的价值',
      '设定清晰的目标和限制',
      '评估多维度影响',
      '建立量化指标'
    ]
  },
  
  // 图像生成提示词任务链
  {
    id: 'chain_image_gen',
    title: '文生图提示词精通',
    description: '掌握Midjourney、DALL-E等图像生成工具的提示词技巧',
    category: '多模态',
    difficulty: 'intermediate',
    tasks: ['task_001', 'task_002', 'task_101'],
    estimatedTime: 60,
    icon: '🎨',
    templateId: 'image-generation',
    objectives: [
      '理解图像生成提示词要素',
      '掌握视觉元素描述技巧',
      '运用艺术风格和参数',
      '优化生成效果'
    ]
  },
  
  // 视频生成提示词任务链
  {
    id: 'chain_video_gen',
    title: '文生视频创作入门',
    description: '学习Sora、Runway等视频生成工具的提示词编写',
    category: '多模态',
    difficulty: 'advanced',
    tasks: ['task_001', 'task_101', 'task_201'],
    estimatedTime: 80,
    icon: '🎬',
    templateId: 'video-generation',
    objectives: [
      '理解视频生成的独特性',
      '描述镜头和运动',
      '设计场景转换',
      '控制时间和节奏'
    ]
  },
  
  // 角色扮演任务链
  {
    id: 'chain_roleplay',
    title: '角色扮演大师',
    description: '让AI扮演各种专业角色，提升输出质量',
    category: '高级技巧',
    difficulty: 'intermediate',
    tasks: ['task_001', 'task_101', 'task_102'],
    estimatedTime: 55,
    icon: '🎭',
    objectives: [
      '设计详细的角色人设',
      '保持角色一致性',
      '融入专业知识',
      '处理角色边界'
    ]
  },
  
  // 情感智能任务链
  {
    id: 'chain_emotional',
    title: '情感智能对话',
    description: '创建富有同理心和情感理解的AI对话',
    category: '对话系统',
    difficulty: 'advanced',
    tasks: ['task_101', 'task_102', 'task_001'],
    estimatedTime: 70,
    icon: '❤️',
    objectives: [
      '识别用户情感状态',
      '设计共情式回应',
      '平衡专业性与温度',
      '处理负面情绪'
    ]
  },
  
  // 数据分析任务链
  {
    id: 'chain_data_analysis',
    title: '数据分析与洞察',
    description: '用AI辅助数据分析和商业洞察生成',
    category: '专业应用',
    difficulty: 'advanced',
    tasks: ['task_301', 'task_201', 'task_001'],
    estimatedTime: 85,
    icon: '📊',
    objectives: [
      '描述数据结构和背景',
      '提出分析维度',
      '生成有价值的洞察',
      '可视化建议'
    ]
  },
  
  // 代码生成优化任务链
  {
    id: 'chain_coding',
    title: '代码生成与优化',
    description: '提升AI代码生成的质量和可维护性',
    category: '技术应用',
    difficulty: 'advanced',
    tasks: ['task_301', 'task_001', 'task_101'],
    estimatedTime: 90,
    icon: '💻',
    objectives: [
      '明确代码需求和约束',
      '指定编程风格和规范',
      '添加测试要求',
      '优化代码质量'
    ]
  }
];

// 用户自定义任务链存储
// export interface CustomTaskChain extends TaskChain {
//   isCustom: true;
//   createdAt: string;
//   updatedAt: string;
//   author: string;
// }

// 从localStorage加载自定义任务链
export const loadCustomTaskChains = ()=> {
  try {
    const saved = localStorage.getItem('custom_task_chains');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

// 保存自定义任务链到localStorage
export const saveCustomTaskChain = (chain)=> {
  const chains = loadCustomTaskChains();
  const index = chains.findIndex(c => c.id === chain.id);
  if (index >= 0) {
    chains[index] = { ...chain, updatedAt: new Date().toISOString() };
  } else {
    chains.push(chain);
  }
  localStorage.setItem('custom_task_chains', JSON.stringify(chains));
};

// 删除自定义任务链
export const deleteCustomTaskChain = (id)=> {
  const chains = loadCustomTaskChains();
  const filtered = chains.filter(c => c.id !== id);
  localStorage.setItem('custom_task_chains', JSON.stringify(filtered));
};

// 获取所有任务链（包含自定义）
export const getAllTaskChains = ()=> {
  return [...enhancedTaskChains, ...loadCustomTaskChains()];
};
