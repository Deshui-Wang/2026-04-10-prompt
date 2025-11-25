/**
 * 扩展的场景训练场数据
 * 覆盖更多实际应用场景，尽可能全面
 */

// 场景分类
export const scenarioCategories = [
  { value: '', label: '全部', icon: '📋' },
  { value: '营销文案', label: '营销文案', icon: '📢' },
  { value: '客户服务', label: '客户服务', icon: '💬' },
  { value: '教育培训', label: '教育培训', icon: '📚' },
  { value: '商务沟通', label: '商务沟通', icon: '🏢' },
  { value: '技术开发', label: '技术开发', icon: '💻' },
  { value: '内容创作', label: '内容创作', icon: '✍️' },
  { value: '数据分析', label: '数据分析', icon: '📊' },
  { value: '项目管理', label: '项目管理', icon: '📈' },
  { value: '人力资源', label: '人力资源', icon: '👥' },
  { value: '法律合规', label: '法律合规', icon: '⚖️' },
  { value: '医疗健康', label: '医疗健康', icon: '⚕️' },
  { value: '金融理财', label: '金融理财', icon: '💰' },
  { value: '电商零售', label: '电商零售', icon: '🛒' },
  { value: '旅游酒店', label: '旅游酒店', icon: '✈️' },
  { value: '餐饮美食', label: '餐饮美食', icon: '🍽️' }
];

// 扩展的场景数据
export const enhancedScenarios = [
  // ==================== 营销文案类 ====================
  {
    id: 'scenario_marketing_001',
    title: '产品发布会邀请函',
    description: '撰写专业且吸引人的新品发布会邀请文案',
    category: '营销文案',
    difficulty: 'beginner',
    industry: '市场营销',
    task: {
      id: 'task_marketing_001',
      title: '智能家居产品发布会邀请',
      description: '为智能家居新品发布会撰写邀请函',
      category: 'foundation',
      difficulty: 'beginner',
      estimatedTime: 20,
      objectives: ['突出产品亮点', '体现活动价值', '清晰传达时间地点'],
      instructions: `撰写一份智能家居新品发布会邀请函，包含：\n1. 吸引人的开场\n2. 产品核心亮点预告\n3. 活动时间、地点\n4. 参会价值\n5. 报名方式\n\n要求：专业且不失亲和力，200-300字`,
      hints: ['开头用悬念或痛点', '量化产品优势', '营造FOMO感'],
      testCases: [],
      tags: ['邀请函', '发布会', '文案']
    }
  },
  {
    id: 'scenario_marketing_002',
    title: '社交媒体推广文案',
    description: '为小红书/抖音等平台创作爆款文案',
    category: '营销文案',
    difficulty: 'intermediate',
    industry: '新媒体',
    task: {
      id: 'task_marketing_002',
      title: '护肤品小红书种草文案',
      description: '创作具有传播力的小红书产品种草笔记',
      category: 'foundation',
      difficulty: 'intermediate',
      estimatedTime: 25,
      objectives: ['吸引眼球的标题', '真实的使用体验', '自然的购买引导'],
      instructions: `创作一篇护肤品小红书笔记，包含：\n1. 爆款标题（含表情符号）\n2. 个人使用故事\n3. 产品效果对比\n4. 使用心得和tips\n5. 购买建议\n\n风格：真实、亲切、有画面感`,
      hints: ['标题加数字和符号', '多用第一人称', '添加使用场景描述'],
      testCases: [],
      tags: ['小红书', '种草', '社交媒体']
    }
  },
  {
    id: 'scenario_marketing_003',
    title: 'Email营销推广',
    description: '撰写高打开率和转化率的营销邮件',
    category: '营销文案',
    difficulty: 'intermediate',
    industry: 'Email营销',
    task: {
      id: 'task_marketing_003',
      title: '在线课程促销邮件',
      description: '为限时优惠活动撰写营销邮件',
      category: 'foundation',
      difficulty: 'intermediate',
      estimatedTime: 30,
      objectives: ['高打开率主题行', '清晰的价值主张', '紧迫感和行动号召'],
      instructions: `撰写在线课程限时促销邮件：\n1. 吸引人的邮件主题\n2. 个性化称呼\n3. 课程价值介绍\n4. 限时优惠信息\n5. 明确CTA按钮文案\n6. P.S.追加诱惑`,
      hints: ['主题行控制在50字符内', '前100字最重要', '一封邮件一个CTA'],
      testCases: [],
      tags: ['Email', '营销', '转化']
    }
  },
  
  // ==================== 客户服务类 ====================
  {
    id: 'scenario_service_001',
    title: '投诉处理与安抚',
    description: '妥善处理客户投诉，化解矛盾',
    category: '客户服务',
    difficulty: 'intermediate',
    industry: '客户服务',
    task: {
      id: 'task_service_001',
      title: '产品质量投诉处理',
      description: '应对客户关于产品质量的强烈投诉',
      category: 'chat',
      difficulty: 'intermediate',
      estimatedTime: 25,
      objectives: ['快速响应', '同理心表达', '提供解决方案'],
      instructions: `客户收到破损商品，非常生气。请编写客服回复：\n1. 真诚致歉\n2. 表达理解和共情\n3. 说明调查处理流程\n4. 提供补偿方案\n5. 承诺改进措施\n\n语气：诚恳、专业、负责任`,
      hints: ['先道歉再解释', '避免推卸责任', '给出时间节点'],
      testCases: [],
      tags: ['投诉', '客服', '危机处理']
    }
  },
  {
    id: 'scenario_service_002',
    title: '售前咨询应答',
    description: '专业解答客户的产品咨询问题',
    category: '客户服务',
    difficulty: 'beginner',
    industry: '客户服务',
    task: {
      id: 'task_service_002',
      title: '产品功能咨询解答',
      description: '解答客户关于产品功能的详细询问',
      category: 'chat',
      difficulty: 'beginner',
      estimatedTime: 15,
      objectives: ['准确理解需求', '清晰介绍功能', '引导下单'],
      instructions: `客户询问智能手表的健康监测功能。请编写专业回复：\n1. 列举核心健康功能\n2. 说明使用场景和优势\n3. 对比竞品差异化\n4. 解答潜在顾虑\n5. 自然引导购买`,
      hints: ['用具体数据说话', '举实际使用例子', '主动提供更多信息'],
      testCases: [],
      tags: ['售前', '咨询', '产品介绍']
    }
  },

  // ==================== 教育培训类 ====================
  {
    id: 'scenario_education_001',
    title: '在线课程大纲设计',
    description: '设计结构化的在线课程教学大纲',
    category: '教育培训',
    difficulty: 'intermediate',
    industry: '在线教育',
    task: {
      id: 'task_education_001',
      title: 'Python编程入门课程大纲',
      description: '为零基础学员设计Python课程大纲',
      category: 'foundation',
      difficulty: 'intermediate',
      estimatedTime: 40,
      objectives: ['循序渐进', '理论实践结合', '项目导向'],
      instructions: `设计12周Python编程入门课程大纲：\n1. 每周主题和学习目标\n2. 核心知识点\n3. 实践项目\n4. 评估方式\n5. 学习资源推荐\n\n要求：适合零基础，有趣味性`,
      hints: ['第一周要简单有成就感', '每周一个小项目', '最后是综合项目'],
      testCases: [],
      tags: ['课程设计', '教学大纲', 'Python']
    }
  },
  {
    id: 'scenario_education_002',
    title: '知识点讲解脚本',
    description: '编写生动易懂的教学讲解内容',
    category: '教育培训',
    difficulty: 'intermediate',
    industry: '在线教育',
    task: {
      id: 'task_education_002',
      title: '数据库索引原理讲解',
      description: '用通俗的语言讲解数据库索引',
      category: 'foundation',
      difficulty: 'intermediate',
      estimatedTime: 30,
      objectives: ['深入浅出', '类比生动', '实例丰富'],
      instructions: `编写数据库索引原理的教学内容：\n1. 生活化类比引入\n2. 索引的本质和作用\n3. 常见索引类型\n4. 使用场景和注意事项\n5. 实际案例分析\n\n要求：初学者能听懂，500-800字`,
      hints: ['类比图书馆目录', '用具体数字对比性能', '画图辅助理解'],
      testCases: [],
      tags: ['教学', '讲解', '技术知识']
    }
  },

  // ==================== 商务沟通类 ====================
  {
    id: 'scenario_business_001',
    title: '商务合作提案',
    description: '撰写打动合作方的商务提案',
    category: '商务沟通',
    difficulty: 'advanced',
    industry: '商务拓展',
    task: {
      id: 'task_business_001',
      title: '品牌联名合作提案',
      description: '向目标品牌提出联名合作方案',
      category: 'advanced',
      difficulty: 'advanced',
      estimatedTime: 45,
      objectives: ['清晰的合作价值', '双赢的合作模式', '可行的执行方案'],
      instructions: `撰写品牌联名合作提案书：\n1. 双方品牌契合点分析\n2. 合作价值和意义\n3. 具体合作形式和内容\n4. 预期效果和收益\n5. 时间规划和资源投入\n6. 风险评估和应对\n\n要求：专业、有说服力`,
      hints: ['用数据支撑价值', '案例佐证可行性', '展示执行能力'],
      testCases: [],
      tags: ['提案', '商务合作', 'BD']
    }
  },
  {
    id: 'scenario_business_002',
    title: '会议纪要撰写',
    description: '编写清晰的会议记录和行动计划',
    category: '商务沟通',
    difficulty: 'beginner',
    industry: '会议管理',
    task: {
      id: 'task_business_002',
      title: '产品需求评审会议纪要',
      description: '整理产品评审会议的关键信息',
      category: 'foundation',
      difficulty: 'beginner',
      estimatedTime: 20,
      objectives: ['要点清晰', '责任明确', '可追踪'],
      instructions: `编写产品需求评审会议纪要：\n1. 会议基本信息\n2. 讨论要点和结论\n3. 待解决问题\n4. 行动项(负责人+截止时间)\n5. 下次会议安排\n\n格式：结构化，便于查阅`,
      hints: ['用表格展示行动项', '标注优先级', '高亮风险点'],
      testCases: [],
      tags: ['会议纪要', '项目管理', '文档']
    }
  },

  // ==================== 技术开发类 ====================
  {
    id: 'scenario_tech_001',
    title: 'API文档编写',
    description: '编写清晰易用的API接口文档',
    category: '技术开发',
    difficulty: 'intermediate',
    industry: '技术文档',
    task: {
      id: 'task_tech_001',
      title: 'RESTful API文档',
      description: '为用户登录接口编写API文档',
      category: 'foundation',
      difficulty: 'intermediate',
      estimatedTime: 30,
      objectives: ['规范完整', '示例丰富', '易于理解'],
      instructions: `编写用户登录API文档：\n1. 接口描述和业务场景\n2. 请求方式和URL\n3. 请求参数(名称/类型/必填/说明)\n4. 返回数据格式\n5. 状态码和错误信息\n6. 请求示例(curl)\n7. 响应示例(JSON)\n\n要求：开发者一看就懂`,
      hints: ['参数表格化', '多种错误情况', '添加注意事项'],
      testCases: [],
      tags: ['API文档', '技术文档', 'RESTful']
    }
  },
  {
    id: 'scenario_tech_002',
    title: '代码审查评论',
    description: '编写建设性的代码审查意见',
    category: '技术开发',
    difficulty: 'intermediate',
    industry: '代码质量',
    task: {
      id: 'task_tech_002',
      title: 'Pull Request审查意见',
      description: '对代码提交进行专业审查并给出反馈',
      category: 'advanced',
      difficulty: 'intermediate',
      estimatedTime: 25,
      objectives: ['指出问题', '提供建议', '促进改进'],
      instructions: `对一段代码提交进行审查，指出：\n1. 代码逻辑问题\n2. 命名规范建议\n3. 性能优化点\n4. 安全隐患\n5. 测试覆盖度\n6. 改进建议\n\n语气：专业、建设性、鼓励性`,
      hints: ['先肯定优点', '问题分类别', '给出改进方案'],
      testCases: [],
      tags: ['代码审查', 'PR', '质量管理']
    }
  },

  // ==================== 内容创作类 ====================
  {
    id: 'scenario_content_001',
    title: '科普文章创作',
    description: '将专业知识转化为大众能理解的内容',
    category: '内容创作',
    difficulty: 'intermediate',
    industry: '知识传播',
    task: {
      id: 'task_content_001',
      title: 'AI技术科普文章',
      description: '为普通读者科普GPT工作原理',
      category: 'foundation',
      difficulty: 'intermediate',
      estimatedTime: 35,
      objectives: ['通俗易懂', '准确不失偏颇', '有趣味性'],
      instructions: `撰写GPT工作原理科普文章：\n1. 引人入胜的开头\n2. 用类比解释核心概念\n3. 工作流程可视化描述\n4. 能力和局限性\n5. 实际应用场景\n6. 展望未来\n\n要求：1000字左右，配图建议`,
      hints: ['类比人类学习', '避免专业术语', '多用故事化表达'],
      testCases: [],
      tags: ['科普', 'AI', '内容创作']
    }
  },
  {
    id: 'scenario_content_002',
    title: '公众号推文创作',
    description: '创作具有传播力的微信公众号文章',
    category: '内容创作',
    difficulty: 'intermediate',
    industry: '新媒体运营',
    task: {
      id: 'task_content_002',
      title: '职场干货类推文',
      description: '撰写关于高效沟通的职场干货文章',
      category: 'foundation',
      difficulty: 'intermediate',
      estimatedTime: 40,
      objectives: ['实用性强', '可读性高', '易于转发'],
      instructions: `撰写职场沟通技巧公众号文章：\n1. 痛点开场(金句)\n2. 3-5个实用技巧\n3. 每个技巧配案例\n4. 可落地的行动建议\n5. 引导关注转发\n\n风格：干货+故事+金句，1500-2000字`,
      hints: ['标题党但不过分', '小标题设置悬念', '多用对话场景'],
      testCases: [],
      tags: ['公众号', '新媒体', '职场']
    }
  },

  // ==================== 数据分析类 ====================
  {
    id: 'scenario_data_001',
    title: '数据分析报告',
    description: '从数据中提炼洞察，撰写分析报告',
    category: '数据分析',
    difficulty: 'advanced',
    industry: '商业分析',
    task: {
      id: 'task_data_001',
      title: '用户流失分析报告',
      description: '分析用户流失数据并提供改进建议',
      category: 'advanced',
      difficulty: 'advanced',
      estimatedTime: 50,
      objectives: ['数据驱动', '洞察深刻', '建议可行'],
      instructions: `撰写用户流失分析报告：\n1. 流失率趋势和数据概览\n2. 流失用户画像分析\n3. 流失原因归类和占比\n4. 关键发现和洞察\n5. 改进建议(优先级+预期效果)\n6. 行动计划\n\n要求：逻辑清晰，结论有力`,
      hints: ['可视化图表', '对比分析', '量化影响'],
      testCases: [],
      tags: ['数据分析', '用户运营', '报告']
    }
  },

  // ==================== 项目管理类 ====================
  {
    id: 'scenario_pm_001',
    title: '项目启动计划',
    description: '制定详细的项目启动和执行计划',
    category: '项目管理',
    difficulty: 'advanced',
    industry: '项目管理',
    task: {
      id: 'task_pm_001',
      title: 'APP改版项目计划',
      description: '为移动应用改版项目制定执行计划',
      category: 'advanced',
      difficulty: 'advanced',
      estimatedTime: 45,
      objectives: ['目标明确', '资源到位', '风险可控'],
      instructions: `制定APP改版项目计划：\n1. 项目背景和目标\n2. 范围和交付物\n3. 时间规划(里程碑)\n4. 团队和资源\n5. 风险识别和应对\n6. 沟通机制\n\n要求：可执行，可追踪`,
      hints: ['WBS分解任务', '关键路径标注', '预留缓冲时间'],
      testCases: [],
      tags: ['项目计划', 'PM', 'APP']
    }
  },

  // ==================== 人力资源类 ====================
  {
    id: 'scenario_hr_001',
    title: '招聘JD撰写',
    description: '撰写吸引优秀候选人的职位描述',
    category: '人力资源',
    difficulty: 'beginner',
    industry: '招聘',
    task: {
      id: 'task_hr_001',
      title: '高级产品经理JD',
      description: '为高级产品经理岗位撰写招聘JD',
      category: 'foundation',
      difficulty: 'beginner',
      estimatedTime: 25,
      objectives: ['吸引人才', '筛选精准', '展示雇主品牌'],
      instructions: `撰写高级产品经理招聘JD：\n1. 公司和团队介绍\n2. 岗位职责(3-5条)\n3. 任职要求(硬性+软性)\n4. 我们提供(薪资福利)\n5. 加分项\n6. 申请方式\n\n要求：专业但不刻板，有吸引力`,
      hints: ['突出项目亮点', '明确成长空间', '体现公司文化'],
      testCases: [],
      tags: ['招聘', 'JD', '产品经理']
    }
  },

  // ==================== 法律合规类 ====================
  {
    id: 'scenario_legal_001',
    title: '用户协议起草',
    description: '起草规范的用户服务协议',
    category: '法律合规',
    difficulty: 'advanced',
    industry: '法律事务',
    task: {
      id: 'task_legal_001',
      title: 'SaaS用户服务协议',
      description: '为SaaS产品起草用户服务协议',
      category: 'advanced',
      difficulty: 'advanced',
      estimatedTime: 60,
      objectives: ['法律完备', '权责清晰', '可读性强'],
      instructions: `起草SaaS用户服务协议：\n1. 协议生效和接受\n2. 服务内容和范围\n3. 用户权利和义务\n4. 知识产权条款\n5. 隐私保护\n6. 免责和赔偿\n7. 协议变更和终止\n\n要求：合规，平衡双方利益`,
      hints: ['参考行业标准', '咨询法务', '关键条款加粗'],
      testCases: [],
      tags: ['法律', '协议', '合规']
    }
  },

  // ==================== 校园教育类（15个） ====================
  {
    id: 'scenario_edu_campus_001',
    title: '校园活动方案策划',
    description: '策划一场有创意且可执行的校园活动',
    category: '教育培训',
    difficulty: 'intermediate',
    industry: '学校管理',
    task: {
      id: 'task_edu_campus_001',
      title: '大学生科技文化节活动方案',
      description: '为大学策划一场为期一周的科技文化节',
      category: 'foundation',
      difficulty: 'intermediate',
      estimatedTime: 40,
      objectives: ['主题鲜明', '活动丰富', '预算合理', '可执行性强'],
      instructions: `策划校园科技文化节活动方案：\n1. 活动主题和背景\n2. 目标受众和参与规模\n3. 活动内容和形式（5-7个子活动）\n4. 时间安排表\n5. 场地和物资需求\n6. 预算明细\n7. 宣传推广方案\n8. 应急预案\n\n要求：创新且贴合学生兴趣`,
      hints: ['结合热点科技趋势', '设置互动体验环节', '考虑线上线下结合'],
      testCases: [],
      tags: ['校园活动', '活动策划', '科技节']
    }
  },
  {
    id: 'scenario_edu_campus_002',
    title: '教师教案设计',
    description: '设计一份完整的课堂教学教案',
    category: '教育培训',
    difficulty: 'intermediate',
    industry: '中小学教育',
    task: {
      id: 'task_edu_campus_002',
      title: '高中语文《离骚》教学教案',
      description: '设计《离骚》第一课时教学教案',
      category: 'foundation',
      difficulty: 'intermediate',
      estimatedTime: 45,
      objectives: ['教学目标明确', '环节设计合理', '学生参与度高'],
      instructions: `设计《离骚》教学教案：\n1. 教学目标（知识、能力、情感）\n2. 教学重点和难点\n3. 教学方法和手段\n4. 教学过程设计：\n   - 导入（5分钟）\n   - 初读感知（10分钟）\n   - 深入研读（20分钟）\n   - 拓展延伸（8分钟）\n   - 课堂小结（2分钟）\n5. 板书设计\n6. 作业布置\n\n要求：符合新课标，注重学生思维培养`,
      hints: ['创设情境导入', '设计层次性问题', '关注学生主体性'],
      testCases: [],
      tags: ['教案', '语文', '高中教学']
    }
  },
  {
    id: 'scenario_edu_campus_003',
    title: '教师备课笔记',
    description: '撰写详细的学科备课笔记',
    category: '教育培训',
    difficulty: 'beginner',
    industry: '教师备课',
    task: {
      id: 'task_edu_campus_003',
      title: '初中数学《一元二次方程》备课',
      description: '为一元二次方程章节准备备课笔记',
      category: 'foundation',
      difficulty: 'beginner',
      estimatedTime: 30,
      objectives: ['知识点梳理清晰', '难点分析到位', '教学策略具体'],
      instructions: `撰写备课笔记：\n1. 教材分析（本章在教材体系中的地位）\n2. 学情分析（学生基础和认知特点）\n3. 知识点梳理（概念、公式、方法）\n4. 重难点分析\n5. 易错点提示\n6. 教学策略和方法建议\n7. 课堂提问设计（3-5个）\n8. 例题选择和讲解思路\n\n要求：实用性强，便于教学参考`,
      hints: ['联系生活实例', '提供变式训练', '注重思维方法'],
      testCases: [],
      tags: ['备课', '数学', '初中教学']
    }
  },
  {
    id: 'scenario_edu_campus_004',
    title: '课堂导入设计',
    description: '设计吸引学生注意力的课堂导入环节',
    category: '教育培训',
    difficulty: 'beginner',
    industry: '教学设计',
    task: {
      id: 'task_edu_campus_004',
      title: '小学科学《光的反射》导入设计',
      description: '为光的反射这节课设计精彩导入',
      category: 'foundation',
      difficulty: 'beginner',
      estimatedTime: 15,
      objectives: ['激发兴趣', '引出主题', '时间控制'],
      instructions: `设计课堂导入（5分钟内）：\n1. 导入方式选择（实验、故事、问题、游戏等）\n2. 导入环节具体流程\n3. 教师引导语\n4. 学生预期反应\n5. 如何自然过渡到新课\n\n要求：新颖有趣，与教学内容紧密相关`,
      hints: ['用魔术般的小实验', '联系生活现象', '设置悬念'],
      testCases: [],
      tags: ['导入设计', '科学', '小学教学']
    }
  },
  {
    id: 'scenario_edu_campus_005',
    title: '学生评语撰写',
    description: '为学生撰写有温度的期末评语',
    category: '教育培训',
    difficulty: 'beginner',
    industry: '班级管理',
    task: {
      id: 'task_edu_campus_005',
      title: '小学生期末评语（多样化）',
      description: '为不同类型学生撰写个性化评语',
      category: 'foundation',
      difficulty: 'beginner',
      estimatedTime: 25,
      objectives: ['个性化', '鼓励为主', '指出方向'],
      instructions: `为以下3类学生各写一份评语：\n1. 优秀生（成绩好但有点骄傲）\n2. 进步生（成绩中等但努力进步）\n3. 后进生（学习困难但有其他特长）\n\n每份评语要求：\n- 肯定优点和进步\n- 委婉指出不足\n- 提出期望和建议\n- 100-150字\n- 语言亲切有温度`,
      hints: ['用具体事例', '发现闪光点', '给予成长方向'],
      testCases: [],
      tags: ['评语', '班级管理', '小学']
    }
  },
  {
    id: 'scenario_edu_campus_006',
    title: '家长会发言稿',
    description: '准备一份有效的家长会发言材料',
    category: '教育培训',
    difficulty: 'intermediate',
    industry: '家校沟通',
    task: {
      id: 'task_edu_campus_006',
      title: '初三毕业班家长会发言稿',
      description: '为初三下学期家长会准备发言稿',
      category: 'foundation',
      difficulty: 'intermediate',
      estimatedTime: 35,
      objectives: ['明确阶段任务', '争取家长配合', '缓解焦虑'],
      instructions: `撰写家长会发言稿：\n1. 开场问候和感谢\n2. 本学期整体情况汇报\n3. 中考形势分析\n4. 后期学习安排\n5. 需要家长配合的事项（具体可操作）\n6. 常见问题解答\n7. 鼓励性总结\n\n要求：实事求是，有数据支撑，给家长信心`,
      hints: ['避免引起过度焦虑', '提供具体建议', '强调家校合作'],
      testCases: [],
      tags: ['家长会', '家校沟通', '初三']
    }
  },
  {
    id: 'scenario_edu_campus_007',
    title: '社团招新文案',
    description: '撰写吸引新生加入社团的宣传文案',
    category: '教育培训',
    difficulty: 'beginner',
    industry: '学生组织',
    task: {
      id: 'task_edu_campus_007',
      title: '大学辩论社招新文案',
      description: '为辩论社撰写招新宣传文案',
      category: 'foundation',
      difficulty: 'beginner',
      estimatedTime: 20,
      objectives: ['展示社团特色', '吸引目标成员', '报名方式清晰'],
      instructions: `撰写辩论社招新文案：\n1. 吸引眼球的开场\n2. 社团简介和成就\n3. 加入社团的收获（能力提升、资源等）\n4. 活动预告\n5. 招新要求\n6. 报名方式和时间\n7. 结尾号召\n\n风格：热情洋溢，年轻化表达，300-500字`,
      hints: ['突出思辨魅力', '展示活动照片', '强调成长价值'],
      testCases: [],
      tags: ['社团', '招新', '大学']
    }
  },
  {
    id: 'scenario_edu_campus_008',
    title: '班级公约制定',
    description: '和学生共同制定班级公约',
    category: '教育培训',
    difficulty: 'beginner',
    industry: '班级管理',
    task: {
      id: 'task_edu_campus_008',
      title: '初一新生班级公约',
      description: '为初一新班级制定班级公约',
      category: 'foundation',
      difficulty: 'beginner',
      estimatedTime: 25,
      objectives: ['规则明确', '学生认同', '可执行'],
      instructions: `制定班级公约：\n1. 班级愿景和目标\n2. 学习方面（5-7条）\n3. 纪律方面（5-7条）\n4. 卫生值日（3-5条）\n5. 同学相处（3-5条）\n6. 奖惩措施\n7. 公约宣誓语\n\n要求：正面表达为主，避免纯粹禁止性条款`,
      hints: ['用"我们要"代替"不准"', '学生参与讨论', '可视化呈现'],
      testCases: [],
      tags: ['班级公约', '班级管理', '初中']
    }
  },
  {
    id: 'scenario_edu_campus_009',
    title: '教学反思日志',
    description: '撰写有深度的课后教学反思',
    category: '教育培训',
    difficulty: 'intermediate',
    industry: '教学研究',
    task: {
      id: 'task_edu_campus_009',
      title: '公开课教学反思',
      description: '对一节公开课进行深入反思',
      category: 'foundation',
      difficulty: 'intermediate',
      estimatedTime: 30,
      objectives: ['总结得失', '分析原因', '改进方向'],
      instructions: `撰写教学反思：\n1. 课堂实录要点\n2. 成功之处（3-5点，含原因分析）\n3. 存在问题（3-5点，含原因分析）\n4. 学生反馈情况\n5. 改进措施（具体可行）\n6. 教学启示\n\n要求：真实客观，有理论支撑，600-800字`,
      hints: ['关注学生学习过程', '反思教学设计', '总结教学规律'],
      testCases: [],
      tags: ['教学反思', '教师成长', '公开课']
    }
  },
  {
    id: 'scenario_edu_campus_010',
    title: '课题研究方案',
    description: '设计一份教育科研课题方案',
    category: '教育培训',
    difficulty: 'advanced',
    industry: '教育科研',
    task: {
      id: 'task_edu_campus_010',
      title: '小学数学思维培养课题方案',
      description: '设计数学思维培养的教研课题',
      category: 'advanced',
      difficulty: 'advanced',
      estimatedTime: 50,
      objectives: ['问题明确', '方法科学', '可研究性强'],
      instructions: `设计课题研究方案：\n1. 课题提出背景和意义\n2. 研究目标和内容\n3. 理论依据\n4. 研究方法（实验法、调查法等）\n5. 研究步骤和时间安排\n6. 预期成果\n7. 保障措施\n\n要求：有理论深度，实践可行`,
      hints: ['明确研究问题', '设计对照实验', '量化评价指标'],
      testCases: [],
      tags: ['课题研究', '教育科研', '数学思维']
    }
  },
  {
    id: 'scenario_edu_campus_011',
    title: '学科竞赛辅导计划',
    description: '制定系统的学科竞赛辅导方案',
    category: '教育培训',
    difficulty: 'intermediate',
    industry: '竞赛辅导',
    task: {
      id: 'task_edu_campus_011',
      title: '高中物理竞赛辅导计划',
      description: '为物理竞赛学生制定一学期辅导计划',
      category: 'foundation',
      difficulty: 'intermediate',
      estimatedTime: 40,
      objectives: ['分层培养', '系统训练', '赛练结合'],
      instructions: `制定竞赛辅导计划：\n1. 学生现状分析\n2. 培养目标\n3. 知识模块划分\n4. 周次教学安排（16周）\n5. 专题训练计划\n6. 模拟考试安排\n7. 个性化辅导方案\n8. 效果评估方式\n\n要求：难度递进，题量适中`,
      hints: ['基础强化+拓展提高', '真题演练', '错题分析机制'],
      testCases: [],
      tags: ['竞赛辅导', '物理', '高中']
    }
  },
  {
    id: 'scenario_edu_campus_012',
    title: '学生心理辅导记录',
    description: '撰写学生心理辅导个案记录',
    category: '教育培训',
    difficulty: 'intermediate',
    industry: '心理健康',
    task: {
      id: 'task_edu_campus_012',
      title: '学习焦虑辅导个案',
      description: '为考试焦虑学生做辅导记录',
      category: 'chat',
      difficulty: 'intermediate',
      estimatedTime: 30,
      objectives: ['问题识别准确', '方法恰当', '跟进计划清晰'],
      instructions: `撰写心理辅导记录：\n1. 学生基本信息\n2. 问题描述和表现\n3. 辅导过程（采用的方法和技术）\n4. 学生反应和变化\n5. 辅导效果评估\n6. 后续跟进计划\n7. 辅导反思\n\n要求：专业规范，保护隐私`,
      hints: ['倾听建立信任', '认知行为疗法', '家校协同'],
      testCases: [],
      tags: ['心理辅导', '学生工作', '个案记录']
    }
  },
  {
    id: 'scenario_edu_campus_013',
    title: '校本课程开发',
    description: '开发有特色的校本课程方案',
    category: '教育培训',
    difficulty: 'advanced',
    industry: '课程开发',
    task: {
      id: 'task_edu_campus_013',
      title: '人工智能启蒙校本课程',
      description: '为小学高年级开发AI启蒙课程',
      category: 'advanced',
      difficulty: 'advanced',
      estimatedTime: 50,
      objectives: ['符合学生认知', '趣味性强', '可持续开展'],
      instructions: `开发校本课程方案：\n1. 课程背景和目标\n2. 课程内容体系（12-16课时）\n3. 每课时教学设计要点\n4. 教学资源和工具\n5. 评价方式\n6. 实施保障（师资、设备）\n\n要求：创新且可落地，适合小学生`,
      hints: ['图形化编程', '趣味项目导向', '作品展示评价'],
      testCases: [],
      tags: ['校本课程', 'AI教育', '小学']
    }
  },
  {
    id: 'scenario_edu_campus_014',
    title: '研学旅行方案',
    description: '策划有教育意义的研学旅行活动',
    category: '教育培训',
    difficulty: 'intermediate',
    industry: '研学旅行',
    task: {
      id: 'task_edu_campus_014',
      title: '历史文化主题研学方案',
      description: '组织初中生历史文化研学旅行',
      category: 'foundation',
      difficulty: 'intermediate',
      estimatedTime: 45,
      objectives: ['教育性强', '安全有保障', '体验丰富'],
      instructions: `设计研学旅行方案：\n1. 研学主题和教育目标\n2. 线路设计和景点选择\n3. 日程安排（3天2夜）\n4. 每日研学任务单\n5. 安全预案\n6. 费用预算\n7. 成果展示形式\n\n要求：寓教于游，安全第一`,
      hints: ['设计探究任务', '准备研学手册', '分组协作学习'],
      testCases: [],
      tags: ['研学旅行', '历史文化', '初中']
    }
  },
  {
    id: 'scenario_edu_campus_015',
    title: '教学课件设计',
    description: '设计互动性强的多媒体教学课件',
    category: '教育培训',
    difficulty: 'intermediate',
    industry: '教学设计',
    task: {
      id: 'task_edu_campus_015',
      title: '高中化学《化学平衡》课件脚本',
      description: '为化学平衡这节课设计PPT课件脚本',
      category: 'foundation',
      difficulty: 'intermediate',
      estimatedTime: 35,
      objectives: ['逻辑清晰', '视觉美观', '互动性强'],
      instructions: `设计课件脚本（15-20张PPT）：\n1. 每张PPT的主题和内容要点\n2. 视觉呈现建议（图片、动画、视频）\n3. 互动设计（提问、实验演示、小组讨论）\n4. 动画效果说明\n5. 配色方案\n6. 重点内容强调方式\n\n要求：简洁不简单，突出重点`,
      hints: ['一页一个核心概念', '动画展示微观过程', '留白设计'],
      testCases: [],
      tags: ['课件设计', '化学', '高中教学']
    }
  },

  // ==================== 更多场景...持续扩充 ====================
  {
    id: 'scenario_ecommerce_001',
    title: '电商产品详情页',
    description: '撰写高转化的产品详情页文案',
    category: '电商零售',
    difficulty: 'intermediate',
    industry: '电商',
    task: {
      id: 'task_ecommerce_001',
      title: '母婴产品详情页文案',
      description: '为婴儿推车撰写产品详情页',
      category: 'foundation',
      difficulty: 'intermediate',
      estimatedTime: 35,
      objectives: ['打消顾虑', '突出卖点', '促进下单'],
      instructions: `撰写婴儿推车详情页文案：\n1. 痛点开场\n2. 产品核心卖点(5-7个)\n3. 使用场景图文\n4. 参数对比表\n5. 用户评价摘录\n6. 常见问题解答\n7. 购买保障说明\n\n要求：图文并茂，消除购买疑虑`,
      hints: ['强调安全性', '展示细节工艺', '提供尺寸参考'],
      testCases: [],
      tags: ['电商', '详情页', '母婴']
    }
  }
];

// 自定义场景类型
// export interface CustomScenario extends Scenario {
//   isCustom: true;
//   createdAt: string;
//   updatedAt: string;
//   author: string;
// }

// 从localStorage加载自定义场景
export const loadCustomScenarios = ()=> {
  try {
    const saved = localStorage.getItem('custom_scenarios');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

// 保存自定义场景
export const saveCustomScenario = (scenario)=> {
  const scenarios = loadCustomScenarios();
  const index = scenarios.findIndex(s => s.id === scenario.id);
  if (index >= 0) {
    scenarios[index] = { ...scenario, updatedAt: new Date().toISOString() };
  } else {
    scenarios.push(scenario);
  }
  localStorage.setItem('custom_scenarios', JSON.stringify(scenarios));
};

// 删除自定义场景
export const deleteCustomScenario = (id)=> {
  const scenarios = loadCustomScenarios();
  const filtered = scenarios.filter(s => s.id !== id);
  localStorage.setItem('custom_scenarios', JSON.stringify(filtered));
};

// 获取所有场景（包含自定义）
export const getAllScenarios = ()=> {
  return [...enhancedScenarios, ...loadCustomScenarios()];
};

// 根据分类筛选场景
export const getScenariosByCategory = (category)=> {
  const all = getAllScenarios();
  return category ? all.filter(s => s.category === category) : all;
};

// 根据难度筛选场景
export const getScenariosByDifficulty = (difficulty)=> {
  return getAllScenarios().filter(s => s.difficulty === difficulty);
};

// ==================== 综合项目模式 ====================

// export interface ProjectPhase {
//   id: string;
//   title: string;
//   description: string;
//   estimatedTime: number;
//   deliverables: string[];
//   tasks: string[];
// }

// export interface ComprehensiveProject {
//   id: string;
//   title: string;
//   description: string;
//   category: string;
//   difficulty;
//   totalTime: number; // 总预计时长（小时）
//   objectives: string[];
//   phases: ProjectPhase[];
//   requiredSkills: string[];
//   learningOutcomes: string[];
//   isCustom;
//   createdAt;
//   author;
// }

// 预设综合项目
export const comprehensiveProjects = [
  {
    id: 'project_001',
    title: '教育机构品牌全案策划',
    description: '为一家在线教育机构设计完整的品牌营销方案',
    category: '营销策划',
    difficulty: 'advanced',
    totalTime: 8,
    objectives: [
      '完成品牌定位和差异化策略',
      '设计全渠道营销推广方案',
      '建立用户增长体系',
      '制定数据监测和优化机制'
    ],
    phases: [
      {
        id: 'phase_1',
        title: '市场调研与品牌定位',
        description: '分析竞品，明确品牌定位',
        estimatedTime: 2,
        deliverables: ['竞品分析报告', '用户画像', '品牌定位策略'],
        tasks: [
          '分析3-5家主要竞品的品牌策略',
          '定义目标用户群体和需求',
          '提炼品牌核心价值和差异化点',
          '撰写品牌slogan和故事'
        ]
      },
      {
        id: 'phase_2',
        title: '内容营销策略',
        description: '设计内容体系和创作计划',
        estimatedTime: 2.5,
        deliverables: ['内容营销方案', '3个月内容日历', '爆款内容模板'],
        tasks: [
          '规划内容主题和形式矩阵',
          '设计各平台内容策略（公众号、抖音、小红书）',
          '创作3篇示例内容',
          '制定KOL合作方案'
        ]
      },
      {
        id: 'phase_3',
        title: '用户增长方案',
        description: '设计获客转化漏斗',
        estimatedTime: 2,
        deliverables: ['增长策略文档', '转化漏斗设计', '裂变活动方案'],
        tasks: [
          '设计引流-转化-留存-推荐闭环',
          '策划首次体验课活动',
          '设计用户推荐奖励机制',
          '规划社群运营策略'
        ]
      },
      {
        id: 'phase_4',
        title: '数据监测与优化',
        description: '建立数据分析和迭代体系',
        estimatedTime: 1.5,
        deliverables: ['数据看板设计', '优化SOP', '月度营销报告模板'],
        tasks: [
          '设定核心营销指标（KPI）',
          '设计数据监测看板',
          '制定A/B测试流程',
          '编写营销效果分析报告模板'
        ]
      }
    ],
    requiredSkills: ['市场分析', '品牌策划', '内容营销', '数据分析'],
    learningOutcomes: [
      '掌握系统的品牌策划方法',
      '学会多渠道营销整合',
      '建立数据驱动的营销思维',
      '具备完整项目执行能力'
    ]
  },
  {
    id: 'project_002',
    title: '中学历史课程教学设计项目',
    description: '为一个历史单元设计完整的教学方案（含6课时）',
    category: '教学设计',
    difficulty: 'intermediate',
    totalTime: 10,
    objectives: [
      '完成单元整体教学设计',
      '开发配套教学资源',
      '设计评价体系',
      '形成可复用的教学模式'
    ],
    phases: [
      {
        id: 'phase_1',
        title: '单元分析与目标设定',
        description: '分析教材，设定单元教学目标',
        estimatedTime: 2,
        deliverables: ['单元分析报告', '教学目标体系', '课时分配方案'],
        tasks: [
          '分析单元在课程体系中的地位',
          '提炼单元核心素养目标',
          '设计6课时主题和重点',
          '规划课时间的逻辑关联'
        ]
      },
      {
        id: 'phase_2',
        title: '教案与课件开发',
        description: '撰写详细教案和配套课件',
        estimatedTime: 4.5,
        deliverables: ['6份详细教案', '6套多媒体课件', '教学资源包'],
        tasks: [
          '撰写每课时教学设计（教学过程、板书、作业）',
          '设计PPT课件（含动画、视频）',
          '收集整理史料、图片、视频资源',
          '设计课堂活动和互动环节'
        ]
      },
      {
        id: 'phase_3',
        title: '学习活动设计',
        description: '设计探究性学习活动',
        estimatedTime: 2,
        deliverables: ['探究活动方案', '学习任务单', '小组合作指南'],
        tasks: [
          '设计2-3个探究性学习任务',
          '编写学生学习任务单',
          '设计小组合作学习流程',
          '准备研究性作业题目'
        ]
      },
      {
        id: 'phase_4',
        title: '评价体系建设',
        description: '设计多元评价方案',
        estimatedTime: 1.5,
        deliverables: ['单元测试卷', '评价量规', '学习档案模板'],
        tasks: [
          '设计单元测试题（含各层次问题）',
          '制定过程性评价标准',
          '设计学生自评互评表',
          '建立学习成长档案模板'
        ]
      }
    ],
    requiredSkills: ['教学设计', '课件制作', '历史学科知识', '评价设计'],
    learningOutcomes: [
      '掌握单元整体教学设计思路',
      '提升多媒体教学资源开发能力',
      '学会设计探究性学习活动',
      '建立多元评价理念和方法'
    ]
  },
  {
    id: 'project_003',
    title: '企业内训课程开发项目',
    description: '为企业开发一门软技能培训课程',
    category: '培训开发',
    difficulty: 'advanced',
    totalTime: 12,
    objectives: [
      '完成课程体系设计',
      '开发教学材料和活动',
      '设计培训评估方案',
      '形成完整课程包'
    ],
    phases: [
      {
        id: 'phase_1',
        title: '需求分析与课程设计',
        description: '调研培训需求，设计课程框架',
        estimatedTime: 3,
        deliverables: ['需求分析报告', '课程大纲', '教学计划'],
        tasks: [
          '调研企业培训需求和痛点',
          '分析目标学员特征',
          '设计课程整体结构（2天12小时）',
          '规划教学模块和时间分配'
        ]
      },
      {
        id: 'phase_2',
        title: '教学内容开发',
        description: '开发课件、案例和练习',
        estimatedTime: 5,
        deliverables: ['讲师手册', '学员手册', 'PPT课件包'],
        tasks: [
          '撰写详细的讲师教学指导手册',
          '编写学员学习手册（含理论、案例、工具）',
          '设计专业美观的PPT课件',
          '开发5-8个真实业务案例'
        ]
      },
      {
        id: 'phase_3',
        title: '互动活动设计',
        description: '设计培训互动和实操环节',
        estimatedTime: 2.5,
        deliverables: ['活动设计方案', '工具包', '游戏化元素'],
        tasks: [
          '设计3-5个课堂互动活动',
          '开发实操练习工具和模板',
          '设计小组研讨主题和流程',
          '加入游戏化和激励机制'
        ]
      },
      {
        id: 'phase_4',
        title: '评估与迭代',
        description: '设计培训评估和改进机制',
        estimatedTime: 1.5,
        deliverables: ['评估问卷', '效果测试题', '改进计划'],
        tasks: [
          '设计柯氏四级评估方案',
          '编写课前课后测试题',
          '设计培训满意度问卷',
          '制定课程迭代优化计划'
        ]
      }
    ],
    requiredSkills: ['需求分析', '教学设计', '案例开发', '评估设计'],
    learningOutcomes: [
      '掌握企业培训课程开发全流程',
      '学会成人学习理论的应用',
      '提升案例教学和互动设计能力',
      '建立培训效果评估体系'
    ]
  },
  {
    id: 'project_004',
    title: '校园文化节活动全案',
    description: '策划并执行一场大型校园文化艺术节',
    category: '活动策划',
    difficulty: 'intermediate',
    totalTime: 15,
    objectives: [
      '完成活动整体策划',
      '组织跨部门协作',
      '执行活动全流程',
      '完成活动总结和传播'
    ],
    phases: [
      {
        id: 'phase_1',
        title: '活动策划与方案设计',
        description: '确定主题，规划活动内容',
        estimatedTime: 4,
        deliverables: ['活动策划方案', '预算表', '项目甘特图'],
        tasks: [
          '确定活动主题和定位',
          '设计5-8个子活动项目',
          '规划活动时间表（为期一周）',
          '编制详细预算（场地、物资、人员）',
          '设计活动视觉识别系统（logo、海报）'
        ]
      },
      {
        id: 'phase_2',
        title: '组织协调与资源筹备',
        description: '组建团队，筹集资源',
        estimatedTime: 3.5,
        deliverables: ['组织架构', '资源清单', '赞助方案'],
        tasks: [
          '组建活动筹备委员会（分工明确）',
          '联系场地和物资供应商',
          '设计赞助商合作方案',
          '招募学生志愿者团队',
          '制定应急预案'
        ]
      },
      {
        id: 'phase_3',
        title: '宣传推广与报名组织',
        description: '多渠道宣传，组织参与',
        estimatedTime: 3,
        deliverables: ['宣传方案', '宣传物料', '报名系统'],
        tasks: [
          '设计线上线下宣传矩阵',
          '制作宣传海报、视频、推文',
          '搭建线上报名系统',
          '组织预热活动（倒计时、抽奖）',
          '做好现场布置方案'
        ]
      },
      {
        id: 'phase_4',
        title: '活动执行与总结',
        description: '现场执行和事后总结',
        estimatedTime: 4.5,
        deliverables: ['执行手册', '活动照片视频', '总结报告'],
        tasks: [
          '编写详细的现场执行手册',
          '协调各部门活动当天工作',
          '记录活动精彩瞬间（摄影摄像）',
          '收集参与者反馈',
          '撰写活动总结报告',
          '制作活动纪念视频'
        ]
      }
    ],
    requiredSkills: ['活动策划', '项目管理', '团队协作', '宣传推广'],
    learningOutcomes: [
      '掌握大型活动策划全流程',
      '提升跨部门协调能力',
      '学会资源整合和风险管理',
      '建立活动执行和复盘思维'
    ]
  },
  {
    id: 'project_005',
    title: '在线教育平台产品规划',
    description: '设计一款面向K12的在线教育产品',
    category: '产品设计',
    difficulty: 'advanced',
    totalTime: 18,
    objectives: [
      '完成市场和用户研究',
      '设计产品功能架构',
      '输出原型和交互方案',
      '制定产品运营策略'
    ],
    phases: [
      {
        id: 'phase_1',
        title: '市场调研与用户研究',
        description: '分析市场，定义用户需求',
        estimatedTime: 4,
        deliverables: ['市场分析报告', '用户研究报告', '需求列表'],
        tasks: [
          '分析在线教育市场趋势和竞品',
          '设计用户访谈和问卷',
          '绘制用户画像和旅程地图',
          '整理核心需求和痛点',
          '确定产品定位和差异化'
        ]
      },
      {
        id: 'phase_2',
        title: '产品架构与功能设计',
        description: '设计产品信息架构和功能',
        estimatedTime: 5,
        deliverables: ['产品架构图', '功能清单', '核心流程图'],
        tasks: [
          '设计产品信息架构（IA）',
          '规划核心功能模块',
          '绘制关键业务流程图',
          '设计学习路径和激励体系',
          '制定MVP版本功能优先级'
        ]
      },
      {
        id: 'phase_3',
        title: '原型设计与交互方案',
        description: '制作可交互的产品原型',
        estimatedTime: 6,
        deliverables: ['低保真原型', '高保真原型', '交互说明文档'],
        tasks: [
          '绘制低保真线框图',
          '设计高保真视觉原型（Figma）',
          '编写交互说明文档',
          '设计关键页面和组件',
          '制作可点击的原型演示'
        ]
      },
      {
        id: 'phase_4',
        title: '运营策略与数据规划',
        description: '设计产品运营和数据体系',
        estimatedTime: 3,
        deliverables: ['运营方案', '数据指标体系', '迭代路线图'],
        tasks: [
          '设计用户增长策略',
          '规划内容运营体系',
          '建立数据埋点和指标体系',
          '制定6个月产品迭代路线图',
          '编写PRD（产品需求文档）'
        ]
      }
    ],
    requiredSkills: ['产品规划', '用户研究', '原型设计', '数据分析'],
    learningOutcomes: [
      '掌握完整的产品设计方法论',
      '学会用户研究和需求分析',
      '提升原型设计和交互能力',
      '建立数据驱动的产品思维'
    ]
  },
  {
    id: 'project_006',
    title: '教师专业成长档案建设',
    description: '为教师建立系统的专业成长档案体系',
    category: '教师发展',
    difficulty: 'intermediate',
    totalTime: 10,
    objectives: [
      '设计成长档案结构',
      '收集整理教学材料',
      '撰写反思和总结',
      '形成个人教学特色'
    ],
    phases: [
      {
        id: 'phase_1',
        title: '档案体系设计',
        description: '规划成长档案的结构和内容',
        estimatedTime: 2,
        deliverables: ['档案框架', '材料清单', '时间规划'],
        tasks: [
          '设计档案整体结构（6大模块）',
          '明确各模块收集的材料类型',
          '制定材料收集时间表',
          '设计档案呈现形式（纸质+电子）'
        ]
      },
      {
        id: 'phase_2',
        title: '教学材料整理',
        description: '收集和整理教学过程性材料',
        estimatedTime: 3,
        deliverables: ['优秀教案集', '教学反思集', '学生作品集'],
        tasks: [
          '整理10-15份优秀教学设计',
          '撰写20篇教学反思日志',
          '收集学生优秀作业和作品',
          '整理公开课和研讨课材料',
          '收集教学获奖证书和荣誉'
        ]
      },
      {
        id: 'phase_3',
        title: '专业成长叙事',
        description: '撰写教育故事和成长轨迹',
        estimatedTime: 3,
        deliverables: ['教育叙事文章', '成长自传', '教学案例'],
        tasks: [
          '撰写5-8篇教育叙事文章',
          '编写个人教学成长自传',
          '整理3-5个典型教学案例',
          '记录教学困惑和突破时刻',
          '总结个人教学风格特色'
        ]
      },
      {
        id: 'phase_4',
        title: '展示与分享',
        description: '制作成果展示和分享计划',
        estimatedTime: 2,
        deliverables: ['成长画册', '分享PPT', '发展规划'],
        tasks: [
          '设计精美的成长档案画册',
          '制作档案展示PPT',
          '撰写三年专业发展规划',
          '准备校内分享交流会',
          '规划档案持续更新机制'
        ]
      }
    ],
    requiredSkills: ['教学反思', '材料整理', '写作表达', '自我规划'],
    learningOutcomes: [
      '建立系统的专业成长意识',
      '学会教学反思和总结',
      '提升教育写作能力',
      '形成个人教学特色和风格'
    ]
  }
];

// localStorage中的综合项目管理
export const loadComprehensiveProjects = ()=> {
  try {
    const saved = localStorage.getItem('comprehensive_projects');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

export const saveComprehensiveProject = (project)=> {
  const projects = loadComprehensiveProjects();
  const index = projects.findIndex(p => p.id === project.id);
  if (index >= 0) {
    projects[index] = project;
  } else {
    projects.push(project);
  }
  localStorage.setItem('comprehensive_projects', JSON.stringify(projects));
};

export const deleteComprehensiveProject = (id)=> {
  const projects = loadComprehensiveProjects();
  const filtered = projects.filter(p => p.id !== id);
  localStorage.setItem('comprehensive_projects', JSON.stringify(filtered));
};

export const getAllComprehensiveProjects = ()=> {
  return [...comprehensiveProjects, ...loadComprehensiveProjects()];
};
