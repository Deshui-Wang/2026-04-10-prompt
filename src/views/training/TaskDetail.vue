<template>
  <div class="task-detail" v-if="task">
    <el-page-header @back="handleBack" :title="task.title">
      <template #content>
        <div class="header-content">
          <el-tag :type="difficultyType">{{ difficultyLabel }}</el-tag>
          <el-tag type="info">{{ categoryLabel }}</el-tag>
          <span class="time">预计 {{ task.estimatedTime }} 分钟</span>
        </div>
      </template>
    </el-page-header>

    <!-- 训练闭环工具栏 -->
    <TrainingToolbar 
      v-if="isStarted"
      :task-name="task.title"
      :current-prompt="userPrompt"
      :task-id="task.id"
      @navigate="handleToolbarNavigate"
    />

    <el-row :gutter="24" class="main-content">
      <el-col :lg="16" :md="24">
        <el-card class="task-info">
          <template #header>
            <div class="card-header">
              <span>任务说明</span>
              <el-button 
                v-if="!isStarted" 
                type="primary" 
                @click="handleStart"
              >
                开始任务
              </el-button>
              <el-tag v-else :type="statusType">{{ statusLabel }}</el-tag>
            </div>
          </template>

          <div class="description">
            <h3>任务描述</h3>
            <p>{{ task.description }}</p>
          </div>

          <div class="objectives">
            <h3>学习目标</h3>
            <ul>
              <li v-for="(obj, idx) in task.objectives" :key="idx">{{ obj }}</li>
            </ul>
          </div>

          <div class="instructions">
            <h3>任务要求</h3>
            <pre>{{ task.instructions }}</pre>
          </div>

          <div class="hints" v-if="showHints">
            <h3>💡 提示</h3>
            <el-collapse>
              <el-collapse-item 
                v-for="(hint, idx) in task.hints" 
                :key="idx"
                :title="`提示 ${idx + 1}`"
              >
                {{ hint }}
              </el-collapse-item>
            </el-collapse>
          </div>

          <div class="actions">
            <el-button @click="showHints = !showHints">
              {{ showHints ? '隐藏' : '显示' }}提示
            </el-button>
          </div>
        </el-card>

        <!-- 任务执行区 -->
        <el-card v-if="isStarted" class="task-execution">
          <template #header>
            <span>提示词编写</span>
          </template>

          <el-input
            v-model="userPrompt"
            type="textarea"
            :rows="12"
            placeholder="在此编写你的提示词..."
            :disabled="isCompleted"
          />

          <div class="execution-actions">
            <el-button 
              type="primary" 
              @click="handleSubmit"
              :loading="submitting"
              :disabled="!userPrompt || isCompleted"
            >
              提交评估
            </el-button>
            <el-button 
              @click="handleTest"
              :disabled="!userPrompt || submitting"
            >
              测试运行
            </el-button>
            <el-button 
              v-if="isCompleted"
              @click="handleReset"
            >
              重新尝试
            </el-button>
            <el-button 
              v-if="isCompleted && userPrompt"
              type="success"
              @click="showSaveDialog = true"
            >
              保存到模板库
            </el-button>
          </div>

          <!-- 评估结果 -->
          <el-alert
            v-if="evaluationResult"
            :title="evaluationResult.passed ? '恭喜通过！' : '继续加油！'"
            :type="evaluationResult.passed ? 'success' : 'warning'"
            :closable="false"
            class="evaluation-result"
          >
            <pre>{{ evaluationResult.feedback }}</pre>
          </el-alert>
        </el-card>
      </el-col>

      <el-col :lg="8" :md="24">
        <el-card>
          <template #header>
            <span>任务信息</span>
          </template>

          <el-descriptions :column="1" border>
            <el-descriptions-item label="难度">
              <el-tag :type="difficultyType">{{ difficultyLabel }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="分类">
              {{ categoryLabel }}
            </el-descriptions-item>
            <el-descriptions-item label="预计时间">
              {{ task.estimatedTime }} 分钟
            </el-descriptions-item>
            <el-descriptions-item label="尝试次数" v-if="progress">
              {{ progress.attempts }} 次
            </el-descriptions-item>
            <el-descriptions-item label="当前得分" v-if="progress && progress.score">
              {{ progress.score }} 分
            </el-descriptions-item>
          </el-descriptions>

          <div class="tags">
            <h4>标签</h4>
            <el-tag 
              v-for="tag in task.tags" 
              :key="tag" 
              size="small"
              effect="plain"
              class="tag-item"
            >
              {{ tag }}
            </el-tag>
          </div>

          <div class="prerequisite" v-if="task.prerequisite && task.prerequisite.length">
            <h4>前置任务</h4>
            <el-tag 
              v-for="preId in task.prerequisite" 
              :key="preId"
              size="small"
              type="info"
              class="tag-item"
            >
              {{ preId }}
            </el-tag>
          </div>
        </el-card>

        <el-card class="progress-card">
          <template #header>
            <span>我的进度</span>
          </template>
          <el-statistic title="已完成任务" :value="completedCount" />
          <el-statistic title="平均分数" :value="averageScore" suffix="分" />
        </el-card>
      </el-col>
    </el-row>
  </div>
  <el-empty v-else description="任务不存在" />

  <!-- 测试运行对话框 -->
  <el-dialog
    v-model="showTestDialog"
    title="测试运行"
    width="800px"
    :close-on-click-modal="false"
  >
    <div class="test-dialog-content">
      <!-- 模型选择 -->
      <el-form label-width="80px">
        <el-form-item label="选择模型">
          <el-select v-model="selectedTestModel" style="width: 100%">
            <el-option
              v-for="model in testModels"
              :key="model.value"
              :label="model.label"
              :value="model.value"
            />
          </el-select>
        </el-form-item>
      </el-form>

      <!-- 输入提示词预览 -->
      <div class="test-section">
        <h4>输入提示词</h4>
        <div class="test-input-preview">
          <pre>{{ userPrompt }}</pre>
        </div>
      </div>

      <!-- 生成结果 -->
      <div v-if="testResult" class="test-section">
        <h4>生成结果</h4>
        <div class="test-output">
          <div class="test-meta">
            <el-tag size="small" type="info">{{ testResult.model }}</el-tag>
            <el-tag size="small">{{ testResult.timestamp }}</el-tag>
            <el-button size="small" text @click="copyTestOutput">
              <el-icon><CopyDocument /></el-icon>
              复制
            </el-button>
          </div>
          <div class="test-output-content">
            <pre>{{ testResult.output }}</pre>
          </div>
        </div>
      </div>

      <!-- 加载中 -->
      <div v-if="testing" class="test-loading">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>正在生成中，请稍候...</span>
      </div>

      <!-- 提示信息 -->
      <el-alert
        v-if="!testResult && !testing"
        type="info"
        :closable="false"
        style="margin-top: 16px"
      >
        <template #title>
          <div style="font-size: 14px">
            💡 测试说明
          </div>
        </template>
        <ul style="margin: 8px 0; padding-left: 20px; font-size: 13px">
          <li>当前为模拟测试，将生成示例输出</li>
          <li>实际调用AI模型功能开发中</li>
          <li>可以通过测试验证提示词的效果</li>
        </ul>
      </el-alert>
    </div>

    <template #footer>
      <el-button @click="showTestDialog = false">关闭</el-button>
      <el-button 
        type="primary" 
        @click="runTest" 
        :loading="testing"
        :disabled="!userPrompt.trim()"
      >
        {{ testing ? '生成中...' : '开始测试' }}
      </el-button>
    </template>
  </el-dialog>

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
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import TrainingToolbar from './components/TrainingToolbar.vue';
import { Loading, CopyDocument } from '@element-plus/icons-vue';
import { useTrainingStore } from '@/stores/training';
import { getTaskById } from '@/data/mockTasks';

const route = useRoute();
const router = useRouter();
const trainingStore = useTrainingStore();

const taskId = route.params.id;
const task = ref(getTaskById(taskId));
const progress = computed(() => trainingStore.getTaskProgress(taskId));
const completedCount = computed(() => trainingStore.getCompletedTasksCount());
const averageScore = computed(() => trainingStore.getAverageScore());

const showHints = ref(false);
const userPrompt = ref('');
const submitting = ref(false);
const evaluationResult = ref(null);
const showSaveDialog = ref(false);
const saving = ref(false);
const saveForm = ref({
  name: '',
  description: '',
  category: 'basic',
  tags: []
});

const showTestDialog = ref(false);
const testing = ref(false);
const testResult = ref(null);
const selectedTestModel = ref('gpt-3.5-turbo');

const commonTags = [
  '基础', '对话', '创意', '技术', '营销', '教育',
  '翻译', '总结', '分析', '问答', '写作', '编程'
];

const testModels = [
  { label: 'GPT-3.5 Turbo', value: 'gpt-3.5-turbo' },
  { label: 'GPT-4', value: 'gpt-4' },
  { label: '智谱 GLM-4', value: 'zhipu-glm-4' },
  { label: '文心 ERNIE', value: 'wenxin-ernie' },
  { label: 'Kimi', value: 'kimi' },
  { label: '豆包 Doubao', value: 'doubao' }
];

const isStarted = computed(() => progress.value && progress.value.status !== 'not_started');
const isCompleted = computed(() => progress.value?.status === 'completed');

const difficultyType = computed(() => {
  const map = { beginner: 'success', intermediate: 'warning', advanced: 'danger' };
  return map[task.value?.difficulty || 'beginner'];
});

const difficultyLabel = computed(() => {
  const map = { beginner: '入门', intermediate: '进阶', advanced: '高级' };
  return map[task.value?.difficulty || 'beginner'];
});

const categoryLabel = computed(() => {
  const map = { 
    foundation: '基础', 
    chat: '对话', 
    fewshot: '少样本学习', 
    advanced: '高级' 
  };
  return map[task.value?.category || 'foundation'];
});

const statusType = computed(() => {
  const map = { 
    not_started: 'info', 
    in_progress: 'warning', 
    completed: 'success', 
    failed: 'danger' 
  };
  return map[progress.value?.status || 'not_started'];
});

const statusLabel = computed(() => {
  const map = { 
    not_started: '未开始', 
    in_progress: '进行中', 
    completed: '已完成', 
    failed: '未通过' 
  };
  return map[progress.value?.status || 'not_started'];
});

const handleBack = () => {
  router.push('/training');
};

// 处理工具栏导航事件
const handleToolbarNavigate = (destination) => {
  console.log(`Navigating to ${destination}`);
  // 保存当前进度
  if (userPrompt.value) {
    sessionStorage.setItem(`task_${taskId}_prompt`, userPrompt.value);
  }
};

const handleStart = () => {
  trainingStore.startTask(taskId);
  ElMessage.success('任务已开始，请编写提示词');
};

const handleTest = () => {
  if (!userPrompt.value.trim()) {
    ElMessage.warning('请先编写提示词');
    return;
  }
  showTestDialog.value = true;
};

const runTest = async () => {
  if (!userPrompt.value.trim()) {
    ElMessage.warning('请先编写提示词');
    return;
  }

  testing.value = true;
  testResult.value = null;

  try {
    // 模拟AI生成，延迟2-3秒
    await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 1000));

    // 模拟生成结果（根据任务类型生成不同内容）
    const mockOutputs = generateMockOutput(task.value, userPrompt.value);
    
    testResult.value = {
      input: userPrompt.value,
      output,
      model: selectedTestModel.value,
      timestamp: new Date().toLocaleString('zh-CN')
    };

    ElMessage.success('测试生成完成！');
  } catch (error) {
    ElMessage.error('测试失败，请重试');
  } finally {
    testing.value = false;
  }
};

const generateMockOutput = (task, prompt)=> {
  if (!task) return '测试生成结果示例...';

  // 根据任务类型生成不同的模拟输出
  if (task.category === 'foundation') {
    return `作为一名专业的产品文案撰写者，我很乐意为您的智能手表创作宣传文案。

【产品亮点】
这款智能手表集先进科技与时尚设计于一身，配备全天候健康监测功能，实时追踪心率、血氧和睡眠质量，守护您的健康。精致的外观设计，多款表带可选，轻松搭配任何场合。

【核心优势】
- 7天24小时健康监测
- 50米防水设计
- 7天超长续航
- 智能通知提醒

让科技成为您生活的得力助手！`;
  } else if (task.category === 'chat') {
    return `尊敬的客户，您好！

非常感谢您联系我们。关于您的退货申请，我已经收到并开始处理。

首先，请允许我确认一下您的订单信息：
- 订单编号：...
- 购买日期：...
- 产品名称：...

根据我们的退货政策，自购买之日起30天内，如果产品未使用且包装完好，您可以申请无理由退货。

请告诉我您的退货原因，这将帮助我们更好地为您服务。`;
  } else if (task.category === 'fewshot') {
    return `示例1：
输入：智能手机
输出：这款智能手机配备先进的处理器...

示例2：
输入：无线耳机
输出：这款无线耳机采用主动降噪技术...

现在，根据你的输入：
${prompt.includes('智能') ? '这款产品集成了多项智能功能...' : '该产品的核心特点包括...'}`;
  } else {
    return `基于您的提示词，我生成了以下内容：

${prompt.substring(0, 50)}...

[模拟AI生成的内容]
这是一个示例输出，展示了AI根据您的提示词生成的结果。实际使用时，这里将是真实的AI响应。

如果结果不符合预期，请尝试优化您的提示词，添加更多细节和约束条件。`;
  }
};

const copyTestOutput = () => {
  if (testResult.value?.output) {
    navigator.clipboard.writeText(testResult.value.output);
    ElMessage.success('已复制到剪贴板');
  }
};

const handleSubmit = async () => {
  if (!task.value) return;
  
  submitting.value = true;
  try {
    // 提交评估
    const result = await trainingStore.evaluatePrompt(task.value, userPrompt.value);
    evaluationResult.value = result;
    
    if (result.passed) {
      // 计算星级（基于分数）
      let stars = 1;
      if (result.score >= 90) stars = 3;
      else if (result.score >= 75) stars = 2;
      
      trainingStore.completeTask(taskId, result.score, result.feedback);
      
      // 保存星级到进度
      const progressData = localStorage.getItem('taskProgress') || '{}';
      const allProgress = JSON.parse(progressData);
      allProgress[taskId] = {
        ...allProgress[taskId],
        stars,
        bestScore: Math.max(allProgress[taskId]?.bestScore || 0, result.score)
      };
      localStorage.setItem('taskProgress', JSON.stringify(allProgress));
      
      ElMessage.success(`恭喜通过！得分 ${result.score} 分，获得 ${stars} 颗星`);
      
      // 如果是从关卡模式进入，延迟后返回关卡模式并显示完成动画
      const mode = route.query.mode;
      if (mode === 'level') {
        setTimeout(() => {
          const chainId = route.query.chainId;
          router.push({
            path: `/training/level/${chainId}`,
            query: {
              completedLevel,
              stars: stars.toString()
            }
          });
        }, 1500);
      }
    } else {
      trainingStore.failTask(taskId, result.feedback);
      ElMessage.warning(`未通过，得分 ${result.score} 分，请查看反馈后重试`);
    }
  } finally {
    submitting.value = false;
  }
};

const handleReset = () => {
  userPrompt.value = '';
  evaluationResult.value = null;
  trainingStore.resetTask(taskId);
  ElMessage.info('已重置任务，可以重新开始');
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
      id: `custom_${Date.now()}`,
      name: saveForm.value.name,
      description: saveForm.value.description || '来自训练任务的提示词',
      category: saveForm.value.category,
      content: userPrompt.value,
      tags: saveForm.value.tags,
      source: 'training',
      sourceTaskId,
      createdAt: new Date().toISOString(),
      score: evaluationResult.value?.score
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

onMounted(() => {
  if (progress.value && progress.value.userPrompt) {
    userPrompt.value = progress.value.userPrompt;
  }
  
  // 初始化保存表单
  if (task.value) {
    saveForm.value.name = `${task.value.title} - 我的方案`;
    saveForm.value.tags = task.value.tags.slice(0, 3);
  }
});
</script>

<style scoped>
.task-detail {
  padding: 24px;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.main-content {
  margin-top: 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.task-info h3 {
  margin-top: 24px;
  margin-bottom: 12px;
  color: var(--el-color-primary);
}

.description p {
  line-height: 1.8;
  color: var(--el-text-color-regular);
}

.objectives ul {
  padding-left: 20px;
}

.objectives li {
  margin: 8px 0;
  line-height: 1.6;
}

.instructions pre {
  background: var(--el-fill-color-light);
  padding: 16px;
  border-radius: 4px;
  white-space: pre-wrap;
  line-height: 1.6;
}

.hints {
  margin-top: 24px;
}

.actions {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--el-border-color-light);
}

.task-execution {
  margin-top: 16px;
}

.execution-actions {
  margin-top: 16px;
  display: flex;
  gap: 12px;
}

.evaluation-result {
  margin-top: 16px;
}

.evaluation-result pre {
  white-space: pre-wrap;
  margin-top: 12px;
  line-height: 1.6;
}

.tags, .prerequisite {
  margin-top: 16px;
}

.tags h4, .prerequisite h4 {
  margin-bottom: 8px;
}

.tag-item {
  margin: 4px;
}

.progress-card {
  margin-top: 16px;
}

.time {
  color: var(--el-text-color-secondary);
  font-size: 14px;
}

/* 测试对话框样式 */
.test-dialog-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.test-section h4 {
  margin: 0 0 12px;
  color: var(--el-color-primary);
  font-size: 15px;
  font-weight: 500;
}

.test-input-preview {
  background: var(--el-fill-color-light);
  border-radius: 4px;
  padding: 12px;
  max-height: 200px;
  overflow-y: auto;
}

.test-input-preview pre {
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
  font-size: 13px;
  line-height: 1.6;
}

.test-output {
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  overflow: hidden;
}

.test-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: var(--el-fill-color-lighter);
  border-bottom: 1px solid var(--el-border-color);
}

.test-output-content {
  padding: 16px;
  background: white;
  max-height: 400px;
  overflow-y: auto;
}

.test-output-content pre {
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
  line-height: 1.8;
  font-size: 14px;
}

.test-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  gap: 12px;
  color: var(--el-color-primary);
}

.test-loading .el-icon {
  font-size: 32px;
}

.test-loading span {
  font-size: 14px;
}
</style>
