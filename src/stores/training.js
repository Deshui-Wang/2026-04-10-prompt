import { defineStore } from 'pinia';

export const useTrainingStore = defineStore('training', {
  state: () => ({
    taskProgress: {},
    currentTaskId: null,
    chainProgress: {}
  }),

  getters: {
    getTaskProgress: (state) => (taskId) => {
      return state.taskProgress[taskId];
    },

    isTaskCompleted: (state) => (taskId) => {
      return state.taskProgress[taskId]?.status === 'completed';
    },

    getCompletedTasksCount: (state) => () => {
      return Object.values(state.taskProgress).filter(p => p.status === 'completed').length;
    },

    getAverageScore: (state) => () => {
      const completed = Object.values(state.taskProgress).filter(
        p => p.status === 'completed' && p.score !== undefined
      );
      if (completed.length === 0) return 0;
      const total = completed.reduce((sum, p) => sum + (p.score || 0), 0);
      return Math.round(total / completed.length);
    },

    getCurrentTask: (state) => () => {
      return state.currentTaskId;
    },

    getChainProgress: (state) => (chainId) => {
      return state.chainProgress[chainId] || 0;
    }
  },

  actions: {
    startTask(taskId) {
      if (!this.taskProgress[taskId]) {
        this.taskProgress[taskId] = {
          taskId,
          status: 'in_progress',
          attempts: 1,
          lastAttempt: Date.now()
        };
      } else {
        this.taskProgress[taskId].status = 'in_progress';
        this.taskProgress[taskId].attempts += 1;
        this.taskProgress[taskId].lastAttempt = Date.now();
      }
      this.currentTaskId = taskId;
    },

    submitTask(taskId, userPrompt) {
      if (!this.taskProgress[taskId]) {
        this.startTask(taskId);
      }
      this.taskProgress[taskId].userPrompt = userPrompt;
      this.taskProgress[taskId].status = 'in_progress';
    },

    completeTask(taskId, score, feedback) {
      if (!this.taskProgress[taskId]) {
        this.taskProgress[taskId] = {
          taskId,
          status: 'completed',
          attempts: 1,
          score,
          feedback,
          completedAt: Date.now()
        };
      } else {
        this.taskProgress[taskId].status = 'completed';
        this.taskProgress[taskId].score = score;
        this.taskProgress[taskId].feedback = feedback;
        this.taskProgress[taskId].completedAt = Date.now();
      }
    },

    failTask(taskId, feedback) {
      if (this.taskProgress[taskId]) {
        this.taskProgress[taskId].status = 'failed';
        this.taskProgress[taskId].feedback = feedback;
      }
    },

    updateChainProgress(chainId, completedCount) {
      this.chainProgress[chainId] = completedCount;
    },

    resetTask(taskId) {
      if (this.taskProgress[taskId]) {
        delete this.taskProgress[taskId];
      }
    },

    // 评估用户提交的提示词
    async evaluatePrompt(task, userPrompt) {
      // 模拟评估逻辑
      let score = 60;
      const feedback = [];
      
      // 检查是否包含必需关键词
      if (task.testCases && task.testCases.length > 0) {
        const testCase = task.testCases[0];
        if (testCase.expectedKeywords) {
          const foundKeywords = testCase.expectedKeywords.filter(keyword => 
            userPrompt.toLowerCase().includes(keyword.toLowerCase())
          );
          const keywordScore = (foundKeywords.length / testCase.expectedKeywords.length) * 40;
          score += keywordScore;
          
          if (foundKeywords.length === testCase.expectedKeywords.length) {
            feedback.push('✓ 包含了所有必需的关键要素');
          } else {
            const missing = testCase.expectedKeywords.filter(k => 
              !userPrompt.toLowerCase().includes(k.toLowerCase())
            );
            feedback.push(`✗ 缺少关键词：${missing.join('、')}`);
          }
        }
      }

      // 检查提示词长度
      if (userPrompt.length > 50) {
        score += 10;
        feedback.push('✓ 提示词内容充实');
      } else {
        feedback.push('✗ 提示词过于简单，建议增加更多细节');
      }

      // 检查是否有明确的指令
      const instructionWords = ['请', '需要', '要求', '生成', '帮我', '输出'];
      const hasInstruction = instructionWords.some(word => userPrompt.includes(word));
      if (hasInstruction) {
        score += 10;
        feedback.push('✓ 包含明确的指令词');
      } else {
        feedback.push('✗ 建议使用更明确的指令词，如"请"、"需要"等');
      }

      // 检查是否有结构
      const hasStructure = userPrompt.includes('\n') || userPrompt.includes('：') || userPrompt.includes(':');
      if (hasStructure) {
        score += 10;
        feedback.push('✓ 提示词结构清晰');
      } else {
        feedback.push('○ 建议使用换行或冒号增强结构性');
      }

      // 限制分数范围
      score = Math.min(100, Math.max(0, score));
      
      const passed = score >= 70;
      const finalFeedback = `得分：${score}/100\n\n${feedback.join('\n')}`;

      return { score, feedback, passed };
    }
  }
});
