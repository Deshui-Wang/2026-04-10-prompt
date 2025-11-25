<template>
  <div class="scenario-detail">
    <!-- 顶部导航 -->
    <div class="detail-header">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item>
          <el-button link @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
            场景训练场
          </el-button>
        </el-breadcrumb-item>
        <el-breadcrumb-item>{{ scenario.name }}</el-breadcrumb-item>
      </el-breadcrumb>
      
      <el-space>
        <el-tag :type="getDifficultyType(scenario.difficulty)">
          {{ getDifficultyLabel(scenario.difficulty) }}
        </el-tag>
        <el-tag>{{ scenario.category }}</el-tag>
        <el-tag type="info">
          <el-icon><Clock /></el-icon>
          {{ scenario.estimatedTime }}
        </el-tag>
      </el-space>
    </div>

    <!-- 主要内容 -->
    <el-row :gutter="24" class="detail-content">
      <!-- 左侧：引导和编辑区 -->
      <el-col :span="16">
        <el-card>
          <template #header>
            <div class="card-header">
              <h2>{{ scenario.name }}</h2>
              <el-progress
                :percentage="calculateProgress()"
                :stroke-width="6"
                style="width: 200px"
              />
            </div>
          </template>

          <!-- 步骤指示器 -->
          <el-steps :active="currentStep" finish-status="success" align-center class="steps-bar">
            <el-step title="了解场景" />
            <el-step title="分析要求" />
            <el-step title="构建提示词" />
            <el-step title="测试生成" />
            <el-step title="评估优化" />
          </el-steps>

          <div class="step-content">
            <!-- 步骤1: 了解场景 -->
            <div v-if="currentStep === 0" class="step-panel">
              <h3>📋 场景描述</h3>
              <el-alert type="info" :closable="false" style="margin-bottom: 16px">
                <p><strong>场景：</strong>{{ scenario.scenario }}</p>
                <p><strong>你的角色：</strong>{{ scenario.role }}</p>
              </el-alert>

              <h3>✅ 约束条件</h3>
              <ul class="constraints-list">
                <li v-for="(constraint, index) in scenario.constraints" :key="index">
                  {{ constraint }}
                </li>
              </ul>

              <h3>🎯 成功标准</h3>
              <el-descriptions :column="2" border>
                <el-descriptions-item label="必需关键词">
                  <el-space wrap>
                    <el-tag
                      v-for="keyword in scenario.successCriteria.keywords"
                      :key="keyword"
                      size="small"
                    >
                      {{ keyword }}
                    </el-tag>
                  </el-space>
                </el-descriptions-item>
                <el-descriptions-item label="最低分数">
                  {{ scenario.successCriteria.minScore }}分
                </el-descriptions-item>
                <el-descriptions-item label="语气要求">
                  {{ scenario.successCriteria.tone }}
                </el-descriptions-item>
                <el-descriptions-item label="长度要求">
                  {{ scenario.successCriteria.length?.min }}-{{ scenario.successCriteria.length?.max }}字
                </el-descriptions-item>
              </el-descriptions>

              <div class="step-actions">
                <el-button type="primary" @click="nextStep">
                  理解了，下一步
                  <el-icon class="el-icon--right"><ArrowRight /></el-icon>
                </el-button>
              </div>
            </div>

            <!-- 步骤2: 分析要求 -->
            <div v-if="currentStep === 1" class="step-panel">
              <h3>💡 学习优秀示例</h3>
              
              <div v-for="example in scenario.examples" :key="example.title" class="example-block">
                <h4>{{ example.title }}</h4>
                <el-card class="example-content">
                  <div class="example-section">
                    <strong>提示词：</strong>
                    <pre class="example-text">{{ example.prompt }}</pre>
                  </div>
                  <el-divider />
                  <div class="example-section">
                    <strong>输出：</strong>
                    <pre class="example-text">{{ example.output }}</pre>
                  </div>
                  <el-divider />
                  <el-space>
                    <el-tag type="success">得分：{{ example.score }}</el-tag>
                    <el-text type="info">{{ example.feedback }}</el-text>
                  </el-space>
                </el-card>
              </div>

              <div class="step-actions">
                <el-button @click="prevStep">
                  <el-icon class="el-icon--left"><ArrowLeft /></el-icon>
                  上一步
                </el-button>
                <el-button type="primary" @click="nextStep">
                  开始构建
                  <el-icon class="el-icon--right"><ArrowRight /></el-icon>
                </el-button>
              </div>
            </div>

            <!-- 步骤3: 构建提示词 -->
            <div v-if="currentStep === 2" class="step-panel">
              <h3>✍️ 编写提示词</h3>
              
              <el-tabs v-model="editMode">
                <el-tab-pane label="结构化编写" name="structured">
                  <el-form :model="promptStructure" label-position="top">
                    <el-form-item label="角色设定">
                      <el-input
                        v-model="promptStructure.role"
                        type="textarea"
                        :autosize="{ minRows: 2 }"
                        placeholder="你是谁？你的专业背景是什么？"
                      />
                    </el-form-item>

                    <el-form-item label="任务描述">
                      <el-input
                        v-model="promptStructure.task"
                        type="textarea"
                        :autosize="{ minRows: 3 }"
                        placeholder="具体要做什么？背景是什么？"
                      />
                    </el-form-item>

                    <el-form-item label="约束要求">
                      <el-input
                        v-model="promptStructure.constraints"
                        type="textarea"
                        :autosize="{ minRows: 3 }"
                        placeholder="格式、长度、风格等要求"
                      />
                    </el-form-item>

                    <el-button @click="generatePromptFromStructure" type="primary">
                      生成完整提示词
                    </el-button>
                  </el-form>
                </el-tab-pane>

                <el-tab-pane label="自由编写" name="free">
                  <el-input
                    v-model="userPrompt"
                    type="textarea"
                    :autosize="{ minRows: 15, maxRows: 25 }"
                    placeholder="直接编写完整的提示词..."
                  />
                  <div class="prompt-stats">
                    <el-text size="small">字符数：{{ userPrompt.length }}</el-text>
                  </div>
                </el-tab-pane>
              </el-tabs>

              <div class="step-actions">
                <el-button @click="prevStep">
                  <el-icon class="el-icon--left"><ArrowLeft /></el-icon>
                  上一步
                </el-button>
                <el-button type="primary" @click="nextStep" :disabled="!userPrompt.trim()">
                  测试生成
                  <el-icon class="el-icon--right"><ArrowRight /></el-icon>
                </el-button>
              </div>
            </div>

            <!-- 步骤4: 测试生成 -->
            <div v-if="currentStep === 3" class="step-panel">
              <h3>🤖 测试生成</h3>

              <el-form label-position="top">
                <el-form-item label="选择模型">
                  <el-radio-group v-model="selectedModel">
                    <el-radio value="zhipu-glm-4">智谱 GLM-4</el-radio>
                    <el-radio value="wenxin-ernie">文心 ERNIE</el-radio>
                    <el-radio value="kimi">Kimi</el-radio>
                  </el-radio-group>
                </el-form-item>

                <el-form-item>
                  <el-button
                    type="primary"
                    @click="generateOutput"
                    :loading="isGenerating"
                    :disabled="!userPrompt.trim()"
                  >
                    生成内容
                  </el-button>
                </el-form-item>
              </el-form>

              <div v-if="generatedOutput" class="output-section">
                <div class="output-header">
                  <h4>生成结果</h4>
                  <el-button size="small" @click="regenerateOutput">重新生成</el-button>
                </div>
                
                <div class="output-content">
                  <pre>{{ generatedOutput }}</pre>
                </div>

                <div class="output-analysis">
                  <h4>初步分析</h4>
                  <el-descriptions :column="2" border size="small">
                    <el-descriptions-item label="字符数">
                      {{ generatedOutput.length }}
                      <el-tag
                        v-if="scenario.successCriteria.length && generatedOutput.length < scenario.successCriteria.length.min"
                        type="warning"
                        size="small"
                      >
                        偏短
                      </el-tag>
                      <el-tag
                        v-else-if="scenario.successCriteria.length && generatedOutput.length > scenario.successCriteria.length.max"
                        type="warning"
                        size="small"
                      >
                        偏长
                      </el-tag>
                      <el-tag v-else type="success" size="small">合适</el-tag>
                    </el-descriptions-item>
                    <el-descriptions-item label="包含关键词">
                      {{ countMatchedKeywords() }} / {{ scenario.successCriteria.keywords.length }}
                    </el-descriptions-item>
                  </el-descriptions>
                </div>
              </div>

              <div class="step-actions">
                <el-button @click="prevStep">
                  <el-icon class="el-icon--left"><ArrowLeft /></el-icon>
                  修改提示词
                </el-button>
                <el-button type="primary" @click="evaluateAndNext" :disabled="!generatedOutput">
                  提交评估
                  <el-icon class="el-icon--right"><ArrowRight /></el-icon>
                </el-button>
              </div>
            </div>

            <!-- 步骤5: 评估优化 -->
            <div v-if="currentStep === 4" class="step-panel">
              <h3>📊 评估结果</h3>

              <div v-if="evaluationResult" class="evaluation-result">
                <el-result
                  :icon="evaluationResult.passed ? 'success' : 'warning'"
                  :title="evaluationResult.passed ? '恭喜通过！' : '需要改进'"
                >
                  <template #sub-title>
                    <div class="score-display">
                      <el-statistic title="综合得分" :value="evaluationResult.totalScore" suffix="/ 100" />
                    </div>
                  </template>
                  <template #extra>
                    <el-space direction="vertical" style="width: 100%; align-items: stretch;">
                      <el-card>
                        <template #header>分项得分</template>
                        <el-space direction="vertical" style="width: 100%">
                          <div v-for="(score, key) in evaluationResult.scores" :key="String(key)" class="score-item">
                            <span>{{ getScoreName(String(key)) }}</span>
                            <el-progress
                              :percentage="score"
                              :color="getScoreColor(score)"
                            />
                          </div>
                        </el-space>
                      </el-card>

                      <el-card v-if="evaluationResult.suggestions && evaluationResult.suggestions.length > 0">
                        <template #header>优化建议</template>
                        <ul class="suggestions-list">
                          <li v-for="(suggestion, index) in evaluationResult.suggestions" :key="index">
                            {{ suggestion }}
                          </li>
                        </ul>
                      </el-card>
                    </el-space>
                  </template>
                </el-result>
              </div>

              <div class="step-actions">
                <el-button @click="resetTraining">重新开始</el-button>
                <el-button @click="currentStep = 2">修改提示词</el-button>
                <el-button 
                  v-if="evaluationResult && evaluationResult.passed" 
                  type="success"
                  @click="showSaveDialog = true"
                >
                  保存到模板库
                </el-button>
                <el-button type="primary" @click="sendToEvaluation">
                  发送到评估系统深度分析
                </el-button>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 右侧：辅助信息 -->
      <el-col :span="8">
        <el-card class="help-card">
          <template #header>
            <span>💡 当前步骤提示</span>
          </template>
          
          <el-space direction="vertical" style="width: 100%">
            <el-alert
              v-for="(tip, index) in getCurrentStepTips()"
              :key="index"
              :title="tip"
              type="info"
              :closable="false"
            />
          </el-space>
        </el-card>

        <el-card style="margin-top: 16px">
          <template #header>训练统计</template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="尝试次数">
              {{ scenario.attempts }}
            </el-descriptions-item>
            <el-descriptions-item v-if="scenario.bestScore" label="最高得分">
              {{ scenario.bestScore }}分
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>
  </div>

  <!-- 保存到模板库对话框 -->
  <el-dialog
    v-model="showSaveDialog"
    title="保存到提示词模板库"
    width="600px"
  >
    <el-form :model="saveForm" label-width="100px">
      <el-form-item label="模板名称">
        <el-input
          v-model="saveForm.name"
          placeholder="为这个提示词取一个名字"
          maxlength="50"
        />
      </el-form-item>
      <el-form-item label="模板描述">
        <el-input
          v-model="saveForm.description"
          type="textarea"
          :rows="3"
          placeholder="简要描述这个提示词的用途"
          maxlength="200"
        />
      </el-form-item>
      <el-form-item label="分类">
        <el-select v-model="saveForm.category" placeholder="选择分类">
          <el-option label="基础提示词" value="basic" />
          <el-option label="对话提示词" value="chat" />
          <el-option label="创意写作" value="creative" />
          <el-option label="技术文档" value="technical" />
          <el-option label="营销文案" value="marketing" />
          <el-option label="教育培训" value="education" />
          <el-option label="其他" value="other" />
        </el-select>
      </el-form-item>
      <el-form-item label="标签">
        <el-select
          v-model="saveForm.tags"
          multiple
          filterable
          allow-create
          placeholder="添加标签（可多选或创建）"
        >
          <el-option
            v-for="tag in commonTags"
            :key="tag"
            :label="tag"
            :value="tag"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="showSaveDialog = false">取消</el-button>
      <el-button type="primary" @click="handleSaveToLibrary" :loading="saving">
        保存
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { Clock, ArrowRight, ArrowLeft } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

import { scenarioTrainings } from '@/data/mockTrainingData';
import { useEvaluationStore } from '@/stores/evaluation';

const router = useRouter();
const route = useRoute();
const evaluationStore = useEvaluationStore();

const scenarioId = route.params.id;
const scenario = ref(
  scenarioTrainings.find(s => s.id === scenarioId) || scenarioTrainings[0]
);

const currentStep = ref(0);
const editMode = ref('structured');
const userPrompt = ref('');
const selectedModel = ref('zhipu-glm-4');
const isGenerating = ref(false);
const generatedOutput = ref('');
const evaluationResult = ref(null);
const showSaveDialog = ref(false);
const saving = ref(false);
const saveForm = ref({
  name: '',
  description: '',
  category: 'basic',
  tags: []
});

const commonTags = [
  '基础', '对话', '创意', '技术', '营销', '教育',
  '翻译', '总结', '分析', '问答', '写作', '编程'
];

const promptStructure = ref({
  role: '',
  task: '',
  constraints: ''
});

const calculateProgress = () => {
  return (currentStep.value / 4) * 100;
};

const getDifficultyType = (difficulty) => {
  const types = {
    beginner: 'success',
    intermediate: 'warning',
    advanced: 'danger'
  };
  return types[difficulty];
};

const getDifficultyLabel = (difficulty) => {
  const labels = {
    beginner: '入门',
    intermediate: '进阶',
    advanced: '高级'
  };
  return labels[difficulty];
};

const getCurrentStepTips = () => {
  const tips = {
    0: ['仔细阅读场景描述和你的角色', '注意约束条件，这些会影响最终评分', '理解清楚再进入下一步'],
    1: ['学习优秀示例的结构', '注意提示词的完整性', '思考如何应用到自己的创作中'],
    2: ['结构化编写更有条理', '每个部分都要完整', '可以参考优秀示例的写法'],
    3: ['先选择合适的模型', '生成后仔细检查输出质量', '不满意可以修改提示词重新生成'],
    4: ['查看详细的评分和反馈', '根据建议优化你的提示词', '可以发送到评估系统进行更深入的分析']
  };
  return tips[currentStep.value] || [];
};

const nextStep = () => {
  if (currentStep.value < 4) {
    currentStep.value++;
  }
};

const prevStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--;
  }
};

const generatePromptFromStructure = () => {
  const parts = [];
  
  if (promptStructure.value.role) {
    parts.push(`# 角色\n${promptStructure.value.role}`);
  }
  
  if (promptStructure.value.task) {
    parts.push(`# 任务\n${promptStructure.value.task}`);
  }
  
  if (promptStructure.value.constraints) {
    parts.push(`# 要求\n${promptStructure.value.constraints}`);
  }
  
  userPrompt.value = parts.join('\n\n');
  editMode.value = 'free';
  ElMessage.success('已生成完整提示词');
};

const generateOutput = async () => {
  isGenerating.value = true;
  generatedOutput.value = '';
  
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  generatedOutput.value = `各位来宾，大家好！

今天，我们将共同见证一个激动人心的时刻。

【产品亮点】
这款产品凝聚了我们团队的心血，它不仅仅是一个产品，更是对未来生活方式的重新定义。

【用户价值】
我们深知用户的需求，为用户带来前所未有的体验...

【市场前景】
根据市场调研，这一领域具有巨大的增长潜力...

让我们一起，开启这个充满可能的新时代！

谢谢大家！`;
  
  scenario.value.attempts++;
  isGenerating.value = false;
  ElMessage.success('内容生成完成');
};

const regenerateOutput = () => {
  generateOutput();
};

const countMatchedKeywords = () => {
  if (!generatedOutput.value) return 0;
  const lowerOutput = generatedOutput.value.toLowerCase();
  return scenario.value.successCriteria.keywords.filter(
    keyword => lowerOutput.includes(keyword.toLowerCase())
  ).length;
};

const evaluateAndNext = () => {
  const length = generatedOutput.value.length;
  const lengthScore = scenario.value.successCriteria.length && 
                     length >= scenario.value.successCriteria.length.min && 
                     length <= scenario.value.successCriteria.length.max ? 25 : 15;
  
  const keywordCount = countMatchedKeywords();
  const keywordScore = (keywordCount / scenario.value.successCriteria.keywords.length) * 30;
  
  const structureScore = generatedOutput.value.includes('【') ? 20 : 15;
  const languageScore = Math.floor(Math.random() * 10) + 15;
  const creativityScore = Math.floor(Math.random() * 10) + 5;
  
  const totalScore = lengthScore + keywordScore + structureScore + languageScore + creativityScore;
  const passed = totalScore >= scenario.value.successCriteria.minScore;
  
  evaluationResult.value = {
    passed,
    totalScore: Math.round(totalScore),
    scores: {
      relevance: Math.round((lengthScore + keywordScore) / 55 * 100),
      structure: Math.round(structureScore / 20 * 100),
      language: Math.round(languageScore / 25 * 100),
      creativity: Math.round(creativityScore / 10 * 100)
    },
    suggestions: passed ? [] : [
      '尝试包含更多关键词以提高内容相关性',
      '注意控制文本长度在要求范围内',
      '使用更清晰的结构划分不同部分'
    ]
  };

  if (totalScore > (scenario.value.bestScore || 0)) {
    scenario.value.bestScore = Math.round(totalScore);
  }

  nextStep();
};

const getScoreName = (key) => {
  const names = {
    relevance: '内容相关性',
    structure: '结构完整性',
    language: '语言质量',
    creativity: '创新性'
  };
  return names[key] || key;
};

const getScoreColor = (score) => {
  if (score >= 80) return '#67c23a';
  if (score >= 60) return '#e6a23c';
  return '#f56c6c';
};

const resetTraining = () => {
  currentStep.value = 0;
  userPrompt.value = '';
  generatedOutput.value = '';
  evaluationResult.value = null;
  promptStructure.value = { role: '', task: '', constraints: '' };
};

const sendToEvaluation = () => {
  ElMessage.info('此功能将在评估系统完善后开放');
};

const handleSaveToLibrary = () => {
  if (!saveForm.value.name) {
    ElMessage.warning('请输入模板名称');
    return;
  }

  saving.value = true;
  try {
    // 创建模板对象
    const template = {
      id: `custom_scenario_${Date.now()}`,
      name: saveForm.value.name,
      description: saveForm.value.description || `来自场景训练: ${scenario.value.name}`,
      category: saveForm.value.category,
      content: userPrompt.value,
      generatedOutput: generatedOutput.value,
      tags: saveForm.value.tags,
      source: 'scenario',
      sourceScenarioId,
      createdAt: new Date().toISOString(),
      score: evaluationResult.value?.totalScore
    };

    // 保存到localStorage
    const saved = localStorage.getItem('custom_prompts');
    const prompts = saved ? JSON.parse(saved) : [];
    prompts.push(template);
    localStorage.setItem('custom_prompts', JSON.stringify(prompts));

    ElMessage.success('已保存到模板库！');
    showSaveDialog.value = false;
    
    // 重置表单
    saveForm.value = {
      name: '',
      description: '',
      category: 'basic',
      tags: []
    };
  } catch (error) {
    ElMessage.error('保存失败，请重试');
  } finally {
    saving.value = false;
  }
};

const goBack = () => {
  router.push('/training');
};
</script>

<style scoped>
.scenario-detail {
  padding: 24px;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 16px;
  background: white;
  border-radius: 8px;
}

.detail-content {
  margin-top: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h2 {
  margin: 0;
}

.steps-bar {
  margin: 24px 0;
}

.step-content {
  min-height: 400px;
  padding: 24px 0;
}

.step-panel h3 {
  margin-bottom: 16px;
}

.constraints-list {
  line-height: 2;
  padding-left: 24px;
}

.step-actions {
  margin-top: 32px;
  display: flex;
  justify-content: center;
  gap: 16px;
}

.example-block {
  margin: 24px 0;
}

.example-content {
  margin-top: 12px;
}

.example-section {
  margin: 12px 0;
}

.example-text {
  background: var(--el-fill-color-light);
  padding: 12px;
  border-radius: 4px;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.prompt-stats {
  margin-top: 8px;
  text-align: right;
}

.output-section {
  margin-top: 24px;
}

.output-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.output-content pre {
  background: var(--el-fill-color-light);
  padding: 16px;
  border-radius: 8px;
  white-space: pre-wrap;
  word-wrap: break-word;
  line-height: 1.8;
}

.output-analysis {
  margin-top: 16px;
}

.evaluation-result {
  margin: 24px 0;
}

.score-display {
  margin: 16px 0;
}

.score-item {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.score-item span {
  min-width: 100px;
  font-weight: 500;
}

.suggestions-list {
  line-height: 2;
  padding-left: 20px;
}

.help-card {
  margin-bottom: 16px;
}
</style>
