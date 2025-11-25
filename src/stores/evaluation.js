import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useEvaluationStore = defineStore('evaluation', () => {
  // 当前评估项目列表
  const projects = ref([]);
  
  // 评测集
  const evalSets = ref([
    {
      id: 'set-1',
      name: '营销文案评测集',
      description: '用于评估营销类提示词的效果',
      testCases: [
        {
          id: 'case-1',
          input: '为一款智能手表写产品描述',
          expectedKeywords: ['智能', '健康', '时尚', '功能'],
          weight: 1
        },
        {
          id: 'case-2',
          input: '为咖啡店写促销文案',
          expectedKeywords: ['优惠', '品质', '体验'],
          weight: 1
        }
      ],
      rules: [
        {
          id: 'rule-1',
          type: 'keyword',
          name: '关键词覆盖',
          config: { minCoverage: 0.7 },
          weight: 0.3
        },
        {
          id: 'rule-2',
          type: 'length',
          name: '长度适中',
          config: { minLength: 50, maxLength: 300 },
          weight: 0.2
        },
        {
          id: 'rule-3',
          type: 'sentiment',
          name: '情感积极',
          config: { minSentiment: 0.6 },
          weight: 0.3
        }
      ],
      ownerId: 'user-1',
      createdAt: '2025-11-15',
      updatedAt: '2025-11-15'
    },
    {
      id: 'set-2',
      name: '逻辑推理评测集',
      description: '测试逻辑分析和推理能力',
      testCases: [
        {
          id: 'case-3',
          input: '分析：所有天鹅都是白色的吗？',
          weight: 1
        }
      ],
      rules: [
        {
          id: 'rule-4',
          type: 'format',
          name: '结构清晰',
          config: { hasSteps: true },
          weight: 0.4
        }
      ],
      ownerId: 'user-1',
      createdAt: '2025-11-10',
      updatedAt: '2025-11-10'
    }
  ]);

  // 评测报告
  const reports = ref([]);

  // 优化任务
  const optimizationTasks = ref([]);

  // 当前选中的项目
  const currentProject = ref(null);

  // 当前评测报告
  const currentReport = ref(null);

  // 添加评估项目（来自工坊或训练）
  const addProject = (project) => {
    const newProject = {
      ...project,
      id: `proj-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    projects.value.unshift(newProject);
    currentProject.value = newProject;
    return newProject;
  };

  // 创建评测集
  const createEvalSet = (evalSet) => {
    const newSet = {
      ...evalSet,
      id: `set-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    evalSets.value.unshift(newSet);
    return newSet;
  };

  // 运行评测
  const runEvaluation = async (projectId, evalSetId, modelId) => {
    // 模拟评测过程
    await new Promise(resolve => setTimeout(resolve, 2000));

    const project = projects.value.find(p => p.id === projectId);
    const evalSet = evalSets.value.find(s => s.id === evalSetId);

    if (!project || !evalSet) {
      throw new Error('项目或评测集不存在');
    }

    // 模拟评测结果
    const results = evalSet.testCases.map(testCase => {
      const score = Math.random() * 40 + 60; // 60-100分
      const passed = score >= 70;
      
      return {
        caseId: testCase.id,
        input: testCase.input,
        output: '这是模拟的模型输出结果...',
        passed,
        score,
        ruleResults: evalSet.rules.map(rule => ({
          ruleId: rule.id,
          ruleName: rule.name,
          passed: Math.random() > 0.3,
          score: Math.random() * 40 + 60,
          details: '满足规则要求'
        })),
        executionTime: Math.random() * 2000 + 500
      };
    });

    const passedCases = results.filter(r => r.passed).length;
    const avgScore = results.reduce((sum, r) => sum + r.score, 0) / results.length;
    const totalTime = results.reduce((sum, r) => sum + r.executionTime, 0);

    const report = {
      id: `report-${Date.now()}`,
      projectId,
      evalSetId,
      modelId,
      results,
      summary: {
        totalCases: results.length,
        passedCases,
        passRate: passedCases / results.length,
        avgScore,
        totalTime
      },
      createdAt: new Date().toISOString()
    };

    reports.value.unshift(report);
    currentReport.value = report;
    return report;
  };

  // 生成优化建议
  const generateSuggestions = (reportId) => {
    const report = reports.value.find(r => r.id === reportId);
    if (!report) return [];

    const suggestions = [];

    // 基于评测结果生成建议
    const failedRules = report.results.flatMap(r => 
      r.ruleResults.filter(rr => !rr.passed)
    );

    // 结构优化建议
    if (failedRules.some(r => r.ruleName.includes('结构'))) {
      suggestions.push({
        id: 'sug-1',
        type: 'structure',
        priority: 'high',
        title: '优化提示词结构',
        description: '建议使用清晰的分段结构，包含角色定义、任务说明、输出格式要求',
        beforeAfter: {
          before: '写一篇产品介绍',
          after: '# 角色\n你是一位专业的产品文案撰写专家\n\n# 任务\n为以下产品撰写吸引人的介绍文案\n\n# 要求\n- 突出产品核心卖点\n- 使用生动的描述语言\n- 字数控制在200字左右'
        }
      });
    }

    // 明确性建议
    if (report.summary.avgScore < 75) {
      suggestions.push({
        id: 'sug-2',
        type: 'clarity',
        priority: 'high',
        title: '提高指令明确性',
        description: '提示词应该包含明确的指令和约束条件，避免模糊表达',
        example: '不要说"写得好一点"，而应该说"使用专业术语，保持客观中立的语气"'
      });
    }

    // 具体性建议
    if (failedRules.some(r => r.ruleName.includes('关键词'))) {
      suggestions.push({
        id: 'sug-3',
        type: 'specificity',
        priority: 'medium',
        title: '增加具体细节要求',
        description: '明确列出需要包含的关键信息点和必须避免的内容',
        beforeAfter: {
          before: '介绍这个产品',
          after: '介绍这个产品，必须包含：功能特点、使用场景、目标用户、核心优势。避免使用夸张的营销语言。'
        }
      });
    }

    // 上下文建议
    suggestions.push({
      id: 'sug-4',
      type: 'context',
      priority: 'medium',
      title: '补充背景上下文',
      description: '为模型提供必要的背景信息，帮助其更好地理解任务',
      example: '添加目标受众、使用场景、品牌调性等上下文信息'
    });

    // 格式建议
    if (failedRules.some(r => r.ruleName.includes('格式'))) {
      suggestions.push({
        id: 'sug-5',
        type: 'format',
        priority: 'low',
        title: '规范输出格式',
        description: '明确指定期望的输出格式，如Markdown、JSON或特定的文本结构',
        example: '输出格式：使用Markdown格式，包含标题、副标题和要点列表'
      });
    }

    return suggestions.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  };

  // 创建优化任务
  const createOptimizationTask = async (projectId, goal) => {
    const project = projects.value.find(p => p.id === projectId);
    if (!project) {
      throw new Error('项目不存在');
    }

    // 模拟生成变体
    await new Promise(resolve => setTimeout(resolve, 1500));

    const variants = [
      {
        id: 'var-1',
        content: project.promptContent + '\n\n补充：请使用专业术语',
        changes: ['添加专业性要求']
      },
      {
        id: 'var-2',
        content: '# 角色\n专业文案专家\n\n# 任务\n' + project.promptContent,
        changes: ['添加角色定义', '结构化组织']
      },
      {
        id: 'var-3',
        content: project.promptContent + '\n\n# 输出要求\n- 简洁明了\n- 逻辑清晰',
        changes: ['明确输出格式']
      }
    ];

    const task = {
      id: `opt-${Date.now()}`,
      projectId,
      goal,
      variants,
      status: 'completed',
      createdAt: new Date().toISOString()
    };

    optimizationTasks.value.unshift(task);
    return task;
  };

  return {
    projects,
    evalSets,
    reports,
    optimizationTasks,
    currentProject,
    currentReport,
    addProject,
    createEvalSet,
    runEvaluation,
    generateSuggestions,
    createOptimizationTask
  };
});
