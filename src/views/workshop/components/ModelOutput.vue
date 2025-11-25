<template>
  <div class="model-output" :class="{ compact }">
    <el-empty v-if="!result" description="暂无输出" :image-size="compact ? 80 : 100" />

    <div v-else class="output-container">
      <!-- 元数据 -->
      <div class="output-meta">
        <el-space wrap>
          <el-tag size="small" type="info">
            <el-icon><Timer /></el-icon>
            {{ result.meta.responseTime.toFixed(2) }}s
          </el-tag>
          <el-tag size="small" type="success">
            <el-icon><Coin /></el-icon>
            {{ result.meta.tokens }} tokens
          </el-tag>
          <el-tag size="small">
            {{ result.output.length }} 字符
          </el-tag>
        </el-space>
      </div>

      <!-- 输出内容 -->
      <div class="output-content" :class="{ 'compact-content': compact }">
        <div v-if="formatMode === 'markdown'" v-html="formattedOutput" class="markdown-body"></div>
        <pre v-else-if="formatMode === 'code'" class="code-block">{{ result.output }}</pre>
        <div v-else class="plain-text">{{ result.output }}</div>
      </div>

      <!-- 操作按钮 -->
      <div class="output-actions">
        <el-space wrap>
          <!-- 格式切换 -->
          <el-radio-group v-model="formatMode" size="small">
            <el-radio-button value="plain">
              <el-icon><Document /></el-icon>
              纯文本
            </el-radio-button>
            <el-radio-button value="markdown">
              <el-icon><Postcard /></el-icon>
              Markdown
            </el-radio-button>
            <el-radio-button value="code">
              <el-icon><ChatLineSquare /></el-icon>
              代码
            </el-radio-button>
          </el-radio-group>

          <el-divider direction="vertical" />

          <!-- 基础操作 -->
          <el-button size="small" @click="emit('copy', modelId)">
            <el-icon><DocumentCopy /></el-icon>
            复制
          </el-button>
          
          <el-button size="small" @click="emit('save', modelId)">
            <el-icon><Collection /></el-icon>
            保存
          </el-button>

          <el-button size="small" type="primary" @click="emit('send-to-evaluation', modelId)">
            <el-icon><DataAnalysis /></el-icon>
            转至评估
          </el-button>

          <!-- 更多操作 -->
          <el-dropdown trigger="click">
            <el-button size="small">
              更多 <el-icon><ArrowDown /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="regenerate">
                  <el-icon><Refresh /></el-icon>
                  重新生成
                </el-dropdown-item>
                <el-dropdown-item @click="translate">
                  <el-icon><Switch /></el-icon>
                  翻译
                </el-dropdown-item>
                <el-dropdown-item divided @click="showDiff">
                  <el-icon><Operation /></el-icon>
                  与其他对比
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </el-space>
      </div>

      <!-- 质量分析 (非紧凑模式) -->
      <div v-if="!compact && showAnalysis" class="quality-analysis">
        <el-divider content-position="left">质量分析</el-divider>
        <el-descriptions :column="2" size="small" border>
          <el-descriptions-item label="可读性">
            <el-progress
              :percentage="qualityMetrics.readability"
              :color="getQualityColor(qualityMetrics.readability)"
              :stroke-width="8"
            />
          </el-descriptions-item>
          <el-descriptions-item label="完整性">
            <el-progress
              :percentage="qualityMetrics.completeness"
              :color="getQualityColor(qualityMetrics.completeness)"
              :stroke-width="8"
            />
          </el-descriptions-item>
          <el-descriptions-item label="准确性">
            <el-progress
              :percentage="qualityMetrics.accuracy"
              :color="getQualityColor(qualityMetrics.accuracy)"
              :stroke-width="8"
            />
          </el-descriptions-item>
          <el-descriptions-item label="创造性">
            <el-progress
              :percentage="qualityMetrics.creativity"
              :color="getQualityColor(qualityMetrics.creativity)"
              :stroke-width="8"
            />
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import {
  Timer,
  Coin,
  Document,
  Postcard,
  DocumentCopy,
  Collection,
  DataAnalysis,
  ArrowDown,
  Refresh,
  Switch,
  Operation,
  ChatLineSquare
} from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { marked } from 'marked';

const props = defineProps({
  modelId: String,
  result: Object,
  compact: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['regenerate', 'rate', 'copy']);

const formatMode = ref('plain');
const showAnalysis = ref(true);

// 模拟质量指标（实际应该由后端分析）
const qualityMetrics = computed(() => {
  if (!props.result) return { readability: 0, completeness: 0, accuracy: 0, creativity: 0 };
  
  const output = props.result.output;
  const length = output.length;
  
  return {
    readability: Math.min(100, Math.round((length / 10) + Math.random() * 20 + 60)),
    completeness: Math.min(100, Math.round((length / 8) + Math.random() * 15 + 65)),
    accuracy: Math.min(100, Math.round(Math.random() * 20 + 70)),
    creativity: Math.min(100, Math.round(Math.random() * 30 + 60))
  };
});

const formattedOutput = computed(() => {
  if (!props.result) return '';
  
  if (formatMode.value === 'markdown') {
    try {
      return marked(props.result.output);
    } catch (error) {
      return props.result.output.replace(/\n/g, '<br>');
    }
  }
  
  return props.result.output;
});

const getQualityColor = (score) => {
  if (score >= 80) return '#67C23A';
  if (score >= 60) return '#E6A23C';
  return '#F56C6C';
};

const regenerate = () => {
  ElMessage.info('重新生成功能开发中');
};

const translate = () => {
  ElMessage.info('翻译功能开发中');
};

const showDiff = () => {
  ElMessage.info('对比功能开发中');
};
</script>

<style scoped>
.model-output {
  min-height: 200px;
}

.model-output.compact {
  min-height: 150px;
}

.output-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.output-meta {
  padding: 8px 0;
}

.output-content {
  padding: 16px;
  background: var(--el-fill-color-lighter);
  border-radius: 8px;
  min-height: 200px;
  max-height: 500px;
  overflow-y: auto;
  line-height: 1.8;
}

.output-content.compact-content {
  min-height: 150px;
  max-height: 300px;
}

.plain-text {
  white-space: pre-wrap;
  word-wrap: break-word;
}

.markdown-body {
  font-size: 14px;
}

.markdown-body :deep(h1),
.markdown-body :deep(h2),
.markdown-body :deep(h3) {
  margin-top: 16px;
  margin-bottom: 8px;
}

.markdown-body :deep(p) {
  margin: 8px 0;
}

.markdown-body :deep(code) {
  background: rgba(0, 0, 0, 0.05);
  padding: 2px 6px;
  border-radius: 3px;
  font-family: 'Courier New', monospace;
}

.markdown-body :deep(pre) {
  background: rgba(0, 0, 0, 0.05);
  padding: 12px;
  border-radius: 6px;
  overflow-x: auto;
}

.code-block {
  margin: 0;
  font-family: 'Courier New', monospace;
  font-size: 13px;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.output-actions {
  padding-top: 12px;
  border-top: 1px solid var(--el-border-color-lighter);
}

.quality-analysis {
  margin-top: 16px;
}
</style>
