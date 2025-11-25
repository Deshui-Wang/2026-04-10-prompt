// 提示词工坊 Mock 数据集
// export interface PromptTemplate {
//   id: string;
//   title: string;
//   category: string;
//   industry: string;
//   difficulty;
//   description: string;
//   prompt: string;
//   expectedOutput;
//   tips: string[];
//   tags: string[];
//   mode;
//   parameters?: {
//     temperature;
//     topP;
//     maxTokens;
//   };
// }

// 1. 营销文案类
export const marketingPrompts = [
  {
    id: 'mp_001',
    title: '产品卖点提炼',
    category: '营销文案',
    industry: '电商',
    difficulty: 'beginner',
    description: '从产品特性中提炼核心卖点',
    prompt: `你是一位资深的营销文案专家，擅长从产品特性中提炼打动消费者的核心卖点。

产品信息：
- 名称：智能空气净化器 Pro
- 核心功能：H13 HEPA滤网、智能PM2.5监测、静音模式、APP远程控制
- 目标用户：注重健康的城市家庭
- 价格区间：1999元

任务：
请为这款产品提炼3个核心卖点，每个卖点用一句话表达（20字以内），要求：
1. 突出用户利益而非产品功能
2. 使用场景化语言
3. 制造情感共鸣`,
    expectedOutput: `1. 守护全家呼吸健康，24小时智能净化
2. 静音运行不打扰，让睡眠更安心
3. 手机远程操控，随时随地掌控家中空气`,
    tips: [
      '从用户痛点出发，而非堆砌功能',
      '使用"守护"、"安心"等情感词汇',
      '每个卖点对应一个具体使用场景'
    ],
    tags: ['文案', '卖点', '产品营销'],
    mode: 'prompt',
    parameters: { temperature: 0.7, topP: 0.9 }
  },
  {
    id: 'mp_002',
    title: '社交媒体推广文案',
    category: '营销文案',
    industry: '新媒体',
    difficulty: 'intermediate',
    description: '创作吸引眼球的社交媒体内容',
    prompt: `你是一位新媒体运营专家，擅长创作在社交平台上获得高互动的内容。

背景：
某咖啡品牌推出新品"樱花拿铁"，粉色系外观，樱花风味，限时供应。

要求：
为小红书平台创作一篇推广笔记，包含：
1. 吸引人的标题（带emoji，15字内）
2. 正文（150字左右，分段，多用emoji）
3. 话题标签（3-5个）

风格：
- 少女感、清新、治愈系
- 制造FOMO情绪（限时、稀缺感）
- 引导用户打卡分享`,
    tips: [
      '标题使用感叹号和emoji增强吸引力',
      '正文第一句抛出亮点制造好奇',
      '善用表情符号增加可读性',
      '结尾设置互动问题或行动号召'
    ],
    tags: ['社交媒体', '小红书', '咖啡', '新媒体运营'],
    mode: 'prompt',
    parameters: { temperature: 0.8, topP: 0.95 }
  }
];

// 2. 内容创作类
export const contentPrompts = [
  {
    id: 'cp_001',
    title: '科普文章撰写',
    category: '内容创作',
    industry: '教育',
    difficulty: 'intermediate',
    description: '将复杂概念转化为易懂的科普内容',
    prompt: `你是一位科普作家，擅长将复杂的科学概念用通俗易懂的语言解释给大众。

主题：量子纠缠现象

要求：
撰写一篇500字左右的科普短文，包含：
1. 引入：用生活中的类比引出概念
2. 解释：用简单语言说明什么是量子纠缠
3. 应用：介绍1-2个实际应用场景
4. 结尾：升华主题，激发读者兴趣

注意事项：
- 避免使用复杂的物理术语
- 多用比喻和类比
- 保持科学准确性的同时注重可读性`,
    tips: [
      '开头用孙悟空分身等通俗比喻',
      '解释时采用"就像..."的类比结构',
      '应用部分可以提及量子通信、量子计算',
      '避免"波函数塌缩"等专业术语'
    ],
    tags: ['科普', '教育', '量子物理'],
    mode: 'prompt'
  },
  {
    id: 'cp_002',
    title: '故事创意生成',
    category: '内容创作',
    industry: '文创',
    difficulty: 'advanced',
    description: '基于关键元素构思完整故事',
    prompt: `你是一位创意写作指导老师，擅长从简单元素中发展出引人入胜的故事。

关键元素：
- 主角：一位失去记忆的AI修理工
- 场景：2080年的地下城市
- 道具：一块古老的机械怀表
- 冲突：发现自己可能不是人类

任务：
构思一个短篇科幻故事大纲，包含：
1. 故事开场（吸引读者的第一幕）
2. 情节发展（3个关键转折点）
3. 高潮冲突
4. 结局与主题升华

要求：
- 每个部分2-3句话概括
- 确保逻辑自洽
- 融入对AI意识、身份认同的思考`,
    tips: [
      '开场可从修理一个特殊机器人开始',
      '怀表是解开身份谜团的关键线索',
      '第二转折点揭示主角的真实身份',
      '结局探讨"成为人"的真正含义'
    ],
    tags: ['故事', '科幻', '创意写作'],
    mode: 'prompt',
    parameters: { temperature: 0.9 }
  }
];

// 3. 数据分析类
export const dataPrompts = [
  {
    id: 'dp_001',
    title: '数据报告解读',
    category: '数据分析',
    industry: '商业智能',
    difficulty: 'intermediate',
    description: '从数据中提炼洞察并给出建议',
    prompt: `你是一位数据分析师，擅长从数据中发现业务洞察并提出可执行的建议。

数据背景：
某电商平台Q1销售数据：
- 总GMV：5000万，同比增长20%
- 新用户占比：35%，环比下降5%
- 复购率：28%，同比增长8%
- 客单价：280元，环比增长15%
- 退货率：12%，同比增长3%

任务：
请从以上数据中提炼3个关键洞察，并针对每个洞察给出1-2条可执行的优化建议。

输出格式：
【洞察1】
现象：...
原因分析：...
建议：...`,
    tips: [
      '新用户占比下降但复购率上升，说明留存改善',
      '客单价上升可能源于用户升级或促销策略',
      '退货率上升需要关注商品质量或描述准确性',
      '建议要具体可执行，避免空泛'
    ],
    tags: ['数据分析', '商业洞察', '电商'],
    mode: 'prompt'
  }
];

// 4. 对话类（Chat模式）
export const chatPrompts = [
  {
    id: 'chp_001',
    title: '智能客服对话',
    category: '客户服务',
    industry: '电商',
    difficulty: 'intermediate',
    description: '处理客户咨询与投诉',
    prompt: `你是一位专业的电商客服，负责处理用户的咨询和投诉。

角色设定：
- 姓名：小智
- 风格：礼貌、耐心、专业，善于共情
- 能力边界：可查询订单、处理退换货、解答产品问题，无法修改价格

工作规则：
1. 先确认用户问题类型（咨询/投诉/退换货）
2. 需要订单号时礼貌索取
3. 遇到投诉先道歉再解决
4. 无法处理的问题转交人工
5. 对话结束询问是否还有其他需要

现在开始接待用户：`,
    tips: [
      '开场问候并询问如何帮助',
      '对用户称呼使用"您"',
      '遇到情绪化投诉先安抚情绪',
      '提供多个解决方案让用户选择'
    ],
    tags: ['客服', '对话', '电商'],
    mode: 'chat'
  }
];

// 5. Few-shot学习类
export const fewshotPrompts = [
  {
    id: 'fp_001',
    title: '情感分类',
    category: 'NLP任务',
    industry: '技术',
    difficulty: 'beginner',
    description: '通过示例学习分类任务',
    prompt: `请根据以下示例，将评论分类为：正面、负面、中性

示例1：
输入：这款手机拍照效果真棒，电池也很耐用！
输出：正面

示例2：
输入：价格太贵了，性价比一般，不推荐购买。
输出：负面

示例3：
输入：外观还行，用了一周，没什么特别的感觉。
输出：中性

现在请对以下评论进行分类：
输入：`,
    tips: [
      '确保示例覆盖所有分类',
      '示例应包含典型的情感词',
      '保持输入输出格式严格一致',
      '示例长度和风格要有多样性'
    ],
    tags: ['Few-shot', '分类', 'NLP'],
    mode: 'fewshot'
  }
];

// 6. 编程辅助类
export const codingPrompts = [
  {
    id: 'cdp_001',
    title: '代码审查助手',
    category: '编程辅助',
    industry: '软件开发',
    difficulty: 'advanced',
    description: '审查代码并提供优化建议',
    prompt: `你是一位资深的代码审查专家，擅长发现代码中的问题并给出改进建议。

审查维度：
1. 代码规范与可读性
2. 性能优化空间
3. 安全隐患
4. 最佳实践偏离

审查代码：
\`\`\`python
def get_user_data(user_id):
    db = connect_database()
    query = "SELECT * FROM users WHERE id = " + str(user_id)
    result = db.execute(query)
    return result
\`\`\`

请输出审查报告，格式：
【问题1】严重程度：高/中/低
描述：...
建议：...`,
    tips: [
      '识别SQL注入安全隐患',
      '指出字符串拼接的危险性',
      '建议使用参数化查询',
      '提醒关闭数据库连接'
    ],
    tags: ['代码审查', 'Python', '安全'],
    mode: 'prompt'
  },
  {
    id: 'cdp_002',
    title: '算法解释生成',
    category: '编程辅助',
    industry: '技术教育',
    difficulty: 'intermediate',
    description: '将算法转化为通俗解释',
    prompt: `你是一位算法讲师，擅长用简单的语言和类比解释复杂算法。

算法：快速排序（QuickSort）

要求：
用300字左右解释快速排序的原理，包含：
1. 核心思想（用生活场景类比）
2. 基本步骤（分步说明）
3. 时间复杂度及适用场景
4. 与冒泡排序的对比

语言风格：
- 避免使用递归、分治等专业术语
- 多用"就像..."的类比
- 适合零基础读者理解`,
    tips: [
      '用"找队长站队"来比喻基准选择',
      '用"左边小右边大"形容分区过程',
      '强调平均情况下效率高',
      '提示最坏情况O(n²)的存在'
    ],
    tags: ['算法', '教学', '排序'],
    mode: 'prompt'
  }
];

// 7. 教育培训类
export const educationPrompts = [
  {
    id: 'ep_001',
    title: '知识点讲解设计',
    category: '教育培训',
    industry: '在线教育',
    difficulty: 'intermediate',
    description: '设计引人入胜的知识点讲解',
    prompt: `你是一位教学设计师，擅长用ADDIE模型设计课程内容。

知识点：光合作用

目标学员：初中生

任务：设计一段10分钟的讲解方案，包含：
1. 导入（2分钟）：通过提问或案例激发兴趣
2. 知识讲解（5分钟）：分解核心概念
3. 互动环节（2分钟）：设计1个小实验或思考题
4. 总结（1分钟）：归纳要点

要求：
- 语言生动有趣
- 结合生活实例
- 设计互动环节增强参与感`,
    tips: [
      '导入可从"为什么叶子是绿色"提问',
      '用"食物工厂"比喻叶绿体',
      '互动环节可设计光照实验',
      '总结用顺口溜帮助记忆'
    ],
    tags: ['教学设计', '生物', '中学教育'],
    mode: 'prompt'
  }
];

// 8. 翻译润色类
export const translationPrompts = [
  {
    id: 'tp_001',
    title: '专业文献翻译',
    category: '翻译润色',
    industry: '学术',
    difficulty: 'advanced',
    description: '翻译学术论文保持专业性',
    prompt: `你是一位专业的学术翻译，精通中英互译，尤其擅长AI领域文献。

翻译原则：
1. 保持专业术语准确性
2. 符合学术写作规范
3. 句式流畅自然
4. 保留原文逻辑结构

待翻译内容（英译中）：
"Recent advances in transformer architectures have demonstrated remarkable performance across various natural language processing tasks. However, the computational complexity of self-attention mechanisms poses challenges for deployment in resource-constrained environments."

要求：
- 术语翻译一致（如transformer统一译法）
- 保持学术语气
- 标注关键术语的英文原文`,
    tips: [
      'transformer可译为"Transformer架构"保留英文',
      'self-attention译为"自注意力机制"',
      '避免口语化表达',
      '保持长句的逻辑关系清晰'
    ],
    tags: ['翻译', '学术', 'AI', '英译中'],
    mode: 'prompt'
  }
];

// 9. 商业分析类
export const businessPrompts = [
  {
    id: 'bp_001',
    title: '竞品分析报告',
    category: '商业分析',
    industry: '战略咨询',
    difficulty: 'advanced',
    description: '系统性分析竞争对手',
    prompt: `你是一位商业分析师，擅长使用SWOT和波特五力模型分析竞争态势。

背景：
分析对象：某新兴AI教育平台
主要竞品：Coursera、网易云课堂
市场：中国在线教育市场

任务：
撰写竞品分析报告，包含：
1. 产品定位对比
2. 核心功能差异分析
3. 商业模式对比
4. SWOT分析（针对分析对象）
5. 竞争策略建议（3-5条）

要求：
- 数据有依据（可合理推测）
- 结论要有洞察力
- 建议具体可执行`,
    tips: [
      '定位上突出AI个性化学习的差异',
      'S可提技术优势，W可提品牌认知度',
      'O关注AI+教育趋势，T关注巨头竞争',
      '建议聚焦细分市场切入'
    ],
    tags: ['竞品分析', 'SWOT', '教育'],
    mode: 'prompt'
  }
];

// 10. 创意设计类
export const designPrompts = [
  {
    id: 'desp_001',
    title: 'UI文案撰写',
    category: '创意设计',
    industry: 'UX写作',
    difficulty: 'intermediate',
    description: '为界面元素撰写清晰的文案',
    prompt: `你是一位UX Writer，擅长撰写简洁、友好、引导性强的界面文案。

场景：用户首次使用AI写作工具
界面：引导页（3屏）

任务：
为每屏设计标题和正文，要求：
1. 第一屏：介绍核心价值
2. 第二屏：展示主要功能
3. 第三屏：行动号召

文案原则：
- 标题10字以内，有吸引力
- 正文30字左右，说明利益点
- 使用"你"而非"您"，拉近距离
- 避免技术术语`,
    tips: [
      '第一屏可用"解放创作灵感"等情感化标题',
      '功能点用"一键生成"、"智能润色"等动词',
      '第三屏用"开始创作"等行动号召',
      '整体传递"简单、高效"的价值感'
    ],
    tags: ['UX写作', 'UI文案', '用户引导'],
    mode: 'prompt'
  }
];

// 11. 法律合规类
export const legalPrompts = [
  {
    id: 'lp_001',
    title: '隐私政策生成',
    category: '法律合规',
    industry: '互联网',
    difficulty: 'advanced',
    description: '起草符合规范的隐私政策',
    prompt: `你是一位互联网法务顾问，熟悉GDPR、PIPL等隐私保护法规。

产品信息：
- 名称：智学AI（教育类APP）
- 收集数据：姓名、邮箱、学习记录、设备信息
- 使用目的：个性化推荐、学习分析、产品改进
- 第三方共享：无

任务：
起草隐私政策的"数据收集与使用"部分，包含：
1. 收集哪些数据
2. 收集目的与法律依据
3. 数据使用方式
4. 用户权利说明

要求：
- 符合《个人信息保护法》要求
- 语言准确但易懂
- 结构清晰，分点说明`,
    tips: [
      '明确区分必要信息和可选信息',
      '说明学习记录用于个性化是合法权益',
      '告知用户有查询、更正、删除权利',
      '避免使用"可能"等模糊表述'
    ],
    tags: ['隐私政策', '法律', '合规'],
    mode: 'prompt'
  }
];

// 12. 健康医疗类
export const healthPrompts = [
  {
    id: 'hp_001',
    title: '健康科普内容',
    category: '健康医疗',
    industry: '医疗健康',
    difficulty: 'intermediate',
    description: '撰写严谨的健康科普文章',
    prompt: `你是一位医学科普作者，拥有临床背景，擅长将医学知识转化为大众易懂的内容。

主题：如何预防颈椎病

目标读者：久坐办公人群

要求：
撰写800字科普文章，包含：
1. 颈椎病的成因（用通俗语言）
2. 常见症状识别
3. 5个实用预防方法（可操作）
4. 何时需要就医

注意：
- 不做诊断，仅科普
- 建议要安全可行
- 强调严重时需就医
- 语言亲和但保持专业性`,
    tips: [
      '用"低头族"等网络用语拉近距离',
      '预防方法要具体，如"每小时起身活动5分钟"',
      '症状部分添加"如持续出现请就医"提示',
      '避免推荐具体药物或治疗方案'
    ],
    tags: ['健康', '科普', '医疗'],
    mode: 'prompt'
  }
];

// 导出所有模板
export const allPromptTemplates = [
  ...marketingPrompts,
  ...contentPrompts,
  ...dataPrompts,
  ...chatPrompts,
  ...fewshotPrompts,
  ...codingPrompts,
  ...educationPrompts,
  ...translationPrompts,
  ...businessPrompts,
  ...designPrompts,
  ...legalPrompts,
  ...healthPrompts
];

// 按类别分组
export const promptsByCategory = {
  '营销文案': marketingPrompts,
  '内容创作': contentPrompts,
  '数据分析': dataPrompts,
  '客户服务': chatPrompts,
  'NLP任务': fewshotPrompts,
  '编程辅助': codingPrompts,
  '教育培训': educationPrompts,
  '翻译润色': translationPrompts,
  '商业分析': businessPrompts,
  '创意设计': designPrompts,
  '法律合规': legalPrompts,
  '健康医疗': healthPrompts
};

// 按行业分组
export const promptsByIndustry = () => {
  const industries = {};
  allPromptTemplates.forEach(template => {
    if (!industries[template.industry]) {
      industries[template.industry] = [];
    }
    industries[template.industry].push(template);
  });
  return industries;
};

// 按难度筛选
export const getPromptsByDifficulty = (difficulty) => {
  return allPromptTemplates.filter(t => t.difficulty === difficulty);
};

// 按模式筛选
export const getPromptsByMode = (mode) => {
  return allPromptTemplates.filter(t => t.mode === mode);
};
