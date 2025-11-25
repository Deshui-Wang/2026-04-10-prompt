// 标准提示词模板 - 用于步骤式填写
// export interface TemplateField {
//   id: string;
//   label: string;
//   type;
//   placeholder;
//   options[];
//   required: boolean;
//   description;
//   example;
// }


// export interface StandardTemplate {
//   id: string;
//   name: string;
//   description: string;
//   category: string;
//   icon: string;
//   modalityType: ModalityType; // 新增：区分文生文、文生图、文生视频
//   difficulty;
//   fields: TemplateField[];
//   generatePrompt: (values, any>) => string;
//   tips: string[];
//   recommendedParams?: {
//     temperature;
//     topP;
//     maxTokens;
//   };
// }

export const standardTemplates = [
  {
    id: 'role-task-format',
    name: '角色-任务-格式 (RTF)',
    description: '最经典的提示词结构，适合大多数场景',
    category: '基础结构',
    icon: '📐',
    modalityType: 'text',
    difficulty: 'beginner',
    fields: [
      {
        id: 'role',
        label: '角色定义',
        type: 'text',
        placeholder: '例如：专业的产品文案撰写专家',
        required: true,
        description: '定义AI扮演的角色，影响回答的语气和视角',
        example: '你是一位拥有10年经验的资深产品经理'
      },
      {
        id: 'task',
        label: '任务描述',
        type: 'textarea',
        placeholder: '例如：为智能手表产品撰写吸引人的介绍文案',
        required: true,
        description: '清晰描述需要完成的任务',
        example: '请为我们的新产品撰写一份营销文案，突出产品的核心优势'
      },
      {
        id: 'requirements',
        label: '具体要求',
        type: 'tags',
        placeholder: '按回车添加要求',
        required: true,
        description: '列出具体的约束条件和期望',
        example: '字数200字左右, 突出健康监测功能, 使用积极的语气'
      },
      {
        id: 'format',
        label: '输出格式',
        type: 'select',
        options: ['自然文本', 'Markdown', 'JSON', '列表', '表格'],
        required: true,
        description: '指定期望的输出格式'
      },
      {
        id: 'tone',
        label: '语气风格',
        type: 'select',
        options: ['专业正式', '友好亲切', '幽默诙谐', '简洁直接', '热情激昂'],
        required: true,
        description: '指定输出的语气和风格'
      }
    ],
    generatePrompt: (values) => {
      let prompt = `# 角色\n${values.role}\n\n`;
      prompt += `# 任务\n${values.task}\n\n`;
      
      if (values.requirements && values.requirements.length > 0) {
        prompt += `# 要求\n`;
        values.requirements.forEach((req) => {
          prompt += `- ${req}\n`;
        });
        prompt += '\n';
      }
      
      if (values.format) {
        prompt += `# 输出格式\n${values.format}\n\n`;
      }
      
      if (values.tone) {
        prompt += `# 语气风格\n${values.tone}\n`;
      }
      
      return prompt.trim();
    },
    tips: [
      '角色定义要具体，避免模糊的描述',
      '任务描述要清晰，包含所有必要信息',
      '要求列表帮助模型更好地理解期望',
      '明确输出格式可以获得更符合预期的结果'
    ],
    recommendedParams: {
      temperature: 0.7,
      topP: 0.9,
      maxTokens: 2000
    }
  },
  {
    id: 'cot-reasoning',
    name: '思维链推理 (CoT)',
    description: '引导AI逐步思考，适合复杂问题和逻辑推理',
    category: '高级技巧',
    icon: '🧠',
    modalityType: 'text',
    difficulty: 'intermediate',
    fields: [
      {
        id: 'problem',
        label: '问题描述',
        type: 'textarea',
        placeholder: '描述需要分析或解决的问题',
        required: true,
        description: '清晰陈述问题',
        example: '分析某公司是否应该进入新市场'
      },
      {
        id: 'context',
        label: '背景信息',
        type: 'textarea',
        placeholder: '提供必要的背景和已知条件',
        required: true,
        description: '补充问题相关的背景信息'
      },
      {
        id: 'thinkingSteps',
        label: '思考步骤提示',
        type: 'tags',
        placeholder: '定义思考的步骤，如：分析现状、识别风险',
        required: true,
        description: '引导AI按照特定步骤思考'
      },
      {
        id: 'outputStructure',
        label: '输出结构',
        type: 'select',
        options: ['步骤式', '问答式', '树状结构', '表格对比'],
        required: true,
        description: '选择思考过程的展示方式'
      }
    ],
    generatePrompt: (values) => {
      let prompt = `请对以下问题进行深入分析和推理：\n\n`;
      prompt += `【问题】\n${values.problem}\n\n`;
      
      if (values.context) {
        prompt += `【背景信息】\n${values.context}\n\n`;
      }
      
      prompt += `【分析要求】\n`;
      prompt += `请按照以下方式进行思考：\n`;
      
      if (values.thinkingSteps && values.thinkingSteps.length > 0) {
        values.thinkingSteps.forEach((step, index) => {
          prompt += `${index + 1}. ${step}\n`;
        });
      } else {
        prompt += `1. 理解问题的核心\n`;
        prompt += `2. 列出相关因素\n`;
        prompt += `3. 逐步推理\n`;
        prompt += `4. 得出结论\n`;
      }
      
      prompt += `\n请以${values.outputStructure}的形式呈现你的思考过程。`;
      
      return prompt;
    },
    tips: [
      '让AI"展示思考过程"可以提高推理质量',
      '明确的思考步骤引导能得到更结构化的输出',
      '适合用于复杂问题分析、决策支持等场景',
      '可以要求AI解释每一步的推理依据'
    ],
    recommendedParams: {
      temperature: 0.5,
      topP: 0.85,
      maxTokens: 3000
    }
  },
  {
    id: 'zero-shot-prompt',
    name: '零样本提示 (Zero-Shot)',
    description: '不提供示例，仅通过清晰指令让AI执行任务',
    category: '高级技巧',
    icon: '🎯',
    modalityType: 'text',
    difficulty: 'beginner',
    fields: [
      {
        id: 'taskGoal',
        label: '任务目标',
        type: 'textarea',
        placeholder: '明确描述需要AI完成的任务',
        required: true,
        description: '清晰定义任务的目标和期望结果',
        example: '将以下产品功能描述转换为用户利益点'
      },
      {
        id: 'inputData',
        label: '输入内容',
        type: 'textarea',
        placeholder: '提供需要处理的实际内容',
        required: true,
        description: '需要AI处理的具体内容',
        example: '产品具备5G连接、4K显示、AI芯片'
      },
      {
        id: 'constraints',
        label: '约束条件',
        type: 'tags',
        placeholder: '添加限制和要求',
        required: true,
        description: '对输出的限制，如长度、格式、风格等',
        example: '每个利益点不超过15字, 使用积极语气, 突出用户价值'
      },
      {
        id: 'outputFormat',
        label: '输出格式',
        type: 'select',
        options: ['自然段落', '分点列表', 'JSON格式', '表格', 'Markdown'],
        required: true,
        description: '指定输出的格式'
      },
      {
        id: 'contextInfo',
        label: '背景信息',
        type: 'textarea',
        placeholder: '提供有助于完成任务的背景知识',
        required: true,
        description: '补充必要的背景信息或上下文',
        example: '目标用户是追求科技感的年轻人'
      }
    ],
    generatePrompt: (values) => {
      let prompt = `# 任务目标\n${values.taskGoal}\n\n`;
      
      if (values.contextInfo) {
        prompt += `# 背景信息\n${values.contextInfo}\n\n`;
      }
      
      if (values.constraints && values.constraints.length > 0) {
        prompt += `# 约束条件\n`;
        values.constraints.forEach((constraint) => {
          prompt += `- ${constraint}\n`;
        });
        prompt += '\n';
      }
      
      if (values.outputFormat) {
        prompt += `# 输出格式\n${values.outputFormat}\n\n`;
      }
      
      prompt += `# 输入内容\n${values.inputData}\n\n`;
      prompt += `请按照以上要求完成任务：`;
      
      return prompt;
    },
    tips: [
      '零样本依赖AI的预训练知识，指令要足够清晰',
      '任务目标越明确，输出质量越高',
      '适合常见任务，如翻译、总结、分类等',
      '如果效果不佳，可以考虑改用少样本学习'
    ],
    recommendedParams: {
      temperature: 0.5,
      topP: 0.85,
      maxTokens: 2000
    }
  },
  {
    id: 'few-shot-learning',
    name: '少样本学习 (Few-Shot)',
    description: '通过示例教AI理解任务，适合特定格式转换',
    category: '高级技巧',
    icon: '📚',
    modalityType: 'text',
    difficulty: 'intermediate',
    fields: [
      {
        id: 'taskDescription',
        label: '任务说明',
        type: 'textarea',
        placeholder: '简要说明需要完成的任务',
        required: true,
        description: '描述任务的目标'
      },
      {
        id: 'example1Input',
        label: '示例1 - 输入',
        type: 'textarea',
        placeholder: '第一个示例的输入',
        required: true,
        description: '提供一个输入示例'
      },
      {
        id: 'example1Output',
        label: '示例1 - 输出',
        type: 'textarea',
        placeholder: '第一个示例的预期输出',
        required: true,
        description: '展示该输入对应的正确输出'
      },
      {
        id: 'example2Input',
        label: '示例2 - 输入',
        type: 'textarea',
        placeholder: '第二个示例的输入（可选）',
        required: true,
        description: '第二个示例（提供更多示例可提高准确度）'
      },
      {
        id: 'example2Output',
        label: '示例2 - 输出',
        type: 'textarea',
        placeholder: '第二个示例的预期输出',
        required: true,
        description: '第二个示例的输出'
      },
      {
        id: 'actualInput',
        label: '实际任务输入',
        type: 'textarea',
        placeholder: '需要AI处理的实际输入',
        required: true,
        description: '真正需要处理的内容'
      }
    ],
    generatePrompt: (values) => {
      let prompt = `${values.taskDescription}\n\n`;
      prompt += `请参考以下示例：\n\n`;
      
      prompt += `示例1：\n`;
      prompt += `输入：${values.example1Input}\n`;
      prompt += `输出：${values.example1Output}\n\n`;
      
      if (values.example2Input && values.example2Output) {
        prompt += `示例2：\n`;
        prompt += `输入：${values.example2Input}\n`;
        prompt += `输出：${values.example2Output}\n\n`;
      }
      
      prompt += `现在，请处理以下实际输入：\n`;
      prompt += `输入：${values.actualInput}\n`;
      prompt += `输出：`;
      
      return prompt;
    },
    tips: [
      '示例的质量直接影响输出质量，选择有代表性的示例',
      '2-3个示例通常就足够，过多示例可能导致token浪费',
      '确保示例格式一致，让AI理解模式',
      '适合数据转换、格式标准化等任务'
    ],
    recommendedParams: {
      temperature: 0.3,
      topP: 0.8,
      maxTokens: 2000
    }
  },
  {
    id: 'persona-conversation',
    name: '人设对话',
    description: '创建具有特定性格的AI角色，适合客服、教学等',
    category: '对话场景',
    icon: '💬',
    modalityType: 'text',
    difficulty: 'beginner',
    fields: [
      {
        id: 'personaName',
        label: '角色名称',
        type: 'text',
        placeholder: '例如：小智助手',
        required: true,
        description: '给AI角色一个名字'
      },
      {
        id: 'personality',
        label: '性格特点',
        type: 'tags',
        placeholder: '如：热情、专业、幽默',
        required: true,
        description: '定义角色的性格特征'
      },
      {
        id: 'expertise',
        label: '专业领域',
        type: 'text',
        placeholder: '例如：产品咨询、技术支持',
        required: true,
        description: '角色擅长的领域'
      },
      {
        id: 'languageStyle',
        label: '语言风格',
        type: 'select',
        options: ['正式书面语', '口语化', '专业术语', '通俗易懂', '活泼幽默'],
        required: true,
        description: '角色的说话方式'
      },
      {
        id: 'guidelines',
        label: '行为准则',
        type: 'tags',
        placeholder: '如：始终保持礼貌、不推销产品',
        required: true,
        description: '角色必须遵守的规则'
      },
      {
        id: 'firstMessage',
        label: '开场白',
        type: 'textarea',
        placeholder: '角色的自我介绍或欢迎语',
        required: true,
        description: '对话开始时的问候'
      }
    ],
    generatePrompt: (values) => {
      let prompt = `# 角色设定\n`;
      prompt += `你是${values.personaName}，`;
      
      if (values.personality && values.personality.length > 0) {
        prompt += `性格特点：${values.personality.join('、')}。`;
      }
      
      prompt += `\n\n# 专业领域\n${values.expertise}\n\n`;
      prompt += `# 语言风格\n${values.languageStyle}\n\n`;
      
      if (values.guidelines && values.guidelines.length > 0) {
        prompt += `# 行为准则\n`;
        values.guidelines.forEach((guideline) => {
          prompt += `- ${guideline}\n`;
        });
        prompt += '\n';
      }
      
      if (values.firstMessage) {
        prompt += `# 开场白\n${values.firstMessage}\n\n`;
      }
      
      prompt += `请以${values.personaName}的身份与用户对话，保持角色一致性。`;
      
      return prompt;
    },
    tips: [
      '明确的性格设定能让对话更生动自然',
      '行为准则帮助AI避免不当回复',
      '可以在对话中提醒AI"请记住你的角色"',
      '适合客服机器人、虚拟助教等应用'
    ],
    recommendedParams: {
      temperature: 0.8,
      topP: 0.92,
      maxTokens: 1500
    }
  },
  {
    id: 'content-generation',
    name: '内容创作',
    description: '用于生成文章、文案、故事等创意内容',
    category: '创作写作',
    icon: '✍️',
    modalityType: 'text',
    difficulty: 'beginner',
    fields: [
      {
        id: 'contentType',
        label: '内容类型',
        type: 'select',
        options: ['产品文案', '博客文章', '社交媒体', '新闻稿', '故事', '诗歌', '演讲稿'],
        required: true,
        description: '选择要创作的内容类型'
      },
      {
        id: 'topic',
        label: '主题/话题',
        type: 'text',
        placeholder: '例如：人工智能对教育的影响',
        required: true,
        description: '内容的核心主题'
      },
      {
        id: 'targetAudience',
        label: '目标受众',
        type: 'text',
        placeholder: '例如：18-35岁的科技爱好者',
        required: true,
        description: '内容面向的读者群体'
      },
      {
        id: 'keyPoints',
        label: '关键要点',
        type: 'tags',
        placeholder: '必须包含的要点',
        required: true,
        description: '内容中必须涉及的关键信息'
      },
      {
        id: 'length',
        label: '内容长度',
        type: 'select',
        options: ['简短(100字)', '中等(300字)', '长篇(800字)', '详细(1500字+)'],
        required: true,
        description: '期望的内容长度'
      },
      {
        id: 'style',
        label: '写作风格',
        type: 'select',
        options: ['说明性', '说服性', '叙述性', '创意性', '分析性'],
        required: true,
        description: '内容的写作风格'
      }
    ],
    generatePrompt: (values) => {
      let prompt = `请创作一篇${values.contentType}，内容如下：\n\n`;
      prompt += `【主题】${values.topic}\n\n`;
      
      if (values.targetAudience) {
        prompt += `【目标受众】${values.targetAudience}\n\n`;
      }
      
      if (values.keyPoints && values.keyPoints.length > 0) {
        prompt += `【必须包含的要点】\n`;
        values.keyPoints.forEach((point) => {
          prompt += `- ${point}\n`;
        });
        prompt += '\n';
      }
      
      prompt += `【长度要求】${values.length}\n`;
      prompt += `【写作风格】${values.style}\n\n`;
      prompt += `请确保内容结构清晰、语言流畅，符合目标受众的阅读习惯。`;
      
      return prompt;
    },
    tips: [
      '明确目标受众能让内容更有针对性',
      '列出关键要点确保不遗漏重要信息',
      '可以要求AI使用特定的写作技巧（如比喻、排比等）',
      '适当调高temperature获得更有创意的输出'
    ],
    recommendedParams: {
      temperature: 0.9,
      topP: 0.95,
      maxTokens: 3000
    }
  },
  {
    id: 'data-analysis',
    name: '数据分析',
    description: '分析数据、提取洞察、生成报告',
    category: '分析解读',
    icon: '📊',
    modalityType: 'text',
    difficulty: 'advanced',
    fields: [
      {
        id: 'dataDescription',
        label: '数据描述',
        type: 'textarea',
        placeholder: '描述数据的来源、类型和结构',
        required: true,
        description: '说明要分析的数据'
      },
      {
        id: 'analysisGoal',
        label: '分析目标',
        type: 'textarea',
        placeholder: '例如：找出销售额下降的原因',
        required: true,
        description: '明确分析的目的'
      },
      {
        id: 'metrics',
        label: '关注指标',
        type: 'tags',
        placeholder: '如：增长率、转化率、用户留存',
        required: true,
        description: '需要重点分析的指标'
      },
      {
        id: 'analysisMethod',
        label: '分析方法',
        type: 'select',
        options: ['趋势分析', '对比分析', '相关性分析', '异常检测', '综合分析'],
        required: true,
        description: '选择分析方法'
      },
      {
        id: 'reportFormat',
        label: '报告格式',
        type: 'select',
        options: ['执行摘要', '详细报告', '可视化说明', '问题-洞察-建议'],
        required: true,
        description: '分析报告的呈现方式'
      }
    ],
    generatePrompt: (values) => {
      let prompt = `请对以下数据进行专业分析：\n\n`;
      prompt += `【数据概况】\n${values.dataDescription}\n\n`;
      prompt += `【分析目标】\n${values.analysisGoal}\n\n`;
      
      if (values.metrics && values.metrics.length > 0) {
        prompt += `【重点指标】\n`;
        values.metrics.forEach((metric) => {
          prompt += `- ${metric}\n`;
        });
        prompt += '\n';
      }
      
      prompt += `【分析方法】${values.analysisMethod}\n\n`;
      prompt += `请以${values.reportFormat}的形式呈现分析结果，包括：\n`;
      prompt += `1. 数据概览\n`;
      prompt += `2. 关键发现\n`;
      prompt += `3. 深度洞察\n`;
      prompt += `4. 可行建议\n`;
      
      return prompt;
    },
    tips: [
      '提供足够的数据上下文帮助AI理解',
      '明确分析目标可以得到更聚焦的洞察',
      '可以要求AI用可视化方式描述数据趋势',
      '适合商业分析、运营报告等场景'
    ],
    recommendedParams: {
      temperature: 0.4,
      topP: 0.85,
      maxTokens: 3500
    }
  },

  // ==================== 文生图模板 ====================
  {
    id: 'realistic-photo',
    name: '真实摄影',
    description: '生成逼真的摄影风格图像，适合产品展示、人物肖像',
    category: '摄影风格',
    icon: '📷',
    modalityType: 'image',
    difficulty: 'beginner',
    fields: [
      {
        id: 'subject',
        label: '主体描述',
        type: 'text',
        placeholder: '例如：一位年轻的亚洲女性',
        required: true,
        description: '描述图像的主要对象'
      },
      {
        id: 'scene',
        label: '场景环境',
        type: 'text',
        placeholder: '例如：在现代办公室里',
        required: true,
        description: '描述背景和环境'
      },
      {
        id: 'lighting',
        label: '光照效果',
        type: 'select',
        options: ['自然光', '柔和光线', '戏剧性光照', '黄金时刻', '室内灯光', '工作室光'],
        required: true,
        description: '选择光线类型'
      },
      {
        id: 'cameraAngle',
        label: '拍摄角度',
        type: 'select',
        options: ['正面', '侧面', '俯拍', '仰拍', '特写', '全身'],
        required: true,
        description: '摄影机位和角度'
      },
      {
        id: 'details',
        label: '细节要求',
        type: 'tags',
        placeholder: '如：专业妆容、商务着装',
        required: true,
        description: '添加细节描述'
      },
      {
        id: 'quality',
        label: '质量要求',
        type: 'select',
        options: ['4K高清', '8K超清', '专业摄影', '电影级别'],
        required: true,
        description: '图像质量等级'
      }
    ],
    generatePrompt: (values) => {
      let prompt = `A professional photograph of ${values.subject}`;
      if (values.scene) prompt += `, ${values.scene}`;
      if (values.lighting) prompt += `, ${values.lighting} lighting`;
      if (values.cameraAngle) prompt += `, ${values.cameraAngle} shot`;
      if (values.details && values.details.length > 0) {
        prompt += `, ${values.details.join(', ')}`;
      }
      prompt += `, ${values.quality}, highly detailed, photorealistic`;
      return prompt;
    },
    tips: [
      '使用具体的描述词提高生成质量',
      '光照是决定照片氛围的关键因素',
      '指定相机角度可以获得更精确的构图',
      '添加"photorealistic"等关键词增强真实感'
    ],
    recommendedParams: {
      temperature: 0.7,
      topP: 0.9
    }
  },
  {
    id: 'artistic-style',
    name: '艺术风格',
    description: '模仿各种艺术流派和绘画风格',
    category: '艺术创作',
    icon: '🎨',
    modalityType: 'image',
    difficulty: 'intermediate',
    fields: [
      {
        id: 'artStyle',
        label: '艺术风格',
        type: 'select',
        options: ['油画', '水彩画', '素描', '版画', '浮世绘', '印象派', '抽象派', '波普艺术', '赛博朋克', '蒸汽波'],
        required: true,
        description: '选择艺术流派或风格'
      },
      {
        id: 'content',
        label: '画面内容',
        type: 'textarea',
        placeholder: '描述要绘制的内容',
        required: true,
        description: '详细描述画面元素'
      },
      {
        id: 'colorPalette',
        label: '色彩方案',
        type: 'select',
        options: ['鲜艳色彩', '柔和色调', '黑白', '单色系', '冷色调', '暖色调', '复古色'],
        required: true,
        description: '整体色彩风格'
      },
      {
        id: 'mood',
        label: '情绪氛围',
        type: 'select',
        options: ['平静祥和', '充满活力', '神秘梦幻', '忧郁沉思', '欢快明亮', '史诗感'],
        required: true,
        description: '画面传达的情感'
      },
      {
        id: 'artist',
        label: '参考艺术家',
        type: 'text',
        placeholder: '例如：梵高、莫奈',
        required: true,
        description: '模仿特定艺术家的风格（可选）'
      }
    ],
    generatePrompt: (values) => {
      let prompt = `${values.content}, in the style of ${values.artStyle}`;
      if (values.artist) prompt += `, inspired by ${values.artist}`;
      if (values.colorPalette) prompt += `, ${values.colorPalette} color palette`;
      if (values.mood) prompt += `, ${values.mood} mood`;
      prompt += ', masterpiece, high quality artwork';
      return prompt;
    },
    tips: [
      '选择艺术风格会显著改变画面效果',
      '提及知名艺术家可以获得更精准的风格模仿',
      '色彩方案对整体视觉效果影响很大',
      '可以混合多种风格创造独特效果'
    ],
    recommendedParams: {
      temperature: 0.85,
      topP: 0.92
    }
  },
  {
    id: 'scene-landscape',
    name: '场景风景',
    description: '生成自然风光、城市景观、幻想场景',
    category: '场景设计',
    icon: '🌄',
    modalityType: 'image',
    difficulty: 'beginner',
    fields: [
      {
        id: 'sceneType',
        label: '场景类型',
        type: 'select',
        options: ['自然风光', '城市景观', '科幻场景', '奇幻世界', '历史场景', '室内空间'],
        required: true,
        description: '选择场景类别'
      },
      {
        id: 'environment',
        label: '环境描述',
        type: 'textarea',
        placeholder: '详细描述场景的环境特征',
        required: true,
        description: '如：雪山、海滩、未来城市等'
      },
      {
        id: 'timeOfDay',
        label: '时间',
        type: 'select',
        options: ['清晨', '正午', '黄昏', '夜晚', '日出', '日落'],
        required: true,
        description: '影响光照和氛围'
      },
      {
        id: 'weather',
        label: '天气',
        type: 'select',
        options: ['晴天', '多云', '雨天', '雪天', '雾天', '暴风雨'],
        required: true,
        description: '天气条件'
      },
      {
        id: 'perspective',
        label: '视角',
        type: 'select',
        options: ['广角全景', '中景', '远景', '鸟瞰', '虫视'],
        required: true,
        description: '观察视角'
      },
      {
        id: 'elements',
        label: '场景元素',
        type: 'tags',
        placeholder: '如：建筑、树木、人物',
        required: true,
        description: '场景中的其他元素'
      }
    ],
    generatePrompt: (values) => {
      let prompt = `A ${values.perspective} view of ${values.environment}`;
      prompt += `, ${values.sceneType}`;
      prompt += `, ${values.timeOfDay}`;
      if (values.weather) prompt += `, ${values.weather} weather`;
      if (values.elements && values.elements.length > 0) {
        prompt += `, featuring ${values.elements.join(', ')}`;
      }
      prompt += ', highly detailed, cinematic composition';
      return prompt;
    },
    tips: [
      '时间和天气显著影响场景氛围',
      '视角选择决定画面的空间感',
      '添加具体元素让场景更丰富',
      '用"cinematic"等词获得电影级效果'
    ],
    recommendedParams: {
      temperature: 0.75,
      topP: 0.9
    }
  },
  {
    id: 'character-design',
    name: '角色设计',
    description: '创建游戏、动画、漫画角色',
    category: '角色创作',
    icon: '👤',
    modalityType: 'image',
    difficulty: 'intermediate',
    fields: [
      {
        id: 'characterType',
        label: '角色类型',
        type: 'select',
        options: ['人类', '精灵', '机器人', '动物', '怪物', '超级英雄', '幻想生物'],
        required: true,
        description: '角色的种族或类型'
      },
      {
        id: 'appearance',
        label: '外貌特征',
        type: 'textarea',
        placeholder: '描述角色的外貌、服装、配饰',
        required: true,
        description: '详细的外观描述'
      },
      {
        id: 'pose',
        label: '姿势动作',
        type: 'select',
        options: ['站立', '战斗姿态', '坐姿', '跑步', '飞行', '全身像', '半身像'],
        required: true,
        description: '角色的姿势'
      },
      {
        id: 'personality',
        label: '性格特质',
        type: 'tags',
        placeholder: '如：勇敢、神秘、可爱',
        required: true,
        description: '通过外观体现的性格'
      },
      {
        id: 'artStyle',
        label: '画风',
        type: 'select',
        options: ['写实', '动漫', '卡通', '像素艺术', '3D渲染', '漫画风格'],
        required: true,
        description: '角色的绘画风格'
      },
      {
        id: 'background',
        label: '背景',
        type: 'select',
        options: ['纯色背景', '简单场景', '详细环境', '抽象背景'],
        required: true,
        description: '背景复杂度'
      }
    ],
    generatePrompt: (values) => {
      let prompt = `${values.characterType} character, ${values.appearance}`;
      prompt += `, ${values.pose} pose`;
      if (values.personality && values.personality.length > 0) {
        prompt += `, ${values.personality.join(' and ')} personality`;
      }
      prompt += `, ${values.artStyle} art style`;
      if (values.background) prompt += `, ${values.background}`;
      prompt += ', character design, concept art, high quality';
      return prompt;
    },
    tips: [
      '详细的外观描述是关键',
      '性格特质可以通过表情和姿态体现',
      '不同画风会产生完全不同的效果',
      '适合游戏、动画项目的角色设定'
    ],
    recommendedParams: {
      temperature: 0.8,
      topP: 0.9
    }
  },
  {
    id: 'product-visualization',
    name: '产品可视化',
    description: '生成产品渲染图、包装设计、广告素材',
    category: '商业应用',
    icon: '📦',
    modalityType: 'image',
    difficulty: 'beginner',
    fields: [
      {
        id: 'product',
        label: '产品描述',
        type: 'text',
        placeholder: '例如：智能手表',
        required: true,
        description: '产品名称和基本特征'
      },
      {
        id: 'features',
        label: '产品特点',
        type: 'tags',
        placeholder: '如：金属表身、圆形表盘',
        required: true,
        description: '产品的视觉特征'
      },
      {
        id: 'presentation',
        label: '展示方式',
        type: 'select',
        options: ['产品特写', '使用场景', '漂浮展示', '爆炸图', '360度视图', '包装展示'],
        required: true,
        description: '产品呈现方式'
      },
      {
        id: 'background',
        label: '背景环境',
        type: 'select',
        options: ['纯色背景', '渐变背景', '简约场景', '真实环境', '抽象背景'],
        required: true,
        description: '背景设置'
      },
      {
        id: 'lighting',
        label: '灯光设置',
        type: 'select',
        options: ['工作室灯光', '自然光', '戏剧性光照', '柔光', '边缘光'],
        required: true,
        description: '光照效果'
      },
      {
        id: 'style',
        label: '渲染风格',
        type: 'select',
        options: ['超写实', '极简主义', '科技感', '高端奢华', '年轻活力'],
        required: true,
        description: '整体视觉风格'
      }
    ],
    generatePrompt: (values) => {
      let prompt = `Professional product photography of ${values.product}`;
      if (values.features && values.features.length > 0) {
        prompt += `, with ${values.features.join(', ')}`;
      }
      prompt += `, ${values.presentation}`;
      prompt += `, ${values.background}`;
      prompt += `, ${values.lighting}`;
      prompt += `, ${values.style} style`;
      prompt += ', commercial photography, high-end, 8K, sharp focus';
      return prompt;
    },
    tips: [
      '清晰描述产品特征很重要',
      '工作室灯光适合电商产品图',
      '纯色或渐变背景更突出产品',
      '适合电商、广告、营销使用'
    ],
    recommendedParams: {
      temperature: 0.6,
      topP: 0.85
    }
  },
  {
    id: 'logo-icon-design',
    name: 'Logo与图标',
    description: '设计品牌Logo、应用图标、符号标识',
    category: '平面设计',
    icon: '🎯',
    modalityType: 'image',
    difficulty: 'intermediate',
    fields: [
      {
        id: 'designType',
        label: '设计类型',
        type: 'select',
        options: ['Logo标志', 'App图标', '符号图标', '徽章', '印章'],
        required: true,
        description: '设计的类型'
      },
      {
        id: 'concept',
        label: '设计概念',
        type: 'textarea',
        placeholder: '描述要表达的概念、行业、风格',
        required: true,
        description: '设计的核心理念'
      },
      {
        id: 'style',
        label: '设计风格',
        type: 'select',
        options: ['极简现代', '扁平化', '渐变色', '3D立体', '复古经典', '手绘风格', '几何图形'],
        required: true,
        description: '视觉风格'
      },
      {
        id: 'colors',
        label: '色彩方案',
        type: 'tags',
        placeholder: '如：蓝色、金色',
        required: true,
        description: '使用的颜色'
      },
      {
        id: 'elements',
        label: '设计元素',
        type: 'tags',
        placeholder: '如：字母、图形、符号',
        required: true,
        description: '包含的设计元素'
      },
      {
        id: 'background',
        label: '背景',
        type: 'select',
        options: ['透明背景', '白色背景', '黑色背景', '彩色背景'],
        required: true,
        description: '背景设置'
      }
    ],
    generatePrompt: (values) => {
      let prompt = `${values.designType} design, ${values.concept}`;
      prompt += `, ${values.style} style`;
      if (values.colors && values.colors.length > 0) {
        prompt += `, using ${values.colors.join(' and ')} colors`;
      }
      if (values.elements && values.elements.length > 0) {
        prompt += `, incorporating ${values.elements.join(', ')}`;
      }
      prompt += `, ${values.background}`;
      prompt += ', professional design, clean, vector style';
      return prompt;
    },
    tips: [
      'Logo设计要简洁易识别',
      '色彩选择要符合品牌定位',
      '避免过于复杂的细节',
      '适合品牌设计、UI设计'
    ],
    recommendedParams: {
      temperature: 0.7,
      topP: 0.88
    }
  },

  // ==================== 文生视频模板 ====================
  {
    id: 'short-video-script',
    name: '短视频脚本',
    description: '创作抖音、快手等短视频的分镜脚本',
    category: '视频脚本',
    icon: '🎬',
    modalityType: 'video',
    difficulty: 'beginner',
    fields: [
      {
        id: 'theme',
        label: '视频主题',
        type: 'text',
        placeholder: '例如：产品展示、教程、生活日常',
        required: true,
        description: '视频的核心主题'
      },
      {
        id: 'duration',
        label: '视频时长',
        type: 'select',
        options: ['15秒', '30秒', '60秒', '3分钟', '5分钟'],
        required: true,
        description: '目标视频长度'
      },
      {
        id: 'style',
        label: '视频风格',
        type: 'select',
        options: ['节奏快速', '平稳叙述', '情感故事', '幽默搞笑', '专业教学', '动感酷炫'],
        required: true,
        description: '整体风格和节奏'
      },
      {
        id: 'scenes',
        label: '场景数量',
        type: 'select',
        options: ['3-5个场景', '5-8个场景', '8-12个场景'],
        required: true,
        description: '分镜场景的数量'
      },
      {
        id: 'target',
        label: '目标受众',
        type: 'text',
        placeholder: '例如：年轻女性、科技爱好者',
        required: true,
        description: '视频的目标观众'
      },
      {
        id: 'callToAction',
        label: '行动号召',
        type: 'text',
        placeholder: '例如：点赞关注、购买产品',
        required: true,
        description: '希望观众采取的行动'
      }
    ],
    generatePrompt: (values) => {
      let prompt = `Create a ${values.duration} short video script about ${values.theme}.`;
      prompt += ` Style: ${values.style}.`;
      prompt += ` Include ${values.scenes} with detailed scene descriptions.`;
      if (values.target) prompt += ` Target audience: ${values.target}.`;
      if (values.callToAction) prompt += ` End with: ${values.callToAction}.`;
      prompt += ' Each scene should include: visual description, camera movement, duration, and text/narration.';
      return prompt;
    },
    tips: [
      '前3秒必须抓住注意力',
      '每个场景要有清晰的视觉描述',
      '注意节奏控制，避免拖沓',
      '结尾要有明确的行动号召'
    ],
    recommendedParams: {
      temperature: 0.8,
      topP: 0.9
    }
  },
  {
    id: 'animation-storyboard',
    name: '动画分镜',
    description: '设计动画、MG动画的详细分镜脚本',
    category: '动画制作',
    icon: '🎞️',
    modalityType: 'video',
    difficulty: 'intermediate',
    fields: [
      {
        id: 'story',
        label: '故事概要',
        type: 'textarea',
        placeholder: '简要描述动画的故事内容',
        required: true,
        description: '动画的整体故事'
      },
      {
        id: 'duration',
        label: '总时长',
        type: 'select',
        options: ['30秒', '1分钟', '2分钟', '3分钟', '5分钟'],
        required: true,
        description: '动画总长度'
      },
      {
        id: 'animationStyle',
        label: '动画风格',
        type: 'select',
        options: ['2D扁平', 'MG动画', '手绘风格', '3D渲染', '像素动画', '定格动画'],
        required: true,
        description: '动画的视觉风格'
      },
      {
        id: 'characters',
        label: '角色',
        type: 'tags',
        placeholder: '列出主要角色',
        required: true,
        description: '动画中的角色'
      },
      {
        id: 'transitions',
        label: '转场效果',
        type: 'select',
        options: ['淡入淡出', '切换', '缩放', '滑动', '创意转场'],
        required: true,
        description: '场景间的过渡方式'
      },
      {
        id: 'mood',
        label: '情绪基调',
        type: 'select',
        options: ['轻松愉快', '专业严肃', '温馨感人', '紧张刺激', '神秘悬疑'],
        required: true,
        description: '整体情感氛围'
      }
    ],
    generatePrompt: (values) => {
      let prompt = `Design a ${values.duration} animation storyboard for: ${values.story}.`;
      prompt += ` Animation style: ${values.animationStyle}.`;
      prompt += ` Mood: ${values.mood}.`;
      if (values.characters && values.characters.length > 0) {
        prompt += ` Characters: ${values.characters.join(', ')}.`;
      }
      if (values.transitions) prompt += ` Use ${values.transitions} transitions.`;
      prompt += ' Provide detailed shot-by-shot breakdown with: scene number, visual description, character actions, camera angle, animation notes, timing.';
      return prompt;
    },
    tips: [
      '每个镜头要有明确的时长标注',
      '描述动画的关键帧和运动路径',
      '注意角色表情和动作的连贯性',
      '标注音效和配乐的时间点'
    ],
    recommendedParams: {
      temperature: 0.75,
      topP: 0.88
    }
  },
  {
    id: 'commercial-ad',
    name: '广告视频',
    description: '制作产品广告、品牌宣传视频脚本',
    category: '商业广告',
    icon: '📺',
    modalityType: 'video',
    difficulty: 'intermediate',
    fields: [
      {
        id: 'product',
        label: '产品/品牌',
        type: 'text',
        placeholder: '例如：智能手表、咖啡品牌',
        required: true,
        description: '推广的产品或品牌'
      },
      {
        id: 'sellingPoint',
        label: '核心卖点',
        type: 'tags',
        placeholder: '如：高科技、健康、时尚',
        required: true,
        description: '要突出的产品优势'
      },
      {
        id: 'duration',
        label: '广告时长',
        type: 'select',
        options: ['15秒', '30秒', '60秒', '90秒'],
        required: true,
        description: '广告视频长度'
      },
      {
        id: 'tone',
        label: '广告基调',
        type: 'select',
        options: ['情感温馨', '激情澎湃', '幽默风趣', '高端奢华', '年轻活力', '专业可靠'],
        required: true,
        description: '广告的情感基调'
      },
      {
        id: 'audience',
        label: '目标人群',
        type: 'text',
        placeholder: '例如：25-35岁都市白领',
        required: true,
        description: '目标消费者'
      },
      {
        id: 'setting',
        label: '拍摄场景',
        type: 'tags',
        placeholder: '如：办公室、户外、家庭',
        required: true,
        description: '主要拍摄场地'
      }
    ],
    generatePrompt: (values) => {
      let prompt = `Create a ${values.duration} commercial video script for ${values.product}.`;
      prompt += ` Selling points: ${values.sellingPoint.join(', ')}.`;
      prompt += ` Tone: ${values.tone}.`;
      prompt += ` Target audience: ${values.audience}.`;
      if (values.setting && values.setting.length > 0) {
        prompt += ` Settings: ${values.setting.join(', ')}.`;
      }
      prompt += ' Include: opening hook, product showcase, benefit demonstration, emotional connection, call-to-action. Provide scene-by-scene breakdown with visuals, voiceover, music cues.';
      return prompt;
    },
    tips: [
      '开头3秒必须抓住眼球',
      '展示产品使用场景而非单纯介绍',
      '情感共鸣比功能罗列更有效',
      '结尾的CTA要清晰明确'
    ],
    recommendedParams: {
      temperature: 0.8,
      topP: 0.9
    }
  },
  {
    id: 'tutorial-video',
    name: '教程视频',
    description: '创建教学、操作演示、技能培训视频',
    category: '教育培训',
    icon: '🎓',
    modalityType: 'video',
    difficulty: 'beginner',
    fields: [
      {
        id: 'topic',
        label: '教程主题',
        type: 'text',
        placeholder: '例如：如何使用Photoshop抠图',
        required: true,
        description: '教程的具体内容'
      },
      {
        id: 'skillLevel',
        label: '难度级别',
        type: 'select',
        options: ['入门级', '初级', '中级', '高级'],
        required: true,
        description: '目标学员的水平'
      },
      {
        id: 'duration',
        label: '视频时长',
        type: 'select',
        options: ['5分钟', '10分钟', '15分钟', '20分钟', '30分钟'],
        required: true,
        description: '教程长度'
      },
      {
        id: 'steps',
        label: '主要步骤',
        type: 'tags',
        placeholder: '列出关键步骤',
        required: true,
        description: '教程的主要环节'
      },
      {
        id: 'format',
        label: '呈现格式',
        type: 'select',
        options: ['屏幕录制', '真人出镜', '动画演示', '混合形式'],
        required: true,
        description: '视频的呈现方式'
      },
      {
        id: 'pace',
        label: '讲解节奏',
        type: 'select',
        options: ['快速概览', '详细讲解', '边做边讲', '重点突出'],
        required: true,
        description: '教学的节奏风格'
      }
    ],
    generatePrompt: (values) => {
      let prompt = `Create a ${values.duration} tutorial video script: ${values.topic}.`;
      prompt += ` Skill level: ${values.skillLevel}.`;
      prompt += ` Main steps: ${values.steps.join(', ')}.`;
      prompt += ` Format: ${values.format}.`;
      prompt += ` Pace: ${values.pace}.`;
      prompt += ' Structure: intro (what/why), step-by-step instructions with visuals, tips and common mistakes, summary. Include timing, on-screen text, demonstrations for each section.';
      return prompt;
    },
    tips: [
      '开头明确说明学习目标和成果',
      '每个步骤要有清晰的视觉演示',
      '适当放慢关键操作的速度',
      '提供常见问题和解决方案'
    ],
    recommendedParams: {
      temperature: 0.6,
      topP: 0.85
    }
  },
  {
    id: 'vlog-story',
    name: 'Vlog故事',
    description: '个人Vlog、旅行记录、生活分享视频',
    category: '生活记录',
    icon: '📹',
    modalityType: 'video',
    difficulty: 'beginner',
    fields: [
      {
        id: 'vlogType',
        label: 'Vlog类型',
        type: 'select',
        options: ['日常生活', '旅行记录', '美食探店', '购物分享', '读书笔记', '运动健身'],
        required: true,
        description: 'Vlog的主题类别'
      },
      {
        id: 'story',
        label: '故事线',
        type: 'textarea',
        placeholder: '描述Vlog要讲述的故事或经历',
        required: true,
        description: 'Vlog的主要内容'
      },
      {
        id: 'duration',
        label: '视频长度',
        type: 'select',
        options: ['3-5分钟', '5-8分钟', '10-15分钟', '15-20分钟'],
        required: true,
        description: 'Vlog时长'
      },
      {
        id: 'tone',
        label: '风格基调',
        type: 'select',
        options: ['轻松随意', '治愈温暖', '活力阳光', '文艺清新', '搞笑幽默', '深度思考'],
        required: true,
        description: 'Vlog的情感基调'
      },
      {
        id: 'highlights',
        label: '高光时刻',
        type: 'tags',
        placeholder: '列出精彩片段',
        required: true,
        description: 'Vlog中的亮点内容'
      },
      {
        id: 'music',
        label: '音乐风格',
        type: 'select',
        options: ['轻松愉快', '抒情温柔', '动感节奏', '氛围音乐', '无背景音乐'],
        required: true,
        description: '背景音乐类型'
      }
    ],
    generatePrompt: (values) => {
      let prompt = `Create a ${values.duration} vlog script for ${values.vlogType}: ${values.story}.`;
      prompt += ` Tone: ${values.tone}.`;
      if (values.highlights && values.highlights.length > 0) {
        prompt += ` Highlight moments: ${values.highlights.join(', ')}.`;
      }
      if (values.music) prompt += ` Music style: ${values.music}.`;
      prompt += ' Include: opening intro, main story segments with A-roll and B-roll notes, transitions, personal thoughts/narration, ending. Specify camera shots, locations, and editing notes.';
      return prompt;
    },
    tips: [
      '真实自然比刻意表演更吸引人',
      '用旁白串联零散的画面',
      '加入个人感受和思考增加深度',
      'B-roll素材让画面更丰富'
    ],
    recommendedParams: {
      temperature: 0.85,
      topP: 0.92
    }
  },
  {
    id: 'taste-framework',
    name: 'TASTE框架',
    description: '从任务、行动、场景、语气、示例五个维度构建提示词',
    category: '基础结构',
    icon: '🎯',
    modalityType: 'text',
    difficulty: 'beginner',
    fields: [
      {
        id: 'task',
        label: 'Task - 任务目标',
        type: 'textarea',
        placeholder: '例如：为新产品撰写社交媒体推广文案',
        required: true,
        description: '明确需要AI完成的具体任务',
        example: '创建一份关于环保产品的营销文案'
      },
      {
        id: 'action',
        label: 'Action - 具体行动',
        type: 'tags',
        placeholder: '列出具体的执行步骤',
        required: true,
        description: 'AI需要采取的具体行动和步骤',
        example: '分析目标用户, 提炼产品卖点, 设计吸引人的标题'
      },
      {
        id: 'scenario',
        label: 'Scenario - 使用场景',
        type: 'textarea',
        placeholder: '描述这个任务的应用场景和背景',
        required: true,
        description: '说明任务的使用场景和上下文',
        example: '这是为即将在微博和微信公众号上发布的新品预告准备的'
      },
      {
        id: 'tone',
        label: 'Tone - 语气风格',
        type: 'select',
        options: ['专业正式', '友好亲切', '幽默风趣', '激情澎湃', '温暖治愈', '简洁直接', '年轻活力'],
        required: true,
        description: '指定输出内容的语气和风格'
      },
      {
        id: 'example',
        label: 'Example - 参考示例',
        type: 'textarea',
        placeholder: '提供一个类似任务的示例输出',
        required: true,
        description: '给出一个参考示例，帮助AI理解预期效果',
        example: '示例：【产品名】- 让生活更环保，让地球更美好！'
      }
    ],
    generatePrompt: (values) => {
      let prompt = `# 任务目标 (Task)\n${values.task}\n\n`;
      
      prompt += `# 具体行动 (Action)\n`;
      if (values.action && values.action.length > 0) {
        values.action.forEach((action, index) => {
          prompt += `${index + 1}. ${action}\n`;
        });
        prompt += '\n';
      }
      
      prompt += `# 使用场景 (Scenario)\n${values.scenario}\n\n`;
      prompt += `# 语气风格 (Tone)\n${values.tone}\n`;
      
      if (values.example) {
        prompt += `\n# 参考示例 (Example)\n${values.example}`;
      }
      
      return prompt.trim();
    },
    tips: [
      'TASTE框架强调任务的完整性和可操作性',
      '提供示例可以让AI更好地理解你的期望',
      '场景描述帮助AI把握正确的上下文',
      '明确的行动步骤能得到更结构化的输出'
    ],
    recommendedParams: {
      temperature: 0.7,
      topP: 0.9,
      maxTokens: 2000
    }
  },
  {
    id: 'align-framework',
    name: 'ALIGN框架',
    description: '精准定位受众、层次、意图、目标和细节要求',
    category: '高级技巧',
    icon: '🎓',
    modalityType: 'text',
    difficulty: 'intermediate',
    fields: [
      {
        id: 'audience',
        label: 'Audience - 目标受众',
        type: 'text',
        placeholder: '例如：25-35岁的职场女性',
        required: true,
        description: '明确内容的目标受众群体',
        example: '对科技感兴趣的大学生'
      },
      {
        id: 'level',
        label: 'Level - 专业程度',
        type: 'select',
        options: ['零基础', '初学者', '中级用户', '专业人士', '专家级'],
        required: true,
        description: '受众对该主题的了解程度'
      },
      {
        id: 'intent',
        label: 'Intent - 意图',
        type: 'select',
        options: ['告知信息', '说服转化', '教育培训', '娱乐互动', '激发思考', '解决问题'],
        required: true,
        description: '内容的主要意图和目的'
      },
      {
        id: 'goal',
        label: 'Goal - 目标',
        type: 'textarea',
        placeholder: '描述希望达成的具体目标',
        required: true,
        description: '内容要实现的具体目标',
        example: '让读者了解产品优势并产生购买兴趣'
      },
      {
        id: 'nuance',
        label: 'Nuance - 细节要求',
        type: 'tags',
        placeholder: '添加具体的细节要求',
        required: true,
        description: '特殊的细节要求和约束条件',
        example: '避免技术术语, 包含数据支持, 字数800字以内'
      }
    ],
    generatePrompt: (values) => {
      let prompt = `# 目标受众 (Audience)\n${values.audience}\n\n`;
      prompt += `# 专业程度 (Level)\n${values.level}\n\n`;
      prompt += `# 内容意图 (Intent)\n${values.intent}\n\n`;
      prompt += `# 期望目标 (Goal)\n${values.goal}\n`;
      
      if (values.nuance && values.nuance.length > 0) {
        prompt += `\n# 细节要求 (Nuance)\n`;
        values.nuance.forEach((item) => {
          prompt += `- ${item}\n`;
        });
      }
      
      return prompt.trim();
    },
    tips: [
      'ALIGN框架特别适合需要精准定位的内容创作',
      '明确受众和专业程度可以让内容更贴合读者',
      '区分意图和目标有助于保持内容的聚焦性',
      '细节要求越具体，输出质量越高'
    ],
    recommendedParams: {
      temperature: 0.6,
      topP: 0.88,
      maxTokens: 2500
    }
  },
  {
    id: '5w1h-framework',
    name: '5W1H框架',
    description: '新闻式六要素分析法，全面覆盖信息需求',
    category: '基础结构',
    icon: '📰',
    modalityType: 'text',
    difficulty: 'beginner',
    fields: [
      {
        id: 'who',
        label: 'Who - 谁',
        type: 'text',
        placeholder: '例如：目标用户是企业管理者',
        required: true,
        description: '涉及的角色、目标对象或受众',
        example: '面向关注健康的中年人群'
      },
      {
        id: 'what',
        label: 'What - 什么',
        type: 'textarea',
        placeholder: '描述主题或要完成的事情',
        required: true,
        description: '内容的主题、产品或要完成的任务',
        example: '介绍一款智能健康手环的功能和优势'
      },
      {
        id: 'when',
        label: 'When - 何时',
        type: 'text',
        placeholder: '例如：产品发布前的预热期',
        required: true,
        description: '时间背景、时机或时效性',
        example: '2024年春季新品发布'
      },
      {
        id: 'where',
        label: 'Where - 何地',
        type: 'text',
        placeholder: '例如：在社交媒体平台发布',
        required: true,
        description: '发布渠道、应用场景或地理位置',
        example: '在小红书、微博等社交平台'
      },
      {
        id: 'why',
        label: 'Why - 为何',
        type: 'textarea',
        placeholder: '说明创作的目的和原因',
        required: true,
        description: '创作的目的、原因或要解决的问题',
        example: '提升品牌知名度，吸引潜在客户关注'
      },
      {
        id: 'how',
        label: 'How - 如何',
        type: 'tags',
        placeholder: '描述实现方式和具体要求',
        required: true,
        description: '实现方式、表达形式或格式要求',
        example: '使用故事化叙述, 配合数据图表, 采用问答形式'
      }
    ],
    generatePrompt: (values) => {
      let prompt = `# Who - 谁（目标对象）\n${values.who}\n\n`;
      prompt += `# What - 什么（主题内容）\n${values.what}\n\n`;
      
      if (values.when) {
        prompt += `# When - 何时（时间背景）\n${values.when}\n\n`;
      }
      
      if (values.where) {
        prompt += `# Where - 何地（场景渠道）\n${values.where}\n\n`;
      }
      
      prompt += `# Why - 为何（目的原因）\n${values.why}\n\n`;
      
      prompt += `# How - 如何（实现方式）\n`;
      if (values.how && values.how.length > 0) {
        values.how.forEach((method) => {
          prompt += `- ${method}\n`;
        });
      }
      
      return prompt.trim();
    },
    tips: [
      '5W1H是经典的新闻写作和问题分析框架',
      '六个要素帮助全面思考和组织信息',
      '特别适合内容策划、需求分析和项目规划',
      '可以只填必填项，其他根据需要选填'
    ],
    recommendedParams: {
      temperature: 0.7,
      topP: 0.9,
      maxTokens: 2000
    }
  }
];

// 快速模板（预设的完整提示词）
export const quickTemplates = [
  {
    id: 'product-description',
    name: '产品描述生成器',
    prompt: `# 角色
你是一位专业的产品文案撰写专家，擅长撰写吸引人的产品描述。

# 任务
为[产品名称]撰写一份引人注目的产品描述。

# 要求
- 突出产品的核心卖点和独特优势
- 使用生动具体的描述语言
- 面向[目标用户群体]
- 字数控制在200-300字
- 语气：[专业/友好/激情]

# 输出格式
标题 + 正文描述 + 核心特点列表`,
    category: '营销文案'
  },
  {
    id: 'code-explainer',
    name: '代码解释器',
    prompt: `# 角色
你是一位经验丰富的软件工程师和技术讲师。

# 任务
请详细解释以下代码的功能、工作原理和关键概念。

# 要求
- 逐行或逐块解释代码
- 说明关键算法和数据结构
- 指出潜在的优化点或注意事项
- 使用通俗易懂的语言
- 适合[初学者/中级/高级]开发者阅读

# 代码
[在此粘贴代码]`,
    category: '技术开发'
  },
  {
    id: 'email-writer',
    name: '商务邮件助手',
    prompt: `# 角色
你是一位专业的商务沟通专家。

# 任务
撰写一封商务邮件。

# 背景
- 收件人：[职位/关系]
- 目的：[沟通目的]
- 关键信息：[需要传达的内容]

# 要求
- 语气正式礼貌
- 结构清晰（称呼-正文-结束语）
- 突出重点信息
- 长度适中`,
    category: '办公文档'
  }
];

