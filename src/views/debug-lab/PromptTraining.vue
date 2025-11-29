<template>
  <div class="prompt-training-lab">
    <div class="page-header">
      <div class="title-group">
        <p class="eyebrow">Prompt Training Platform</p>
        <h1>提示词训练台</h1>
        <p class="intro">
          根据系统提供的真实挑战重写提示词，提升表达的清晰度、指令性与评估意识。
        </p>
      </div>
      <div class="header-actions">
        <div class="metrics-summary">
          <div class="metric-card">
            <p>平均分</p>
            <strong>{{ metrics.avgScore }}</strong>
          </div>
        </div>
        <el-button type="primary" class="record-link" @click="viewTrainingRecords"
          >训练记录</el-button
        >
        <el-button type="primary">存入提示库</el-button>
      </div>
    </div>

    <div class="training-layout">
      <section class="panel challenge-panel">
        <div class="panel-header challenge-header">
          <div>
            <p class="panel-caption">题目信息</p>
            <h3>查看当前训练挑战</h3>
          </div>
        </div>

        <div class="challenge-details">
          <div class="challenge-header-top">
            <p class="challenge-title">{{ currentChallenge.title }}</p>
            <el-button
              size="small"
              type="primary"
              class="change-challenge-btn"
              @click="handleChangeChallenge"
              >换一题</el-button
            >
          </div>
          <div class="challenge-tags">
            <el-tag :type="currentChallenge.difficultyTag" effect="plain">{{ currentChallenge.difficulty }}</el-tag>
            <el-tag effect="plain">{{ currentModality }}</el-tag>
            <el-tag size="small" type="info" effect="plain">{{ currentChallenge.mode }}</el-tag>
          </div>
          <p class="challenge-description">{{ currentLearningFocus }}</p>
          <div class="challenge-prompt">
            <div class="prompt-label">题目提示词</div>
            <p>{{ currentPrompt }}</p>
          </div>
        </div>

      </section>

      <section class="panel draft-panel">
        <div class="panel-header">
          <div>
            <p class="panel-caption">我的修正</p>
            <h3>重新编写提示词</h3>
          </div>
          <el-tag type="success" effect="plain">允许多次提交</el-tag>
        </div>

        <div class="issue-tags-section">
          <p class="panel-caption">问题标签</p>
          <div class="issue-tags">
            <div
              v-for="tag in issueTags"
              :key="tag.label"
              class="issue-tag-item"
            >
              <div class="issue-tag-header">
                <el-checkbox
                  v-model="selectedTags"
                  :label="tag.label"
                  @change="handleTagCheckChange(tag.label)"
                >
                  <span class="tag-label">{{ tag.label }}</span>
                </el-checkbox>
              </div>
              <div
                v-if="selectedTags.includes(tag.label)"
                class="issue-tag-input-wrapper"
              >
                <el-input
                  v-model="tagNotes[tag.label]"
                  type="textarea"
                  :rows="2"
                  :placeholder="`请输入${tag.label}相关的问题描述`"
                  class="issue-tag-input"
                />
              </div>
            </div>
          </div>
          <p class="tag-tip">勾选标签后输入具体问题，作为评估依据。</p>
        </div>

        <el-input
          v-model="userPrompt"
          type="textarea"
          :rows="10"
          placeholder="在这里编写你修正后的提示词..."
          class="prompt-editor"
        />

        <div class="submit-actions">
          <span class="submit-hint">完成标签选择后再提交，可获得 AI 评分与建议</span>
          <el-button
            type="primary"
            size="large"
            class="submit-btn"
            :disabled="!canSubmit"
            @click="handleSubmit"
            >提交评分</el-button
          >
        </div>
      </section>

      <section class="panel evaluation-panel">
        <div v-if="aiResult" class="score-card">
          <div class="score-result">
            <div class="score-value">{{ aiResult.score }}</div>
            <div>
              <div class="score-heading">
                <p class="panel-caption">AI评分</p>
                <div class="score-tabs">
                  <button
                    type="button"
                    class="score-tab"
                    :class="{ active: activeScoreTab === 'score' }"
                    @click="activeScoreTab = 'score'"
                  >
                    AI评分
                  </button>
                  <button
                    type="button"
                    class="score-tab"
                    :class="{ active: activeScoreTab === 'response' }"
                    @click="activeScoreTab = 'response'"
                  >
                    生成回答
                  </button>
                </div>
              </div>
              <h3>{{ aiResult.comment }}</h3>
              <p class="score-detail">{{ aiResult.feedback }}</p>
            </div>
          </div>

          <template v-if="activeScoreTab === 'score'">
            <div class="insight-grid">
              <div class="insight-block">
                <div class="insight-title">
                  <span>优化提示</span>
                  <el-tag size="small" type="info">行动建议</el-tag>
                </div>
                <p>{{ aiResult.optimization.description }}</p>
                <ul>
                  <li v-for="point in aiResult.optimization.points" :key="point">{{ point }}</li>
                </ul>
              </div>
              <div class="insight-block">
                <div class="insight-title">
                  <span>问题原因</span>
                  <el-tag size="small" type="warning">系统点评</el-tag>
                </div>
                <p>{{ aiResult.problemReason }}</p>
              </div>
            </div>

            <div class="reference-block">
              <div class="reference-title">
                <span>参考答案</span>
                <el-tag size="small" type="success">示例</el-tag>
              </div>
              <p>{{ aiResult.referenceAnswer }}</p>
              <div class="user-vs-reference">
                <div>
                  <p class="user-label">我的修正</p>
                  <p class="user-content">{{ userPrompt }}</p>
                </div>
              </div>
            </div>
          </template>

          <div v-else>
            <div class="model-selector-wrapper">
              <p class="panel-caption">生成模型</p>
              <el-dropdown trigger="click" class="model-selector-dropdown">
                <div class="model-selector">
                  <div class="model-avatar">{{ selectedModelsMeta[0]?.badge || 'DS' }}</div>
                  <div class="model-info">
                    <p class="model-name">
                      <template v-if="selectedModelsMeta.length === 0">请选择模型</template>
                      <template v-else-if="selectedModelsMeta.length === 1">{{ selectedModelsMeta[0].label }}</template>
                      <template v-else>{{ selectedModelsMeta[0].label }} 等 {{ selectedModelsMeta.length }} 个模型</template>
                    </p>
                    <p class="model-subtitle">
                      <template v-if="selectedModelsMeta.length === 0">点击选择模型</template>
                      <template v-else>{{ selectedModelsMeta[0].description }}</template>
                    </p>
                  </div>
                  <el-icon class="model-caret">
                    <CaretBottom />
                  </el-icon>
                </div>
                <template #dropdown>
                  <el-dropdown-menu class="model-dropdown">
                    <el-dropdown-item
                      v-for="model in modelOptions"
                      :key="model.value"
                      :class="{ 'is-active': selectedModels.includes(model.value) }"
                      @click="toggleModelSelection(model.value)"
                    >
                      <div class="model-option">
                        <div class="model-option-avatar">{{ model.badge }}</div>
                        <div>
                          <p class="model-option-name">{{ model.label }}</p>
                          <p class="model-option-desc">{{ model.description }}</p>
                        </div>
                      </div>
                      <el-icon v-if="selectedModels.includes(model.value)" class="model-check-icon">
                        <Check />
                      </el-icon>
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>

            <div class="response-panel">
              <div v-if="selectedModels.length === 0" class="no-model-selected">
                <p>请先选择至少一个模型</p>
              </div>
              <div
                v-for="modelValue in selectedModels"
                :key="modelValue"
                class="model-response-group"
              >
                <div class="model-group-header">
                  <div class="model-group-info">
                    <p class="model-group-name">{{ modelOptions.find(m => m.value === modelValue)?.label || '' }}</p>
                  </div>
                </div>
                <div class="response-block">
                  <div class="response-title">
                    <span>参考答案 · 回答</span>
                    <el-tag size="small" type="success">参考</el-tag>
                  </div>
                  <p>{{ aiResult ? modelizeText(aiResult.referenceResponse, 'reference', modelValue) : '' }}</p>
                </div>
                <div class="response-block">
                  <div class="response-title">
                    <span>我的修正 · 回答</span>
                    <el-tag size="small" type="primary">我的</el-tag>
                  </div>
                  <p>{{ aiResult ? modelizeText(aiResult.userResponse, 'user', modelValue) : '' }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="score-card score-placeholder">
          <div class="panel-header">
            <div>
              <p class="panel-caption">AI评分</p>
              <h3>完成提交后自动生成</h3>
            </div>
          </div>
          <div class="score-placeholder-content">
            <el-icon class="score-icon">
              <DocumentAdd />
            </el-icon>
            <p>请先选择题目标签并提交修正</p>
          </div>
        </div>

      </section>
    </div>

    <el-dialog
      v-model="showRecordsDialog"
      width="520px"
      align-center
      class="records-dialog"
      :show-close="false"
    >
      <template #header>
        <div class="history-header">
          <div>
            <p class="panel-caption">我的记录</p>
            <h3>最近 7 天</h3>
          </div>
          <span class="history-count">{{ records.length }} 次</span>
        </div>
      </template>

      <div class="record-list">
        <div v-for="record in records" :key="record.time" class="record-item">
          <div class="record-score">{{ record.score }}分</div>
          <div class="record-detail">
            <p>{{ record.title }}</p>
            <el-tag size="small" :type="record.tagType">{{ record.tag }}</el-tag>
          </div>
          <span class="record-time">{{ record.time }}</span>
        </div>
      </div>

      <template #footer>
        <el-button class="records-close-btn" @click="showRecordsDialog = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, ref, watch, onMounted } from 'vue';
import { DocumentAdd, CaretBottom, Check } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { qstApi } from '@/api';

const curQstData = ref(null);
// 获取随机题目
const getQst = async () => {
  const res = await qstApi.getRandomQuestion();
  curQstData.value = res.data;
};
onMounted(() => {
  getQst();
});


const userPrompt = ref('');
const selectedTags = ref([]);
const aiResult = ref(null);
const activeScoreTab = ref('score');
const showRecordsDialog = ref(false);
const tagNotes = ref({});
const modalityOptions = ['文本', '音频', '视频', '多模态'];
const getRandomModality = () =>
  modalityOptions[Math.floor(Math.random() * modalityOptions.length)];
const currentModality = ref(getRandomModality());
const learningFocusOptions = [
  '掌握如何清晰地下达单一、明确的指令',
  '学会在一个提示词中组合多个任务，并加入条件约束',
  '掌握思维链、种子词等高级技巧，并学会通过对话迭代优化结果'
];
const getRandomLearningFocus = () =>
  learningFocusOptions[Math.floor(Math.random() * learningFocusOptions.length)];
const promptTemplateGenerators = [
  (focus) =>
    `你是一名提示词教练，请为初级 AI 写手设计一个训练任务，核心目标是“${focus}”。要求在提示词中明确角色、输入要素、输出格式和评估标准，并给出至少 2 条约束条件。`,
  (focus) =>
    `请扮演资深产品经理，整理一段提示词，帮助团队在项目中${focus}。提示词需说明背景、拆解执行步骤、设置失败兜底方案，并提供可迭代的追问策略。`,
  (focus) =>
    `围绕“${focus}”编写一个多阶段提示词：第一阶段明确场景与角色，第二阶段拆解行动步骤，第三阶段设定反思问题和下一轮优化指令。`
];
const generatePromptFromFocus = (focus) => {
  const generator =
    promptTemplateGenerators[Math.floor(Math.random() * promptTemplateGenerators.length)];
  return generator(focus);
};
const currentLearningFocus = ref(getRandomLearningFocus());
const currentPrompt = ref(generatePromptFromFocus(currentLearningFocus.value));

const modelOptions = [
  {
    label: 'Deepseek-v3-0324',
    value: 'deepseek-v3-0324',
    description: 'deepseek-v3-0324',
    badge: 'DS'
  },
  {
    label: 'doubao-1.5-thinking-vision-pro-32k-250428',
    value: 'doubao-1.5-thinking-vision-pro-32k-250428',
    description: 'doubao-1.5-thinking-vision-pro-32k-250428',
    badge: 'DB'
  },
  {
    label: 'doubao-1.5-pro-32k-character-250228',
    value: 'doubao-1.5-pro-32k-character-250228',
    description: 'doubao-1.5-pro-32k-character-250228',
    badge: 'DB'
  },
  {
    label: 'doubao-1.5-thinking-pro-32k-250415',
    value: 'doubao-1.5-thinking-pro-32k-250415',
    description: 'doubao-1.5-thinking-pro-32k-250415',
    badge: 'DB'
  },
  {
    label: 'doubao-1.5-vision-pro-32k-250328',
    value: 'doubao-1.5-vision-pro-32k-250328',
    description: 'doubao-1.5-vision-pro-32k-250328',
    badge: 'DB'
  },
  {
    label: 'doubao-seed-1.6-thinking-250715',
    value: 'doubao-seed-1.6-thinking-250715',
    description: 'doubao-seed-1.6-thinking-250715',
    badge: 'DB'
  }
];

const selectedModels = ref([modelOptions[0].value]);

const modelCopyMap = {
  'deepseek-v3-0324': {
    prefix: 'Deepseek-v3-0324 解析：',
    userPrefix: '基于 Deepseek-v3-0324 的修订：'
  },
  'doubao-1.5-thinking-vision-pro-32k-250428': {
    prefix: '豆包 Thinking Vision Pro 强调多模态：',
    userPrefix: '按照 Vision Pro 的视角，我的修订为：'
  },
  'doubao-1.5-pro-32k-character-250228': {
    prefix: '豆包 Character 模式建议：',
    userPrefix: '结合 Character 语气输出：'
  },
  'doubao-1.5-thinking-pro-32k-250415': {
    prefix: '豆包 Thinking Pro 的链路推理：',
    userPrefix: '依照 Thinking Pro 调性的回答：'
  },
  'doubao-1.5-vision-pro-32k-250328': {
    prefix: '豆包 Vision Pro 的可视化指引：',
    userPrefix: '以 Vision Pro 的多模态视角，我的修订：'
  },
  'doubao-seed-1.6-thinking-250715': {
    prefix: '豆包 Seed 1.6 前沿策略：',
    userPrefix: 'Seed 1.6 思考后的个人版本：'
  }
};

const selectedModelsMeta = computed(() =>
  selectedModels.value.map(value => modelOptions.find(item => item.value === value)).filter(Boolean)
);

const modelizeText = (base, type, modelValue) => {
  if (!base) return '暂无内容';
  const meta = modelCopyMap[modelValue] || {
    prefix: '模型建议：',
    userPrefix: '我的修订：'
  };
  const prefix = type === 'reference' ? meta.prefix : meta.userPrefix;
  return `${prefix}${base}`;
};

const toggleModelSelection = (modelValue) => {
  const index = selectedModels.value.indexOf(modelValue);
  if (index > -1) {
    selectedModels.value.splice(index, 1);
  } else {
    selectedModels.value.push(modelValue);
  }
};

const challengePool = [
  {
    title: '人工智能可信实践报道',
    description: '请围绕“人工智能在教育领域的可信实践”撰写一篇 800 字以内的文章，需要向中学教师传达落地价值与风险应对策略。',
    prompt: '写一篇关于人工智能的文章',
    difficulty: '中等',
    difficultyTag: 'warning',
    mode: '错题巩固',
    category: '题目信息',
    tags: [
      { label: '明确度', description: '指令过于宽泛', type: 'error' },
      { label: '约束性', description: '无结构/字数限制', type: 'warning' },
      { label: '引导性', description: '缺少角色设定', type: 'info' },
      { label: '受众聚焦', description: '没有点明目标读者', type: 'info' },
      { label: '结构提示', description: '缺少段落/步骤拆解', type: 'warning' },
      { label: '评估标准', description: '未定义输出评价方式', type: 'error' }
    ],
    referenceAnswer:
      '你是一名科技商业记者，请撰写一篇 800 字以内的文章，主题为“人工智能在教育领域的可信实践”。结构分为导语、优势、风险、落地建议三个部分，并在结尾给出 2 条可执行建议。',
    optimization: {
      description: '在题目中明确目标读者、文章结构和写作风格，降低模型理解成本。',
      points: [
        '说明文章角度：行业分析 / 案例报道 / 教育科普',
        '限定输出结构：引言 - 主体 - 结论',
        '加入评价指标：原创性、可读性、数据引用'
      ]
    },
    problemReason: '提示词缺乏对“人工智能”范围的限定，模型难以聚焦重点。',
    feedback: '结构完整度一般，可在导语中强调具体场景并量化落地指标。',
    referenceResponse:
      '导语概述人工智能进入教育课堂的背景，并引用 1-2 个真实案例说明可信实践价值；优势段落强调教师赋能、学习分析、风控手段；风险段落提示数据安全与偏见问题；落地建议则列出试点流程、评估清单与家校沟通策略，最后给出“成立跨学科评审小组”“建立课堂数据脱敏流程”两条行动建议。'
  },
  {
    title: '多模态课堂互动方案',
    description: '围绕“多模态课堂互动”设计一段提示词，目标是帮助助教 AI 生成结构化教学脚本并兼顾互动环节。',
    prompt: '写一份课堂互动方案',
    difficulty: '挑战',
    difficultyTag: 'danger',
    mode: '场景演练',
    category: '挑战题目',
    context: [
      { label: '输出类型', value: '教学脚本 · 6 步' },
      { label: '目标读者', value: '助教 AI / 课堂主持人' },
      { label: '写作目标', value: '突出互动节奏与反馈追踪' }
    ],
    tags: [
      { label: '角色定位', description: '缺少主持者身份', type: 'info' },
      { label: '结构性', description: '互动步骤未拆解', type: 'warning' },
      { label: '评估性', description: '没有反馈标准', type: 'error' },
      { label: '模态指令', description: '未指定文字/图片等模态', type: 'warning' },
      { label: '互动节奏', description: '节奏层次不清晰', type: 'info' },
      { label: '资源约束', description: '缺少时间/物料限制', type: 'error' }
    ],
    referenceAnswer:
      '你是 STEAM 教研组的助教 AI，请为初二科学课设计一个 6 步多模态互动脚本，主题为“气压实验”。每一步需包含讲解方式（文字/图片/视频）、互动问题、学生输出要求与评价指标，最后总结 2 条追踪建议。',
    optimization: {
      description: '通过拆分互动节奏、指定模态类型与追踪方式，使模型更懂场景节奏。',
      points: ['限定课堂步数与模态搭配', '为每一步添加互动检查点', '指定反馈收集与评估指标']
    },
    problemReason: '提示词忽略了互动节奏和反馈闭环，模型难以生成可执行脚本。',
    feedback: '互动点存在但缺乏模态分工，可在每步里标注素材形态与输出格式。',
    referenceResponse:
      '脚本按“引入-探索-实验-讨论-巩固-延伸”六步展开，每一步注明主持人语气、所需模态素材（示意图/短视频/实物投影）、互动提问与学生产出形式，并列出即时反馈方式。结尾补充两条追踪建议：课后使用 Pad 收集实验日志、下一节课依据日志调换分组以强化协作。'
  }
];

const buildResponseFromPrompt = (promptText) => {
  const compactText = (promptText || '').replace(/\s+/g, ' ').trim();
  if (!compactText) {
    return '请先完善提示词内容，系统才能生成对应的示例回答。';
  }
  const preview = compactText.length > 60 ? `${compactText.slice(0, 60)}...` : compactText;
  return `基于提示词“${preview}”，示例回答将按照角色定位、执行步骤与评估指标展开，总结关键产出并附上下一轮迭代建议。`;
};

const tagOptions = ['明确性', '约束性', '引导性'];

const currentChallengeIndex = ref(0);
const currentChallenge = computed(() => challengePool[currentChallengeIndex.value]);
const issueTags = computed(() => tagOptions.map((label) => ({ label })));
const canSubmit = computed(
  () => selectedTags.value.length > 0 && userPrompt.value.trim().length > 0
);

const metrics = {
  avgScore: 82,
  highScore: 1
};

const records = [
  {
    score: 88,
    title: '你是一名专家的文案撰写助手...',
    tag: '明确度',
    tagType: 'danger',
    time: '2 小时前'
  },
  {
    score: 75,
    title: '请帮我写一篇关于...',
    tag: '引导性',
    tagType: 'info',
    time: '昨天'
  }
];

const refreshLearningFocus = () => {
  currentLearningFocus.value = getRandomLearningFocus();
  currentPrompt.value = generatePromptFromFocus(currentLearningFocus.value);
};

const resetSession = () => {
  selectedTags.value = [];
  userPrompt.value = '';
  aiResult.value = null;
  tagNotes.value = {};
  currentModality.value = getRandomModality();
  selectedModels.value = [modelOptions[0].value];
  refreshLearningFocus();
};

const handleChangeChallenge = () => {
  let nextIndex = Math.floor(Math.random() * challengePool.length);
  if (nextIndex === currentChallengeIndex.value) {
    nextIndex = (nextIndex + 1) % challengePool.length;
  }
  currentChallengeIndex.value = nextIndex;
};

const handleTagCheckChange = (label) => {
  if (selectedTags.value.includes(label)) {
    // 勾选时，如果没有内容则初始化空字符串
    if (tagNotes.value[label] === undefined) {
      tagNotes.value = { ...tagNotes.value, [label]: '' };
    }
  } else {
    // 取消勾选时，如果内容为空则删除
    if (!tagNotes.value[label] || !tagNotes.value[label].trim()) {
      const newTagNotes = { ...tagNotes.value };
      delete newTagNotes[label];
      tagNotes.value = newTagNotes;
    }
  }
};

// 保留原方法以防其他地方调用
const handleTagClick = async (label) => {
  try {
    const { value } = await ElMessageBox.prompt('请输入该标签对应的问题描述', '填写标签内容', {
      confirmButtonText: '保存',
      cancelButtonText: '取消',
      inputValue: tagNotes.value[label] || '',
      inputValidator: (val) => (val && val.trim().length ? true : '内容不能为空')
    });

    const note = value.trim();
    tagNotes.value = { ...tagNotes.value, [label]: note };
    if (!selectedTags.value.includes(label)) {
      selectedTags.value = [...selectedTags.value, label];
    }
  } catch (error) {
    if (!tagNotes.value[label]) {
      selectedTags.value = selectedTags.value.filter((item) => item !== label);
    }
  }
};

const handleSubmit = () => {
  if (!canSubmit.value) {
    ElMessage.warning('请选择题目标签并完善修正内容');
    return;
  }
  const score = Math.floor(80 + Math.random() * 15);
  activeScoreTab.value = 'score';
  aiResult.value = {
    score,
    comment: score > 90 ? '表现优秀' : '有提升空间',
    feedback: currentChallenge.value.feedback,
    referenceAnswer: currentChallenge.value.referenceAnswer,
    optimization: currentChallenge.value.optimization,
    problemReason: currentChallenge.value.problemReason,
    referenceResponse: currentChallenge.value.referenceResponse || '暂无示例回答。',
    userResponse: buildResponseFromPrompt(userPrompt.value)
  };
  ElMessage.success('已完成评分，查看右侧建议');
};

const viewTrainingRecords = () => {
  showRecordsDialog.value = true;
};

watch(currentChallengeIndex, () => {
  resetSession();
});
</script>

<style scoped>
.prompt-training-lab {
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-height: 100%;
  padding: 24px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  padding: 24px 32px;
  border-radius: 24px;
  background: linear-gradient(135deg, #f3f7ff 0%, #eef5ff 70%);
  box-shadow: 0 12px 30px rgba(91, 123, 200, 0.12);
}

.title-group h1 {
  margin: 8px 0;
  font-size: 28px;
  color: #2b3a60;
}

.caption {
  font-size: 14px;
  color: #7a8db7;
  margin: 0;
}

.intro {
  margin: 0;
  color: #5c6b92;
}

.eyebrow {
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #7a8db7;
  font-size: 12px;
  margin-bottom: 6px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.metrics-summary {
  display: flex;
  gap: 12px;
}

.metric-card {
  background: rgba(255, 255, 255, 0.6);
  border-radius: 16px;
  padding: 12px 16px;
  min-width: 120px;
  border: 1px solid rgba(255, 255, 255, 0.8);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6);
}

.metric-card p {
  margin: 0;
  font-size: 13px;
  color: #6a78a0;
}

.metric-card strong {
  display: block;
  margin-top: 6px;
  font-size: 22px;
  color: #2b3a60;
}

.record-link {
  font-weight: 600;
  background: #ffffff;
  color: #2f4bad;
  border: none;
  box-shadow: 0 10px 20px rgba(47, 75, 173, 0.15);
}

.record-link:hover {
  color: #1f3290;
  box-shadow: 0 12px 24px rgba(31, 50, 144, 0.2);
}

.training-layout {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 20px;
  align-items: stretch;
}

.panel {
  background: #fff;
  border-radius: 20px;
  padding: 24px;
  box-shadow: 0 8px 24px rgba(43, 58, 96, 0.08);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.challenge-header {
  align-items: flex-start;
}

.challenge-details {
  background: #f7f9fe;
  border-radius: 16px;
  padding: 16px;
  border: 1px solid #e2e8ff;
  margin-bottom: 16px;
}

.challenge-header-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  margin-bottom: 12px;
}

.challenge-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #2b3a60;
}

.change-challenge-btn {
  background: linear-gradient(135deg, #6c8dff, #3f63d7);
  border: none;
  color: #fff;
  box-shadow: 0 10px 20px rgba(63, 99, 215, 0.3);
}

.change-challenge-btn:hover {
  filter: brightness(1.05);
}

.challenge-description {
  margin-top: 8px;
  color: #4b577c;
  line-height: 1.5;
}

.challenge-prompt {
  margin-top: 16px;
}

.challenge-prompt .prompt-label {
  font-size: 13px;
  color: #7a8db7;
  margin-bottom: 4px;
}

.challenge-prompt p {
  margin: 0;
  color: #424e78;
  font-size: 16px;
  line-height: 1.5;
}

.panel-caption {
  margin: 0;
  font-size: 13px;
  color: #8a97b8;
}

.panel-header h3 {
  margin: 4px 0 0;
  font-size: 20px;
  font-weight: 600;
  color: #2b3a60;
}

.panel-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
}

.challenge-tags {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 8px;
}

.prompt-box {
  background: #f7f9fe;
  border-radius: 16px;
  padding: 16px;
  border: 1px solid #e2e8ff;
}

.prompt-box p {
  margin: 4px 0 0;
  color: #424e78;
  font-size: 16px;
}

.prompt-label {
  font-size: 13px;
  color: #7a8db7;
}

.challenge-info {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.info-item {
  background: #f5f7fb;
  border-radius: 12px;
  padding: 12px;
  border: 1px solid #e3e8fb;
}

.info-label {
  display: block;
  font-size: 12px;
  color: #7a8db7;
  margin-bottom: 4px;
}

.info-value {
  font-weight: 600;
  color: #2b3a60;
}

.issue-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  flex-direction: column;
}

.issue-tag-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.issue-tag-header {
  display: flex;
  align-items: center;
}

.issue-tag-header :deep(.el-checkbox) {
  margin-right: 0;
}

.issue-tag-header :deep(.el-checkbox__label) {
  padding-left: 8px;
  font-size: 14px;
  color: #2b3a60;
  font-weight: 500;
}

.tag-label {
  font-weight: 600;
  color: #2b3a60;
}

.issue-tag-input-wrapper {
  margin-left: 24px;
  margin-top: 4px;
}

.issue-tag-input {
  width: 100%;
}

.issue-tag-input :deep(.el-textarea__inner) {
  border-radius: 8px;
  border: 1px solid #dfe4f7;
  font-size: 13px;
  color: #4d5882;
  transition: all 0.2s ease;
}

.issue-tag-input :deep(.el-textarea__inner):focus {
  border-color: #5f79ff;
  box-shadow: 0 0 0 2px rgba(95, 121, 255, 0.1);
}

.tag-tip {
  margin: 15px 0;
  font-size: 13px;
  color: #7a8db7;
}

.draft-panel .prompt-editor {
  flex: 1;
}

.prompt-editor :deep(textarea) {
  border-radius: 16px;
  min-height: 280px;
  font-size: 15px;
  line-height: 1.6;
  border: 1px solid #d9e2fb;
  box-shadow: inset 0 1px 2px rgba(43, 58, 96, 0.05);
}

.submit-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.submit-hint {
  font-size: 13px;
  color: #7a8db7;
}

.submit-btn {
  align-self: flex-start;
}

.evaluation-panel {
  gap: 20px;
}

.score-result {
  display: flex;
  gap: 20px;
  align-items: center;
}

.score-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.score-tabs {
  display: flex;
  gap: 4px;
  padding: 4px;
  border-radius: 999px;
  background: #e9edff;
}

.score-tab {
  border: none;
  background: transparent;
  color: #6a7bb3;
  font-size: 12px;
  padding: 4px 14px;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.score-tab.active {
  background: #fff;
  color: #2b3a60;
  box-shadow: 0 6px 12px rgba(95, 121, 255, 0.25);
}

.score-tab:focus-visible {
  outline: 2px solid #5f79ff;
  outline-offset: 2px;
}

.score-value {
  font-size: 56px;
  font-weight: 700;
  color: #4a6bb8;
}

.score-detail {
  margin: 6px 0 0;
  color: #4b577c;
}

.reference-block {
  margin-top: 12px;
  margin-bottom: 12px;
  padding: 16px;
  border-radius: 16px;
  background: #f7f9ff;
  border: 1px solid #e2e8ff;
}

.reference-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  color: #2b3a60;
  margin-bottom: 8px;
}

.user-vs-reference {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed #d4defa;
}

.user-label {
  margin: 0;
  font-size: 13px;
  color: #7a8db7;
}

.user-content {
  margin: 4px 0 0;
  color: #4b577c;
  line-height: 1.6;
}

.insight-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.insight-block {
  border: 1px solid #e3e9fb;
  border-radius: 16px;
  padding: 16px;
  background: #fff;
}

.insight-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-weight: 600;
  color: #2b3a60;
}

.insight-block p {
  margin: 0 0 8px;
  color: #4b577c;
  line-height: 1.5;
}

.insight-block ul {
  padding-left: 18px;
  margin: 0;
  color: #5c6b92;
}


.model-selector-wrapper {
  margin-bottom: 16px;
}

.model-selector-dropdown {
  width: 100%;
}

.model-selector {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  background: #ffffff;
  border-radius: 12px;
  padding: 12px 16px;
  border: 1px solid rgba(92, 141, 255, 0.2);
  cursor: pointer;
  transition: all 0.2s ease;
  width: 100%;
}

.model-selector:hover {
  box-shadow: 0 4px 20px rgba(92, 141, 255, 0.18);
  border-color: rgba(92, 141, 255, 0.4);
}

.model-avatar,
.model-option-avatar {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: linear-gradient(135deg, #5c8dff, #7d6bff);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  flex-shrink: 0;
}

.model-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}

.model-name {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #2f3d66;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.model-subtitle {
  margin: 0;
  font-size: 12px;
  color: #66738f;
}

.model-caret {
  color: #5c8dff;
  flex-shrink: 0;
}

.model-dropdown {
  min-width: 400px;
  padding: 8px;
}

.model-dropdown :deep(.el-dropdown-menu__item) {
  padding: 12px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-radius: 8px;
  margin-bottom: 4px;
}

.model-dropdown :deep(.el-dropdown-menu__item):hover {
  background: rgba(92, 141, 255, 0.08);
}

.model-dropdown .is-active {
  background: rgba(92, 141, 255, 0.08);
}

.model-option {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.model-option-name {
  margin: 0;
  font-weight: 600;
  color: #2f3d66;
  font-size: 14px;
}

.model-option-desc {
  margin: 0;
  font-size: 12px;
  color: #909399;
}

.model-check-icon {
  color: #5c8dff;
  flex-shrink: 0;
}

.model-response-group {
  margin-bottom: 24px;
}

.model-response-group:last-child {
  margin-bottom: 0;
}

.model-group-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e3e9fb;
}

.model-group-avatar {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: linear-gradient(135deg, #5c8dff, #7d6bff);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  flex-shrink: 0;
}

.model-group-info {
  flex: 1;
}

.model-group-name {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #2f3d66;
}

.no-model-selected {
  text-align: center;
  padding: 40px 20px;
  color: #8a97b8;
  font-size: 14px;
}

.response-panel {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.response-block {
  border: 1px solid #e3e9fb;
  border-radius: 16px;
  padding: 16px;
  background: #f9fbff;
}

.response-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  color: #2b3a60;
  margin-bottom: 8px;
}

.response-block p {
  margin: 0;
  color: #4b577c;
  line-height: 1.6;
  white-space: pre-line;
}

.score-placeholder {
  color: #8a97b8;
}

.score-placeholder-content {
  text-align: center;
  padding: 20px;
}

.score-icon {
  font-size: 48px;
  color: #b4c4f5;
  margin-bottom: 12px;
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.history-count {
  font-size: 14px;
  color: #7a8db7;
}

.record-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.record-item {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 12px;
  padding: 12px;
  border-radius: 12px;
  background: #fafbff;
  border: 1px solid #e3e8fb;
}

.record-score {
  font-weight: 600;
  color: #4a6bb8;
}

.record-detail p {
  margin: 0 0 6px;
  color: #4b577c;
}

.record-time {
  font-size: 13px;
  color: #9aa5c4;
}

.records-dialog :deep(.el-dialog__header) {
  margin-right: 0;
  padding-bottom: 8px;
}

.records-dialog :deep(.el-dialog__body) {
  padding-top: 0;
}

.records-close-btn {
  border-radius: 999px;
  border: 1px solid #d6ddff;
  color: #2f4bad;
}

@media (max-width: 1200px) {
  .training-layout {
    grid-template-columns: 1fr;
  }
}
</style>

