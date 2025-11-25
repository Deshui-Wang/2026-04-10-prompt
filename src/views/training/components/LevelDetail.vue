<template>
  <div class="level-detail">
    <!-- 进度指示器 -->
    <el-steps :active="currentStep" finish-status="success" align-center class="steps">
      <el-step title="关卡说明" />
      <el-step title="学习提示" />
      <el-step title="编写提示词" />
      <el-step title="测试验证" />
      <el-step title="完成评估" />
    </el-steps>

    <div class="step-content">
      <!-- 步骤 1: 关卡说明 -->
      <div v-if="currentStep === 0" class="step-panel">
        <h3>📖 关卡目标</h3>
        <el-alert type="info" :closable="false">
          <p style="font-size: 16px; line-height: 1.8;">{{ level.objective }}</p>
        </el-alert>

        <h3 style="margin-top: 24px;">📋 任务描述</h3>
        <p style="line-height: 1.8; color: var(--el-text-color-regular);">
          {{ level.description }}
        </p>

        <h3 style="margin-top: 24px;">✅ 测试用例</h3>
        <el-card v-for="testCase in level.testCases" :key="testCase.id" style="margin-bottom: 12px;">
          <div><strong>输入：</strong>{{ testCase.input }}</div>
          <div v-if="testCase.expectedKeywords" style="margin-top: 8px;">
            <strong>期望包含：</strong>
            <el-space wrap>
              <el-tag
                v-for="keyword in testCase.expectedKeywords"
                :key="keyword"
                size="small"
                type="success"
              >
                {{ keyword }}
              </el-tag>
            </el-space>
          </div>
          <div v-if="testCase.minLength" style="margin-top: 8px;">
            <strong>最小长度：</strong>{{ testCase.minLength }} 字符
          </div>
        </el-card>

        <div class="step-actions">
          <el-button type="primary" size="large" @click="nextStep">
            开始挑战
            <el-icon class="el-icon--right"><ArrowRight /></el-icon>
          </el-button>
        </div>
      </div>

      <!-- 步骤 2: 学习提示 -->
      <div v-if="currentStep === 1" class="step-panel">
        <h3>💡 学习提示</h3>
        <el-space direction="vertical" style="width: 100%">
          <el-alert
            v-for="(hint, index) in level.hints"
            :key="index"
            :title="`提示 ${index + 1}`"
            type="success"
            :closable="false"
            show-icon
          >
            {{ hint }}
          </el-alert>
        </el-space>

        <div class="step-actions">
          <el-button @click="prevStep">
            <el-icon class="el-icon--left"><ArrowLeft /></el-icon>
            上一步
          </el-button>
          <el-button type="primary" size="large" @click="nextStep">
            理解了，开始编写
            <el-icon class="el-icon--right"><ArrowRight /></el-icon>
          </el-button>
        </div>
      </div>

      <!-- 步骤 3: 编写提示词 -->
      <div v-if="currentStep === 2" class="step-panel">
        <h3>✍️ 编写你的提示词</h3>
        
        <el-input
          v-model="userPrompt"
          type="textarea"
          :autosize="{ minRows: 10, maxRows: 20 }"
          placeholder="请在这里编写你的提示词..."
          show-word-limit
        />

        <div class="prompt-stats">
          <el-space>
            <el-statistic title="字符数" :value="userPrompt.length" />
            <el-statistic 
              v-if="level.testCases[0]?.minLength"
              title="最小要求" 
              :value="level.testCases[0].minLength" 
            />
          </el-space>
        </div>

        <div class="quick-templates" v-if="getQuickTemplates().length > 0">
          <h4>快速模板</h4>
          <el-space wrap>
            <el-button
              v-for="template in getQuickTemplates()"
              :key="template.name"
              size="small"
              @click="insertTemplate(template.content)"
            >
              {{ template.name }}
            </el-button>
          </el-space>
        </div>

        <div class="step-actions">
          <el-button @click="prevStep">
            <el-icon class="el-icon--left"><ArrowLeft /></el-icon>
            上一步
          </el-button>
          <el-button
            type="primary"
            size="large"
            @click="nextStep"
            :disabled="!userPrompt.trim()"
          >
            测试提示词
            <el-icon class="el-icon--right"><ArrowRight /></el-icon>
          </el-button>
        </div>
      </div>

      <!-- 步骤 4: 测试验证 -->
      <div v-if="currentStep === 3" class="step-panel">
        <h3>🧪 测试你的提示词</h3>

        <el-card class="test-card">
          <template #header>
            <div class="card-header">
              <span>你的提示词</span>
              <el-button size="small" @click="currentStep = 2">修改</el-button>
            </div>
          </template>
          <pre class="prompt-display">{{ userPrompt }}</pre>
        </el-card>

        <div v-for="(testCase, index) in level.testCases" :key="testCase.id" style="margin: 20px 0;">
          <h4>测试用例 {{ index + 1 }}: {{ testCase.input }}</h4>
          
          <el-button
            type="primary"
            @click="runTest(index)"
            :loading="testingIndex === index"
            :disabled="testingIndex !== null && testingIndex !== index"
          >
            {{ testResults[index] ? '重新测试' : '运行测试' }}
          </el-button>

          <div v-if="testResults[index]" class="test-result">
            <el-card>
              <template #header>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span>生成结果</span>
                  <el-tag :type="testResults[index].passed ? 'success' : 'warning'">
                    {{ testResults[index].passed ? '✓ 通过' : '✗ 未通过' }}
                  </el-tag>
                </div>
              </template>
              <pre class="output-display">{{ testResults[index].output }}</pre>
              
              <el-divider />
              
              <div class="test-analysis">
                <el-descriptions :column="2" border size="small">
                  <el-descriptions-item label="字符数">
                    {{ testResults[index].output.length }}
                    <el-tag
                      v-if="testCase.minLength && testResults[index].output.length < testCase.minLength"
                      type="warning"
                      size="small"
                      style="margin-left: 8px"
                    >
                      不足
                    </el-tag>
                    <el-tag
                      v-else
                      type="success"
                      size="small"
                      style="margin-left: 8px"
                    >
                      合格
                    </el-tag>
                  </el-descriptions-item>
                  <el-descriptions-item label="关键词">
                    {{ testResults[index].keywordCount }} / {{ testCase.expectedKeywords?.length || 0 }}
                    <el-tag
                      :type="testResults[index].keywordCount === testCase.expectedKeywords?.length ? 'success' : 'warning'"
                      size="small"
                      style="margin-left: 8px"
                    >
                      {{ testResults[index].keywordCount === testCase.expectedKeywords?.length ? '完整' : '部分' }}
                    </el-tag>
                  </el-descriptions-item>
                </el-descriptions>
              </div>
            </el-card>
          </div>
        </div>

        <div class="step-actions">
          <el-button @click="prevStep">
            <el-icon class="el-icon--left"><ArrowLeft /></el-icon>
            修改提示词
          </el-button>
          <el-button
            type="primary"
            size="large"
            @click="submitEvaluation"
            :disabled="!allTestsRun()"
          >
            提交评估
            <el-icon class="el-icon--right"><ArrowRight /></el-icon>
          </el-button>
        </div>
      </div>

      <!-- 步骤 5: 完成评估 -->
      <div v-if="currentStep === 4" class="step-panel">
        <el-result
          :icon="finalResult.stars >= 2 ? 'success' : 'warning'"
          :title="getResultTitle()"
          :sub-title="getResultSubtitle()"
        >
          <template #extra>
            <div class="final-score">
              <el-rate
                v-model="finalResult.stars"
                disabled
                show-score
                :texts="['需要改进', '及格', '良好', '优秀', '完美']"
              />
            </div>

            <el-card style="margin-top: 24px; text-align: left;">
              <template #header>
                <span>详细评分</span>
              </template>
              
              <el-space direction="vertical" style="width: 100%">
                <div class="score-item">
                  <span>完成度</span>
                  <el-progress :percentage="finalResult.completeness" />
                </div>
                <div class="score-item">
                  <span>准确性</span>
                  <el-progress :percentage="finalResult.accuracy" />
                </div>
                <div class="score-item">
                  <span>质量</span>
                  <el-progress :percentage="finalResult.quality" />
                </div>
              </el-space>
            </el-card>

            <div class="result-actions" style="margin-top: 24px;">
              <el-button @click="retryLevel" size="large">
                <el-icon><RefreshLeft /></el-icon>
                重新挑战
              </el-button>
              <el-button
                type="primary"
                size="large"
                @click="completeLevel"
                :disabled="finalResult.stars < 1"
              >
                <el-icon><CircleCheck /></el-icon>
                完成关卡
              </el-button>
            </div>
          </template>
        </el-result>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { ArrowRight, ArrowLeft, RefreshLeft, CircleCheck } from '@element-plus/icons-vue';


const props = defineProps({
  level: Object
});

const emit = defineEmits(['close', 'start']);

const currentStep = ref(0);
const userPrompt = ref('');
const testingIndex = ref(null);
const testResults = ref([]);
const finalResult = ref({
  stars: 0,
  completeness: 0,
  accuracy: 0,
  quality: 0
});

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

const getQuickTemplates = () => {
  // 根据关卡提供快速模板
  const templates = [];
  
  if (props.level.levelNumber === 1) {
    templates.push({
      name: '角色定义',
      content: '你是...'
    });
    templates.push({
      name: '任务描述',
      content: '\n\n# 任务\n请...'
    });
  }
  
  return templates;
};

const insertTemplate = (content) => {
  userPrompt.value += content;
  ElMessage.success('模板已插入');
};

const runTest = async (index) => {
  testingIndex.value = index;
  
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  const testCase = props.level.testCases[index];
  
  // 模拟AI生成输出
  const mockOutput = generateMockOutput(testCase.input, userPrompt.value);
  
  // 检查关键词
  const keywords = testCase.expectedKeywords || [];
  const keywordCount = keywords.filter(kw => 
    mockOutput.toLowerCase().includes(kw.toLowerCase())
  ).length;
  
  // 检查长度
  const lengthValid = !testCase.minLength || mockOutput.length >= testCase.minLength;
  
  const passed = keywordCount === keywords.length && lengthValid;
  
  testResults.value[index] = {
    output,
    passed,
    keywordCount,
    lengthValid
  };
  
  testingIndex.value = null;
  ElMessage.success('测试完成');
};

const generateMockOutput = (input, prompt) => {
  // 根据提示词生成模拟输出
  const hasRole = prompt.includes('你是') || prompt.includes('角色');
  const hasTask = prompt.includes('任务') || prompt.includes('请');
  const hasConstraints = prompt.includes('要求') || prompt.includes('格式');
  
  let output = '';
  
  if (props.level.levelNumber === 1) {
    // 关卡1: 认识提示词
    output = `关于${input}的介绍：\n\n`;
    if (hasRole) {
      output += `作为专业人士，`;
    }
    output += `${input}具有多项创新功能和独特特点。它为用户带来了便捷的使用体验，满足了现代生活的多样化需求。`;
    
  } else if (props.level.levelNumber === 2) {
    // 关卡2: 角色设定
    output = '';
    if (hasRole) {
      output += `作为专业的${input}专家，我将为您提供详细的分析和建议。\n\n`;
    } else {
      output += `关于${input}：\n\n`;
    }
    output += `这是一个重要的话题，需要从多个角度进行考虑...`;
    
  } else {
    // 其他关卡
    output = `基于您的提示词，关于"${input}"的回答：\n\n`;
    if (hasRole) output += `[包含角色设定]\n`;
    if (hasTask) output += `[明确任务描述]\n`;
    if (hasConstraints) output += `[符合约束要求]\n`;
    output += `\n具体内容根据您的提示词生成...`;
  }
  
  return output;
};

const allTestsRun = () => {
  return testResults.value.length === props.level.testCases.length &&
         testResults.value.every(r => r !== undefined);
};

const submitEvaluation = () => {
  // 计算最终得分
  const passedTests = testResults.value.filter(r => r.passed).length;
  const totalTests = props.level.testCases.length;
  
  const completeness = Math.round((passedTests / totalTests) * 100);
  
  // 检查提示词质量
  const hasRole = userPrompt.value.includes('你是') || userPrompt.value.includes('角色');
  const hasTask = userPrompt.value.length > 50;
  const hasStructure = userPrompt.value.includes('\n');
  
  let qualityPoints = 0;
  if (hasRole) qualityPoints += 33;
  if (hasTask) qualityPoints += 33;
  if (hasStructure) qualityPoints += 34;
  
  const accuracy = Math.round((testResults.value.reduce((sum, r) => 
    sum + (r.keywordCount / (props.level.testCases[0].expectedKeywords?.length || 1)), 0
  ) / totalTests) * 100);
  
  // 计算星级
  const avgScore = (completeness + accuracy + qualityPoints) / 3;
  let stars = 1;
  if (avgScore >= 95) stars = 3;
  else if (avgScore >= 85) stars = 2.5;
  else if (avgScore >= 75) stars = 2;
  else if (avgScore >= 60) stars = 1.5;
  
  finalResult.value = {
    stars: Math.floor(stars),
    completeness,
    accuracy,
    quality: qualityPoints
  };
  
  nextStep();
};

const getResultTitle = () => {
  if (finalResult.value.stars >= 3) return '🎉 完美通关！';
  if (finalResult.value.stars >= 2) return '✅ 挑战成功！';
  if (finalResult.value.stars >= 1) return '✓ 通过关卡';
  return '需要改进';
};

const getResultSubtitle = () => {
  if (finalResult.value.stars >= 3) return '你的提示词非常出色！';
  if (finalResult.value.stars >= 2) return '很好！继续保持';
  if (finalResult.value.stars >= 1) return '及格了，但还有提升空间';
  return '再试一次，你可以做得更好';
};

const retryLevel = () => {
  currentStep.value = 0;
  userPrompt.value = '';
  testResults.value = [];
  finalResult.value = {
    stars: 0,
    completeness: 0,
    accuracy: 0,
    quality: 0
  };
};

const completeLevel = () => {
  emit('complete', {
    stars: finalResult.value.stars,
    prompt: userPrompt.value,
    testResults: testResults.value
  });
  ElMessage.success('关卡完成！');
};
</script>

<style scoped>
.level-detail {
  padding: 20px 0;
}

.steps {
  margin-bottom: 32px;
}

.step-content {
  min-height: 400px;
}

.step-panel h3 {
  margin: 24px 0 16px 0;
  font-size: 18px;
  font-weight: 600;
}

.step-panel h4 {
  margin: 16px 0 12px 0;
  font-size: 16px;
  font-weight: 500;
}

.step-actions {
  margin-top: 32px;
  display: flex;
  justify-content: center;
  gap: 16px;
}

.prompt-stats {
  margin-top: 16px;
  padding: 16px;
  background: var(--el-fill-color-light);
  border-radius: 8px;
}

.quick-templates {
  margin-top: 20px;
  padding: 16px;
  background: var(--el-fill-color-lighter);
  border-radius: 8px;
}

.quick-templates h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
}

.test-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.prompt-display,
.output-display {
  background: var(--el-fill-color-light);
  padding: 16px;
  border-radius: 8px;
  white-space: pre-wrap;
  word-wrap: break-word;
  line-height: 1.6;
  margin: 0;
}

.test-result {
  margin-top: 16px;
}

.test-analysis {
  margin-top: 12px;
}

.final-score {
  margin: 24px 0;
}

.score-item {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 12px;
}

.score-item span {
  min-width: 80px;
  font-weight: 500;
}

.result-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}
</style>
