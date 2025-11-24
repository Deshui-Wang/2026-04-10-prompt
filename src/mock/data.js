// Mock 数据文件

export const mockPrompts = [
  {
    id: 1,
    name: '文章写作助手',
    description: '帮助你快速撰写高质量的文章内容，支持多种文体和风格',
    category: '写作',
    tags: ['写作', '文章', 'AI助手'],
    usageCount: 156,
    favoriteCount: 42,
    updateTime: '2024-01-15',
    content: `你是一个专业的写作助手，擅长撰写各类文章。

请根据以下要求撰写文章：

主题：{{topic}}
文体：{{style}}
字数要求：{{wordCount}}
目标读者：{{audience}}

请确保文章：
1. 结构清晰，逻辑严谨
2. 语言流畅，表达准确
3. 内容充实，观点明确
4. 符合目标读者的阅读习惯`,
    variables: [
      { name: 'topic', description: '文章主题', defaultValue: '' },
      { name: 'style', description: '文体类型', defaultValue: '说明文' },
      { name: 'wordCount', description: '字数要求', defaultValue: '1000字' },
      { name: 'audience', description: '目标读者', defaultValue: '普通读者' }
    ],
    isPublic: true
  },
  {
    id: 2,
    name: '代码审查专家',
    description: '专业的代码审查助手，帮助发现潜在问题和优化建议',
    category: '开发',
    tags: ['开发', '代码审查', '质量'],
    usageCount: 89,
    favoriteCount: 28,
    updateTime: '2024-01-14',
    content: `作为一个资深的代码审查专家，请仔细审查以下代码：

编程语言：{{language}}
代码：
{{code}}

请从以下角度进行审查：
1. 代码规范和风格
2. 潜在的bug和错误
3. 性能优化建议
4. 安全性问题
5. 可维护性和可读性`,
    variables: [
      { name: 'language', description: '编程语言', defaultValue: 'JavaScript' },
      { name: 'code', description: '代码内容', defaultValue: '' }
    ],
    isPublic: true
  }
]

export const mockTemplates = [
  {
    id: 1,
    name: '产品营销文案生成器',
    description: '快速生成吸引人的产品营销文案，提升转化率',
    category: '营销',
    tags: ['营销', '文案', '转化'],
    author: {
      name: '张三',
      avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png'
    },
    createTime: '2024-01-15',
    views: 1234,
    downloads: 567,
    stars: 89,
    featured: true
  }
]

export const mockProjects = [
  {
    id: 1,
    name: '电商营销项目',
    description: '电商平台营销文案生成和优化',
    promptCount: 15,
    members: [
      'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png'
    ],
    status: '进行中',
    updateTime: '2024-01-15 14:30'
  }
]

export const mockUser = {
  id: 1,
  username: 'admin',
  nickname: '管理员',
  avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
  email: 'admin@promptstudio.com'
}
