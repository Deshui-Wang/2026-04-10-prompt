<template>
  <el-dialog
    v-model="visible"
    :title="sample?.title || '样本详情'"
    width="90%"
    :close-on-click-modal="false"
    class="sample-detail-dialog"
    @close="handleClose"
  >
    <template #header>
      <div class="dialog-header">
        <div class="header-left">
          <h3>{{ sample?.title || '样本详情' }}</h3>
          <div class="header-meta">
            <el-tag size="small" :type="sample?.type">{{ sample?.typeLabel }}</el-tag>
            <span class="version-tag">V1</span>
            <el-text type="info" size="small">{{ sample?.source }}</el-text>
          </div>
        </div>
        <div class="header-actions">
          <el-button class="custom-btn" @click="handleBatchEvaluate">
            <el-icon><Document /></el-icon>
            批量评测
          </el-button>
        </div>
      </div>
    </template>

    <div class="sample-detail-content">
      <!-- 系统 Prompt 区域 -->
      <div class="prompt-section">
        <div class="section-header">
          <span class="section-title">系统 Prompt</span>
          <el-tag size="small" type="info">V1</el-tag>
        </div>
        <div class="prompt-content">
          <el-input
            v-model="systemPrompt"
            type="textarea"
            :rows="4"
            placeholder="系统提示词内容..."
            class="prompt-input"
          />
        </div>
      </div>

      <!-- 评测数据集区域 -->
      <div class="evaluation-section">
        <div class="section-header">
          <span class="section-title">评测数据集</span>
          <el-icon class="info-icon"><InfoFilled /></el-icon>
          <el-button text type="primary" size="small">
            <el-icon><QuestionFilled /></el-icon>
            使用引导
          </el-button>
        </div>

        <!-- 评测表格 -->
        <div class="evaluation-table">
          <div class="table-header">
            <div class="col-checkbox">
              <el-checkbox v-model="selectAll" @change="handleSelectAll" />
            </div>
            <div class="col-ideal">理想回答</div>
            <div class="col-model">模型回答</div>
            <div class="col-score">评分</div>
            <div class="col-actions"></div>
          </div>

          <div
            v-for="(row, index) in evaluationRows"
            :key="index"
            class="table-row"
          >
            <div class="col-checkbox">
              <el-checkbox v-model="row.selected" />
            </div>
            <div class="col-ideal">
              <el-input
                v-model="row.idealAnswer"
                type="textarea"
                :rows="3"
                placeholder="输入或基于模型回答改写"
                class="answer-input"
              />
            </div>
            <div class="col-model">
              <div class="model-answer-header">
                <el-text type="info" size="small">doubao-seed-1.6-251015</el-text>
                <el-tag size="small" type="info" effect="plain">
                  <el-icon><QuestionFilled /></el-icon>
                  深度思考
                </el-tag>
                <el-icon class="settings-icon"><Setting /></el-icon>
              </div>
              <el-input
                v-model="row.modelAnswer"
                type="textarea"
                :rows="3"
                placeholder="模型生成的回答..."
                class="answer-input"
              />
            </div>
            <div class="col-score">
              <el-select v-model="row.score" placeholder="请评分" class="score-select">
                <el-option label="优秀 (5分)" :value="5" />
                <el-option label="良好 (4分)" :value="4" />
                <el-option label="一般 (3分)" :value="3" />
                <el-option label="较差 (2分)" :value="2" />
                <el-option label="很差 (1分)" :value="1" />
              </el-select>
            </div>
            <div class="col-actions">
              <el-button text type="primary" @click="expandRow(row)">
                <el-icon><ArrowDown /></el-icon>
              </el-button>
              <el-button text type="danger" @click="deleteRow(index)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
          </div>
        </div>

        <div class="table-footer">
          <el-button class="add-row-btn" @click="addRow">
            <el-icon><Plus /></el-icon>
            添加行
          </el-button>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button class="custom-btn-secondary" @click="handleClose">取消</el-button>
        <el-button class="custom-btn-primary" type="primary" @click="handleSave">保存</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import {
  Document,
  InfoFilled,
  QuestionFilled,
  Setting,
  ArrowDown,
  Delete,
  Plus
} from '@element-plus/icons-vue';

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  sample: {
    type: Object,
    default: () => null
  }
});

const emit = defineEmits(['update:modelValue', 'close', 'save']);

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
});

const systemPrompt = ref('');
const selectAll = ref(false);
const evaluationRows = ref([
  {
    selected: false,
    idealAnswer: '',
    modelAnswer: '',
    score: null
  }
]);

watch(() => props.sample, (newSample) => {
  if (newSample) {
    // 初始化系统 Prompt
    systemPrompt.value = newSample.question || '';
    // 初始化评测行
    evaluationRows.value = [
      {
        selected: false,
        idealAnswer: newSample.answer || '',
        modelAnswer: '',
        score: null
      }
    ];
  }
}, { immediate: true });

const handleSelectAll = (val) => {
  evaluationRows.value.forEach(row => {
    row.selected = val;
  });
};

const addRow = () => {
  evaluationRows.value.push({
    selected: false,
    idealAnswer: '',
    modelAnswer: '',
    score: null
  });
};

const deleteRow = (index) => {
  evaluationRows.value.splice(index, 1);
};

const expandRow = (row) => {
  // 展开行逻辑
  console.log('Expand row', row);
};

const handleBatchEvaluate = () => {
  // 批量评测逻辑
  console.log('Batch evaluate');
};

const handleClose = () => {
  visible.value = false;
  emit('close');
};

const handleSave = () => {
  emit('save', {
    systemPrompt: systemPrompt.value,
    evaluationRows: evaluationRows.value
  });
  handleClose();
};
</script>

<style scoped lang="scss">
.sample-detail-dialog {
  :deep(.el-dialog) {
    border-radius: 16px;
    overflow: hidden;
    background: linear-gradient(
      135deg,
      rgba(240, 247, 255, 0.98) 0%,
      rgba(250, 252, 255, 0.98) 100%
    );
    backdrop-filter: blur(20px);
    box-shadow: 
      0 20px 60px rgba(138, 156, 255, 0.25),
      inset 0 1px 0 rgba(255, 255, 255, 0.6);
  }

  :deep(.el-dialog__header) {
    padding: 0;
    border-bottom: 1px solid rgba(200, 215, 255, 0.3);
    background: linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.9) 0%,
      rgba(240, 247, 255, 0.9) 100%
    );
  }

  :deep(.el-dialog__body) {
    padding: 24px;
    background: #f9fafc;
  }

  :deep(.el-dialog__footer) {
    padding: 16px 24px;
    border-top: 1px solid rgba(200, 215, 255, 0.3);
    background: rgba(255, 255, 255, 0.8);
  }
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;

  .header-left {
    flex: 1;

    h3 {
      margin: 0 0 12px 0;
      font-size: 20px;
      font-weight: 600;
      color: #1a1a1a;
    }

    .header-meta {
      display: flex;
      align-items: center;
      gap: 12px;

      .version-tag {
        font-size: 16px;
        font-weight: 700;
        color: #1a1a1a;
      }
    }
  }

  .header-actions {
    display: flex;
    gap: 12px;
  }
}

.sample-detail-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;

  .section-title {
    font-size: 16px;
    font-weight: 600;
    color: #1a1a1a;
  }

  .info-icon {
    color: #8c8c8c;
    cursor: help;
  }
}

.prompt-section {
  background: white;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid rgba(200, 215, 255, 0.3);
  box-shadow: 0 2px 8px rgba(138, 156, 255, 0.08);

  .prompt-content {
    margin-top: 12px;
  }

  .prompt-input {
    :deep(.el-textarea__inner) {
      border-radius: 8px;
      border-color: rgba(200, 215, 255, 0.5);
      font-family: 'Monaco', 'Menlo', 'Consolas', monospace;
      line-height: 1.6;
    }
  }
}

.evaluation-section {
  background: white;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid rgba(200, 215, 255, 0.3);
  box-shadow: 0 2px 8px rgba(138, 156, 255, 0.08);
}

.evaluation-table {
  .table-header {
    display: grid;
    grid-template-columns: 40px 1fr 1fr 180px 100px;
    gap: 16px;
    padding: 12px 0;
    border-bottom: 2px solid rgba(200, 215, 255, 0.3);
    font-weight: 600;
    color: #1a1a1a;
    font-size: 14px;
  }

  .table-row {
    display: grid;
    grid-template-columns: 40px 1fr 1fr 180px 100px;
    gap: 16px;
    padding: 16px 0;
    border-bottom: 1px solid rgba(200, 215, 255, 0.2);
    align-items: start;

    &:hover {
      background: rgba(240, 247, 255, 0.5);
      border-radius: 8px;
    }
  }

  .col-checkbox {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .col-ideal,
  .col-model {
    .answer-input {
      :deep(.el-textarea__inner) {
        border-radius: 8px;
        border-color: rgba(200, 215, 255, 0.5);
        resize: vertical;
      }
    }
  }

  .model-answer-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;

    .settings-icon {
      margin-left: auto;
      color: #8c8c8c;
      cursor: pointer;

      &:hover {
        color: #5A7BC8;
      }
    }
  }

  .col-score {
    .score-select {
      width: 100%;
    }
  }

  .col-actions {
    display: flex;
    gap: 8px;
    align-items: center;
  }
}

.table-footer {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(200, 215, 255, 0.2);
}

.add-row-btn {
  border: 1px dashed rgba(138, 156, 255, 0.5);
  color: #5A7BC8;
  background: rgba(240, 247, 255, 0.5);

  &:hover {
    border-color: #5A7BC8;
    background: rgba(240, 247, 255, 0.8);
  }
}

// 自定义按钮样式
.custom-btn {
  background: linear-gradient(
    135deg,
    rgba(138, 156, 255, 0.1) 0%,
    rgba(180, 200, 255, 0.1) 100%
  );
  border: 1px solid rgba(138, 156, 255, 0.3);
  color: #5A7BC8;
  border-radius: 8px;
  padding: 8px 16px;
  font-weight: 500;
  transition: all 0.3s;

  &:hover {
    background: linear-gradient(
      135deg,
      rgba(138, 156, 255, 0.2) 0%,
      rgba(180, 200, 255, 0.2) 100%
    );
    border-color: rgba(138, 156, 255, 0.5);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(138, 156, 255, 0.2);
  }
}

.custom-btn-primary {
  background: linear-gradient(
    135deg,
    #5A7BC8 0%,
    #4A6BB8 100%
  );
  border: none;
  color: white;
  border-radius: 8px;
  padding: 10px 24px;
  font-weight: 500;
  transition: all 0.3s;
  box-shadow: 0 4px 12px rgba(90, 123, 200, 0.3);

  &:hover {
    background: linear-gradient(
      135deg,
      #4A6BB8 0%,
      #3A5BA8 100%
    );
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(90, 123, 200, 0.4);
  }
}

.custom-btn-secondary {
  background: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(200, 215, 255, 0.5);
  color: #5A7BC8;
  border-radius: 8px;
  padding: 10px 24px;
  font-weight: 500;
  transition: all 0.3s;

  &:hover {
    background: rgba(240, 247, 255, 0.9);
    border-color: rgba(138, 156, 255, 0.7);
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
