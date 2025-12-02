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
            <strong>{{ avgScore }}</strong>
          </div>
        </div>
        <el-button type="primary" @click="viewTrainingRecords">训练记录</el-button>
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

        <div class="challenge-details" v-if="curQstData">
          <div class="challenge-header-top">
            <p class="challenge-title" :title="curQstData.questionTitle">
              {{ curQstData.questionTitle }}
            </p>
            <el-button
              size="small"
              type="primary"
              class="change-challenge-btn"
              @click="getQst"
              >换一题</el-button
            >
          </div>
          <div class="challenge-tags">
            <el-tag effect="plain">{{ filterFields(curQstData.difficulty, "difficulty") }}</el-tag>
            <el-tag effect="plain">{{ filterFields(curQstData.classification, "classification") }}</el-tag>
          </div>
          <div class="challenge-description" v-if="curQstData.description">
            <div class="prompt-label">题目描述</div>
            <div class="prompt-content" :title="curQstData.description">
              {{ curQstData.description }}
            </div>
          </div>
          <div class="challenge-prompt">
            <div class="prompt-label">题目内容</div>
            <div class="prompt-content">{{ curQstData.questionContent }}</div>
          </div>
        </div>

        <div v-else class="no_qst">
          没有试题信息
        </div>
      </section>

      <section class="panel draft-panel" v-loading="submitLoading">
        <div class="panel-header">
          <div>
            <p class="panel-caption">我的修正</p>
            <h3>重新编写提示词</h3>
          </div>
          <el-tag type="success" effect="plain">允许多次提交</el-tag>
          <div @click="handleReset" class="reset_btn" v-if="aiResult">重置</div>
        </div>

        <div class="issue-tags-section">
          <p class="panel-caption">
            <span class="require_icon">*</span> 问题标签
          </p>
          <div class="issue-tags">
            <el-checkbox-group
              v-model="selectedTags"
              @change="handleTagGroupChange"
              :disabled="!!aiResult?.id"
            >
              <div
                v-for="tag in issueTags"
                :key="tag.label"
                class="issue-tag-item"
              >
                <div class="issue-tag-header">
                  <el-checkbox :label="tag.label">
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
                    :disabled="!!aiResult?.id"
                  />
                </div>
              </div>
            </el-checkbox-group>
          </div>
          <p class="tag-tip">勾选标签后输入具体问题，作为评估依据。</p>
        </div>

        <el-input
          v-model="userPrompt"
          type="textarea"
          :rows="10"
          placeholder="在这里编写你修正后的提示词..."
          class="prompt-editor"
          maxlength="500"
          show-word-limit
          :disabled="!!aiResult?.id"
        />

        <div class="submit-actions">
          <span class="submit-hint">完成标签选择后再提交，可获得 AI 评分与建议</span>
          <el-button
            type="primary"
            size="large"
            class="submit-btn"
            :disabled="!!aiResult?.id || !canSubmit || !curQstData"
            @click="handleSubmit"
            >提交评分</el-button
          >
        </div>
      </section>

      <section class="panel evaluation-panel">
        <div v-if="aiResult" class="score-card">
          <div class="score-result">
            <div class="score-heading">
              <div class="panel-caption">AI评分</div>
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
            <div class="score_wrap">
              <div class="score-value">{{ aiResult.score }}</div>
              <div class="score-info">
                <h3>{{ aiResult.scoreLevel }}</h3>
                <p class="score-detail">{{ aiResult.scoreDesc }}</p>
              </div>
            </div>
          </div>

          <template v-if="activeScoreTab === 'score'">
            <div class="insight-grid">
              <div class="insight-block">
                <div class="insight-title">
                  <span>优化提示</span>
                  <el-tag size="small" type="info">行动建议</el-tag>
                </div>
                <p>{{ aiResult.optimizationDesc }}</p>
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
            <div class="model-selector-wrapper" v-if="!aiResult.promptReply && curModelReply.length === 0">
              <model-select v-model="curModel" multiple :limit="2" :width="`100%`" />
            </div>

            <div class="response-panel">
              <div v-if="curModel.length === 0" class="no-model-selected">
                <p>请先选择至少一个模型</p>
              </div>
              <div
                v-for="modelValue in curModelReply"
                :key="modelValue.model"
                class="model-response-group"
              >
                <div class="model-group-header">
                  <div class="model-group-info">
                    <img :src="iconMap[modelValue.model]" alt="">
                    <p class="model-group-name">
                      {{ modelValue.model }}
                    </p>
                  </div>
                </div>
                <div class="response-block">
                  <div class="response-title">
                    <span>参考答案 · 回答</span>
                    <el-tag size="small" type="success">参考</el-tag>
                  </div>
                  <div class="model_reply">
                    <div class="reply-content" :key="modelValue.aiReply" v-loading="modelValue.aiReplyLoading">
                      <markdown-editor-wrap :content="modelValue.aiReply" :loading="modelValue.aiReplyLoading" />
                    </div>
                  </div>
                </div>
                <div class="response-block">
                  <div class="response-title">
                    <span>我的修正 · 回答</span>
                    <el-tag size="small" type="primary">我的</el-tag>
                  </div>
                  <div class="model_reply">
                    <div class="reply-content" :key="modelValue.myReply" v-loading="modelValue.myReplyLoading">
                      <markdown-editor-wrap :content="modelValue.myReply" :loading="modelValue.myReplyLoading" />
                    </div>
                  </div>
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

    <!-- 训练记录 -->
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
            <h3>我的训练记录</h3>
          </div>
          <span class="history-count">{{ recordsList.length }} 次</span>
        </div>
      </template>

      <div class="record-list">
        <div
          v-for="record in recordsList"
          :key="record.createTime"
          class="record-item"
          @click="handleScoreClick(record)"
        >
          <div class="record-score">{{ record.promptScore }}分</div>
          <div class="record-detail">
            <p>{{ record.promptTitle }}</p>
          </div>
          <span class="record-time">{{ formatDisplayTime(record.createTime) }}</span>
        </div>
      </div>
      <div v-if="recordsList.length === 0" class="no-records">
        <p>暂无训练记录，快去提交你的第一次评分吧！</p>
      </div>

      <template #footer>
        <el-button class="records-close-btn" @click="showRecordsDialog = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, ref, watch, onMounted, nextTick } from "vue";
import { DocumentAdd, CaretBottom, Check } from "@element-plus/icons-vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { qstApi } from "@/api";
import { formatDisplayTime, filterFields } from "@/utils/common";
import { fetchSSE, scrollComparisonToBottom } from '@/utils/workflow';
import axios from "axios";
import markdownEditorWrap from '@/components/markdown/markdownEditorWarp.vue';
import modelSelect from "@/views/workshop/components/modelSelect.vue";
import { iconMap, metaMap } from '@/constants/model';

import { useAuthStore } from "@/stores/auth";
const authStore = useAuthStore();

const curQstData = ref(null); // 当前题目数据
const avgScore = ref(0); // 平均分
const recordsList = ref([]); // 训练记录列表

const tagOptions = ["明确性", "约束性", "引导性"];
const issueTags = computed(() => tagOptions.map((label) => ({ label })));
const selectedTags = ref([]); // 选择的问题标签
const tagNotes = ref({}); // 标签对应的问题描述
const userPrompt = ref(""); // 用户编写的提示词
const canSubmit = computed(
  () => selectedTags.value.length > 0 && userPrompt.value.trim().length > 0
);
const submitLoading = ref(false); // 提交加载状态
const aiResult = ref(null); // AI评分结果
const scoreRange = [
  { min: 91, max: 100, label: "优秀", description: "结构完整且逻辑清晰，准确描述场景，量化核心落地指标，任务目标与项目强关联。" },
  { min: 81, max: 90, label: "良好", description: "结构较完整，导语提及场景但不够具体，部分指标量化但落地性待加强。" },
  { min: 71, max: 80, label: "中等", description: "结构基本完整，但场景描述模糊，指标未量化，任务目标较抽象（如仅提及“提升效果”但无具体数据支撑）。" },
  { min: 61, max: 70, label: "及格", description: "结构不完整（缺少导语或场景描述），指标未量化，但核心任务可识别。" },
  { min: 51, max: 60, label: "勉强及格", description: "结构残缺，场景和指标均未明确，任务目标不清晰，需大幅修改。" },
  { min: 41, max: 50, label: "不及格", description: "仅包含碎片化内容，无明确结构、场景或指标，任务无法落地。" },
  { min: 31, max: 40, label: "严重不足", description: "内容与提示词工程无关，或仅提及概念但无实际应用方案。" },
  { min: 21, max: 30, label: "需重做", description: "核心要素缺失，逻辑混乱，无法评估。" },
  { min: 11, max: 20, label: "未完成", description: "仅提交部分内容，或抄袭且未理解。" },
  { min: 0, max: 10, label: "无评分", description: "未提交任务，或提交空白内容。" },
];
const activeScoreTab = ref("score"); // 当前评分标签页
const showRecordsDialog = ref(false); // 训练记录弹窗显示状态

const curModel = ref([]); // 当前选择的模型
const curModelReply = ref([]); // 当前模型回答列表


// 获取随机题目
const getQst = async () => {
  const res = await qstApi.getRandomQuestion();
  curQstData.value = res.data;
  await getList();
};
const getQstById = async (id) => {
  const res = await qstApi.aiPromptQuestionById(id);
  curQstData.value = res.data;
  await getList();
};
// 获取平均分
const getAvgScore = async () => {
  const res = await qstApi.aiPromptTrainGetAvgScore({
    questionId: curQstData.value?.id || "",
  });
  avgScore.value = res.data || 0;
};
// 获取训练列表
const getList = async () => {
  const res = await qstApi.aiPromptTrainPromptTrainList({
    questionId: curQstData.value?.id || "",
  });
  recordsList.value = res.data || [];
  if (recordsList.value.length > 0) {
    await getAvgScore();
  }
};
// 用于 el-checkbox-group 的统一变更处理（newVal 为当前勾选数组）
const handleTagGroupChange = (newVal) => {
  const newNotes = { ...tagNotes.value };
  // 为新勾选的标签初始化空字符串（若不存在）
  (newVal || []).forEach((label) => {
    if (newNotes[label] === undefined) newNotes[label] = "";
  });
  // 删除已取消勾选且内容为空的 note
  Object.keys(newNotes).forEach((key) => {
    if (
      !(newVal || []).includes(key) &&
      (!newNotes[key] || !newNotes[key].trim())
    ) {
      delete newNotes[key];
    }
  });
  tagNotes.value = newNotes;
};
// 额外的 watcher：监听 selectedTags 以防其他逻辑直接修改数组
watch(selectedTags, (newList) => {
  const newNotes = { ...tagNotes.value };
  (newList || []).forEach((label) => {
    if (newNotes[label] === undefined) newNotes[label] = "";
  });
  Object.keys(newNotes).forEach((key) => {
    if (
      !(newList || []).includes(key) &&
      (!newNotes[key] || !newNotes[key].trim())
    ) {
      delete newNotes[key];
    }
  });
  tagNotes.value = newNotes;
});
// 保存评分
const saveScore = async (scoreData) => {
  const scoreDataObj = scoreData ? JSON.parse(scoreData) : null;
  if (!scoreDataObj || typeof scoreDataObj.score !== "number") {
    ElMessage.error("AI评分结果异常，请稍后重试");
    submitLoading.value = false;
    return;
  }
  const promptContent = {
    prompt: userPrompt.value,
    tags: selectedTags.value.map((tag) => ({
      label: tag,
      note: tagNotes.value[tag] || "",
    })),
  };
  const result = await qstApi.aiPromptTrainSave({
    promptAnswer: curQstData.value?.prompts || "",
    promptContent: JSON.stringify(promptContent),
    promptScore: scoreDataObj.score,
    promptScoreContent: scoreData,
    promptTitle: curQstData.value?.questionTitle || "",
    questionId: curQstData.value?.id || "",
    type: 0,
    "id": aiResult.value?.id || '',
  });
  if (result.code !== 0) {
    ElMessage.error(result.msg || "保存评分失败，请稍后重试");
    return;
  }

  submitLoading.value = false;
  aiResult.value = {
    score: scoreDataObj.score,
    scoreLevel:
      scoreRange.find(
        (range) =>
          scoreDataObj.score >= range.min && scoreDataObj.score <= range.max
      )?.label || "",
    // scoreDesc: scoreDataObj.score_description || "",
    scoreDesc:
      scoreRange.find(
        (range) =>
          scoreDataObj.score >= range.min && scoreDataObj.score <= range.max
      )?.description || "",
    optimizationDesc: scoreDataObj.optimization_tips || "",
    problemReason: scoreDataObj.problem_reason || "",
    referenceAnswer: curQstData.value?.prompts || "",
    promptReply: curQstData.value?.promptReply || null,
  };
  getList();
};
// 提交评分-ai
const AIScoreFn = async (inputs) => {
  const params = {
    inputs: inputs,
    response_mode: "blocking",
    user: `${authStore.userInfo?.userId}_${authStore.spaceid}` || '',
    extend: {
      agentCode: "3prompttishicixunliantijiaopingfen",
    },
  };

  const url = `${import.meta.env.VITE_APP_YCYT_API}/api-ai/bot/sync/botSyncWorkflows`;

  axios.request({
    url: url,
    method: "POST",
    data: params,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${authStore.token || ""}`,
    },
  }).then((response) => {
    const resData = response.data;
    const resultData = resData.data?.outputs?.result || null;
    saveScore(resultData);
  }).catch((error) => {
    console.error("AI评分请求错误：", error);
    ElMessage.error("AI评分请求异常，请稍后重试");
    submitLoading.value = false;
  });
};
// 提交处理
const handleSubmit = () => {
  if (!canSubmit.value) {
    ElMessage.warning("请选择题目标签并完善修正内容");
    return;
  }
  const other = {};
  selectedTags.value.forEach((tag) => {
    const note = tagNotes.value[tag] || "";
    if (tag === "明确性") {
      other.definition = note;
    } else if (tag === "约束性") {
      other.constraint = note;
    } else if (tag === "引导性") {
      other.guide = note;
    }
  });

  // selectedTags有选中对应的tagNotes必填，提示
  if (
    selectedTags.value.some((tag) => {
      const note = tagNotes.value[tag] || "";
      return !note || !note.trim();
    })
  ) {
    ElMessage.warning("请完善所选标签对应的问题描述");
    return;
  }

  submitLoading.value = true;

  if(aiResult.value?.id){
    saveScore(aiResult.value.promptScoreContent);
    return;
  }

  AIScoreFn({
    prompt: userPrompt.value,
    answer: curQstData.value?.prompts || "",
    ...other,
  });
};
// 查看训练记录
const viewTrainingRecords = () => {
  showRecordsDialog.value = true;
};
// 查看具体评分记录
const handleScoreClick = (item) => {
  console.log("查看评分记录：", item);
  const scoreDataObj = item.promptScoreContent
    ? JSON.parse(item.promptScoreContent)
    : null;
  const promptContentObj = item.promptContent
    ? JSON.parse(item.promptContent)
    : null;
  aiResult.value = {
    score: item.promptScore,
    scoreLevel:
      scoreRange.find(
        (range) =>
          item.promptScore >= range.min && item.promptScore <= range.max
      )?.label || "",
    // scoreDesc: scoreDataObj?.score_description || "",
    scoreDesc:
      scoreRange.find(
        (range) =>
          item.promptScore >= range.min && item.promptScore <= range.max
      )?.description || "",
    optimizationDesc: scoreDataObj?.optimization_tips || "",
    problemReason: scoreDataObj?.problem_reason || "",
    referenceAnswer: item.promptAnswer || "",
    id: item.id,
    promptScoreContent: item.promptScoreContent || "",
    promptReply: item.promptReply || null,
  };
  if(!item.promptReply){
    curModelReply.value = [];
    curModel.value = [];
  }else{
    curModelReply.value = JSON.parse(item.promptReply || '[]') || [];
    curModel.value = curModelReply.value.map((modelItem) => modelItem.model);
  }
  userPrompt.value = promptContentObj.prompt || "";
  selectedTags.value = (promptContentObj.tags || []).map((tag) => tag.label);
  if (selectedTags.value.length > 0) {
    const newNotes = {};
    (promptContentObj.tags || []).forEach((tag) => {
      if (selectedTags.value.includes(tag.label)) {
        newNotes[tag.label] = tag.note || "";
      }
    });
    tagNotes.value = newNotes;
  } else {
    tagNotes.value = {};
  }
  showRecordsDialog.value = false;
};
// 重置当前会话
const handleReset = () => {
  userPrompt.value = "";
  selectedTags.value = [];
  tagNotes.value = {};
  aiResult.value = null;
};
// 模型对话调用
const promptFn = async (model, str, promptRef, loadingRef) => {
  const params = {
    "extend": {
      "agentCode": "promp-zpzl-sx-chat"
    },
    "conversation_id": "",
    "inputs": {
      // "internet": "false",
      "model": model,
      // "file": "",
      // "note": "",
      // "kb_id": "",
      // "kb_key": "",
      // "extend": "[]"
    },
    "query": str,
    "user": `${authStore.userInfo?.userId}_${authStore.spaceid}` || '',
    // "files": [],
    "response_mode": "streaming",
  };

  const url = `${import.meta.env.VITE_APP_YCYT_API}/api-ai/bot/sse/botSSEChatMessages`;
  // 重置目标 refs（清空内容并标记 loading）
  if (promptRef && typeof promptRef === 'object' && 'value' in promptRef) promptRef.value = '';
  if (loadingRef && typeof loadingRef === 'object' && 'value' in loadingRef) loadingRef.value = true;

  try {
    await fetchSSE(
      url,
      {
        ...params,
        onStart: () => {
          console.log('started', params.inputs?.model);
          try { if (loadingRef && typeof loadingRef === 'object' && 'value' in loadingRef) loadingRef.value = true; } catch (e) {}
        },
        onChunk: (chunk, parsed) => {
          if (!chunk) return;
          try {
            const wasEmpty = !(promptRef && promptRef.value && promptRef.value.trim());
            if (promptRef && typeof promptRef === 'object' && 'value' in promptRef) {
              promptRef.value += chunk;
            } else if (typeof promptRef === 'function') {
              // 如果传入的是函数 ref，则回退处理
              promptRef(chunk);
            } else {
              console.warn('promptRef is not writable', promptRef);
            }
            if (wasEmpty && loadingRef && typeof loadingRef === 'object' && 'value' in loadingRef) {
              loadingRef.value = false;
            }
          } catch (e) {
            console.error('onChunk error', e);
          }
          // 每次追加后滚动到容器底部，确保最新内容可见
          scrollComparisonToBottom();
        },
        onFinish: () => {
          console.log('finished', params.inputs?.model);
          try { if (loadingRef && typeof loadingRef === 'object' && 'value' in loadingRef) loadingRef.value = false; } catch (e) {}
        },
        onError: (e) => {
          console.error('fetchSSE error', e);
          try { if (loadingRef && typeof loadingRef === 'object' && 'value' in loadingRef) loadingRef.value = false; } catch (err) {}
        },
      },
    );
  } catch (e) {
    console.error(e);
    if (loadingRef && typeof loadingRef === 'object' && 'value' in loadingRef) loadingRef.value = false;
  }
}
// 获取模型回答
const getModelReply = async (modelValues) => {
  // 为每个 model 创建并发任务，等待所有 promptFn 完成后再返回
  const tasks = modelValues.map(async (model) => {
    const existing = curModelReply.value.find((item) => item.model === model);
    if (existing) return;

    const modelReplyObj = {
      model: model,
      aiReply: ref(''),
      aiReplyLoading: ref(true),
      myReply: ref(''),
      myReplyLoading: ref(true),
    };
    curModelReply.value.push(modelReplyObj);
    // 确保DOM更新，以便显示骨架/加载
    await nextTick();

    // 同时触发参考答案和我的修正回答，请求并行执行
    await Promise.all([
      promptFn(
        model,
        aiResult.value?.referenceAnswer || '',
        modelReplyObj.aiReply,
        modelReplyObj.aiReplyLoading
      ),
      promptFn(
        model,
        userPrompt.value,
        modelReplyObj.myReply,
        modelReplyObj.myReplyLoading
      ),
    ]);
  });

  await Promise.all(tasks);
  return curModelReply.value;
};

// 保存模型回答结果
const saveModelReplies = async () => {
  console.log("保存模型回答结果：", curModelReply.value);
  const promptReply = JSON.stringify(curModelReply.value)
  const params = {
    questionId: curQstData.value?.id || "",
    type: 0,
    "id": aiResult.value?.id || '',
    promptReply: promptReply,
  }
  const result = await qstApi.aiPromptTrainSave(params);
  if (result.code !== 0) {
    ElMessage.error(result.msg || "保存回答失败，请稍后重试");
    return;
  }
  aiResult.value.promptReply = promptReply
  getList();
}


watch(
  () => curModel.value,
  async (newVal) => {
    // 如果是历史记录回显导致的变更，则跳过
    if (aiResult.value?.promptReply) {
      return;
    }
    console.log("当前选择的模型：", newVal);
    curModelReply.value = [];
    if (!newVal || newVal.length === 0) {
      return;
    }
    // 模型变更时获取对应回答，等待完成后保存结果
    try {
      await getModelReply(newVal);
      await saveModelReplies();
    } catch (e) {
      console.error('getModelReply/saveModelReplies error', e);
    }
  }
);

onMounted(async () => {
  await getQst();
  // await getQstById(2);
});
</script>

<style scoped>
.prompt-training-lab {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: auto;
  gap: 24px;
  min-height: 100%;
  padding: 24px;
}

.prompt-training-lab::-webkit-scrollbar-thumb,
.prompt-training-lab::-webkit-scrollbar-track {
  background: transparent;
}

.no_qst {
  color: #8a97b8;
  text-align: center;
  padding: 40px 0;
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

.training-layout {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 20px;
  align-items: stretch;
}

.panel {
  background: #fff;
  border-radius: 20px;
  padding: 16px;
  box-shadow: 0 8px 24px rgba(43, 58, 96, 0.08);
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 100%;
  overflow: auto;
}

.panel::-webkit-scrollbar-thumb {
  background: transparent;
}
.panel:hover::-webkit-scrollbar-thumb {
  background: rgba(95, 121, 255, 0.38);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  position: relative;
}

.challenge-header {
  align-items: flex-start;
}

.challenge-details {
  background: #f7f9fe;
  border-radius: 16px;
  padding: 16px;
  border: 1px solid #e2e8ff;
}

.challenge-header-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  margin-bottom: 12px;
  gap: 12px;
}

.challenge-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #2b3a60;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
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

.challenge-description .prompt-content {
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  line-clamp: 4;
  box-orient: vertical;
}

.challenge-prompt {
  margin-top: 16px;
}

.challenge-prompt .prompt-content {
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

.panel-caption .require_icon {
  color: #ff5e5e;
  margin-right: 4px;
}

.panel-header h3 {
  margin: 4px 0 0;
  font-size: 20px;
  font-weight: 600;
  color: #2b3a60;
}

.panel-header .el-tag {
  position: absolute;
  right: 4px;
  top: 16px;
}

.panel-header .reset_btn {
  position: absolute;
  right: 4px;
  bottom: 24px;
  border: 1px solid #9c9c9c;
  border-radius: 4px;
  padding: 2px 8px;
  color: #333;
  font-size: 14px;
  cursor: pointer;
}

.panel-header .reset_btn:hover {
  background: #f0f4ff;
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
  margin-bottom: 8px;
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
  margin-top: 8px;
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
  flex-direction: column;
  align-items: center;
}

.score-heading {
  width: 100%;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12px;
}

.score_wrap {
  width: 100%;
  display: flex;
  padding: 0 24px;
  gap: 16px;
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

.score-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.score-detail {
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
  margin: 16px 0;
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
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.model-response-group:last-child {
  margin-bottom: 0;
}

.model-group-header {
  display: flex;
  align-items: center;
  gap: 12px;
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
  background: rgba(108, 51, 214, 0.1);
  height: 40px;
  border-radius: 20px;
  padding: 0 16px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.model-group-info img {
  height: 20px;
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

.model_reply {
  margin-top: 8px;
}

.model_reply .reply-content {
  height: 300px;
  border-radius: 8px;
  border: 1px solid #eef2ff;
  display: flex;
  flex-direction: column;
}

.model_reply .reply-skel {
  width: 100%;
  height: 300px;
  background: linear-gradient(90deg, #f5f7ff, #eef4ff);
  border-radius: 8px;
}

.stream-debug {
  margin-top: 8px;
  max-height: 140px;
  overflow: auto;
  background: #f6f8ff;
  border: 1px dashed #e6edff;
  padding: 8px;
  border-radius: 6px;
  font-size: 12px;
  color: #2b3a60;
  white-space: pre-wrap;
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
  margin-top: 16px;
}

.no-records {
  text-align: center;
  color: #8a97b8;
  font-size: 14px;
  padding: 40px 20px;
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

.record-item:hover {
  background: #f0f4ff;
  cursor: pointer;
}

.record-score {
  font-weight: 600;
  color: #4a6bb8;
}

.record-detail p {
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

