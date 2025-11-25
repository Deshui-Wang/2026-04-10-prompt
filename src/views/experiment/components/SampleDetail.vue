<template>
  <el-dialog
    v-model="visible"
    :title="sampleGroup.title"
    width="92%"
    :close-on-click-modal="false"
    class="sample-detail-dialog"
    @close="handleClose"
  >
    <template #header>
      <div class="dialog-header">
        <div class="header-left">
          <h3>{{ sampleGroup.title }}</h3>
          <p class="group-description">{{ sampleGroup.description }}</p>
          <div class="group-tags">
            <el-tag
              v-for="tag in sampleGroup.tags"
              :key="tag"
              size="small"
              type="info"
              effect="plain"
            >
              {{ tag }}
            </el-tag>
          </div>
        </div>
        <div class="header-actions">
          <div class="stat">
            <span class="label">样本数量</span>
            <span class="value">{{ sampleGroup.samples.length }}</span>
          </div>
          <div class="stat">
            <span class="label">总 Token</span>
            <span class="value">{{ totalGroupTokens }} tokens</span>
          </div>
          <div class="stat">
            <span class="label">正例/反例</span>
            <span class="value">{{ positiveCount }}/{{ negativeCount }}</span>
          </div>
        </div>
      </div>
    </template>

    <div class="sample-detail-content">
      <div class="section-card overview-section">
        <div class="overview-left">
          <div class="section-title">结构化数据</div>
          <p class="overview-text">
            {{ sampleGroup.mission }}
          </p>
          <div class="meta-line">
            <el-icon><InfoFilled /></el-icon>
            <span>当前卡片聚焦于同一业务场景，可直接组合为 Few-Shot Prompt。</span>
          </div>
        </div>
        <div class="overview-right">
          <div class="metric-card">
            <span class="metric-label">Token 预算</span>
            <span class="metric-value">{{ sampleGroup.tokenBudget }} tokens</span>
            <el-progress
              :percentage="tokenUsagePercent"
              :status="tokenUsagePercent > 100 ? 'exception' : 'success'"
              :stroke-width="6"
            />
            <small>当前组消耗 {{ totalGroupTokens }} tokens</small>
          </div>
          <div class="metric-card">
            <span class="metric-label">召回表现</span>
            <div class="metric-value">
              {{ sampleGroup.performanceRecall }}%
            </div>
            <small>最近 30 天评测</small>
          </div>
        </div>
      </div>

      <div class="section-card variables-section">
        <div class="section-header">
          <span class="section-title">变量 / 槽位映射</span>
          <el-tag size="small" type="success">{{ sampleGroup.variables.length }} 个槽位</el-tag>
        </div>
        <el-table :data="sampleGroup.variables" border size="small">
          <el-table-column prop="key" label="变量" width="160">
            <template #default="{ row }">
              <span class="token-chip">{{ row.key }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="label" label="含义" />
          <el-table-column prop="sample" label="示例值" />
          <el-table-column prop="notes" label="说明" />
        </el-table>
      </div>

      <div class="section-card sample-list">
        <div class="section-header space-between">
          <div class="left">
            <span class="section-title">样本单元</span>
            <el-tag size="small" type="info">{{ selectionStats.count }} 个已选</el-tag>
            <el-tag size="small" type="warning">{{ selectionStats.tokens }} tokens</el-tag>
          </div>
          <div class="right">
            <el-checkbox v-model="allSelected">全选当前组</el-checkbox>
            <el-button text type="primary" @click="clearSelection" :disabled="!selectionStats.count">
              清空选择
            </el-button>
          </div>
        </div>

        <div
          v-for="(item, index) in sampleGroup.samples"
          :key="item.id"
          class="sample-card"
          :class="[`sample-card--${item.type}`, { 'is-expanded': item.expanded }]"
        >
          <div class="sample-card-header">
            <div class="header-info">
              <el-checkbox v-model="item.selected" />
              <div class="title-block">
                <div class="title-line">
                  <h4>{{ item.name }}</h4>
                  <el-tag
                    size="small"
                    :type="item.type === 'positive' ? 'success' : 'danger'"
                  >
                    {{ item.type === 'positive' ? '正例' : '反例' }}
                  </el-tag>
                  <span class="token-pill">{{ item.tokens }} tokens</span>
                </div>
                <div class="sub-line">
                  <el-tag
                    v-for="tag in item.tags"
                    :key="tag"
                    size="small"
                    effect="plain"
                  >
                    {{ tag }}
                  </el-tag>
                </div>
              </div>
            </div>
            <div class="header-controls">
              <el-select
                v-model="item.type"
                placeholder="类型"
                size="small"
                class="control-item"
              >
                <el-option label="正例" value="positive" />
                <el-option label="反例" value="negative" />
              </el-select>
              <el-rate
                v-model="item.rating"
                allow-half
                :max="5"
                class="control-item"
              />
              <el-input-number
                v-model="item.usageCount"
                :min="0"
                size="small"
                class="control-item"
              />
              <div class="reorder">
                <el-button
                  text
                  :disabled="index === 0"
                  @click="reorderSample(index, -1)"
                >
                  <el-icon><ArrowUp /></el-icon>
                </el-button>
                <el-button
                  text
                  :disabled="index === sampleGroup.samples.length - 1"
                  @click="reorderSample(index, 1)"
                >
                  <el-icon><ArrowDown /></el-icon>
                </el-button>
              </div>
            </div>
          </div>

          <div class="sample-card-body" v-show="item.expanded">
            <div class="content-block">
              <div class="block-header">
                <span>推理过程 (Chain-of-Thought)</span>
                <el-tag size="small" type="primary">CoT</el-tag>
              </div>
              <ul class="reasoning-list">
                <li v-for="step in item.reasoningSteps" :key="step.title">
                  <strong>{{ step.title }}</strong>
                  <p>{{ step.content }}</p>
                </li>
              </ul>
            </div>

            <div class="content-block">
              <div class="block-header">
                <span>示例答案</span>
                <el-tag size="small" type="info">{{ item.style }}</el-tag>
              </div>
              <el-input
                v-model="item.exampleAnswer"
                type="textarea"
                :rows="4"
                resize="none"
              />
            </div>

            <div class="content-block">
              <div class="block-header">
                <span>变量映射</span>
                <small>高亮当前样本的槽位值</small>
              </div>
              <div class="variable-chips">
                <el-tag
                  v-for="variable in item.variables"
                  :key="variable.key"
                  effect="dark"
                  type="info"
                >
                  {{ variable.key }} → {{ variable.value }}
                </el-tag>
              </div>
            </div>

            <div class="content-block notes-block">
              <el-input
                v-model="item.notes"
                type="textarea"
                :rows="2"
                placeholder="记录使用反馈或注意事项..."
              />
            </div>
          </div>

          <div class="sample-card-footer">
            <div class="footer-meta">
              <el-text type="info" size="small">
                最近引用 {{ item.lastUsed }} · 使用 {{ item.usageCount }} 次
              </el-text>
            </div>
            <el-button text type="primary" @click="toggleExpand(item)">
              <el-icon :class="{ rotated: item.expanded }"><ArrowDown /></el-icon>
              {{ item.expanded ? '收起详情' : '展开详情' }}
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <div class="footer-left">
          <div class="selection-summary">
            <strong>已选 {{ selectionStats.count }} 个样本</strong>
            <span>共 {{ selectionStats.tokens }} tokens</span>
          </div>
        </div>
        <div class="footer-actions">
          <el-button class="custom-btn-secondary" @click="handleClose">取消</el-button>
          <el-button
            class="custom-btn"
            :disabled="!selectionStats.count"
            @click="handleInjectSelected"
          >
            注入选中样本
          </el-button>
          <el-button class="custom-btn-primary" type="primary" @click="handleSave">
            保存修改
          </el-button>
        </div>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import {
  InfoFilled,
  ArrowDown,
  ArrowUp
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

const emit = defineEmits(['update:modelValue', 'close', 'save', 'inject']);

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
});

const createMockSampleGroup = () => ({
  id: 'group-marketing-001',
  title: '美妆新品营销样本组',
  description: '针对新款唇釉的跨平台营销素材，覆盖正向和反向示例，强调情绪化叙事与数据支撑。',
  mission: '帮助模型生成带有推理过程的营销文案，能根据不同平台语气调度内容，同时控制在 600 tokens 内。',
  tags: ['营销', '美妆', '数据驱动'],
  tokenBudget: 600,
  performanceRecall: 92,
  variables: [
    { key: '{product_name}', label: '产品名称', sample: '星光镜面唇釉', notes: '核心卖点必须出现' },
    { key: '{audience}', label: '目标人群', sample: '白领女性', notes: '可替换为具体客群' },
    { key: '{scenario}', label: '使用场景', sample: '通勤补妆', notes: '影响故事背景' },
    { key: '{cta}', label: '行动号召', sample: '立即预约试色', notes: '保持一句话' }
  ],
  samples: [
    {
      id: 'sample-positive-01',
      name: '小红书种草文案',
      style: '情绪化共鸣',
      type: 'positive',
      tags: ['营销', '种草', '小红书'],
      tokens: 128,
      rating: 4.5,
      usageCount: 86,
      lastUsed: '2 小时前',
      selected: true,
      expanded: true,
      reasoningSteps: [
        { title: '洞察', content: '分析目标人群对通勤场景下妆容持久的痛点。' },
        { title: '对比', content: '引用行业数据说明镜面质地的独特性。' },
        { title: '故事', content: '塑造真实用户通勤前后的状态变化。' },
        { title: 'CTA', content: '引导立即收藏与预约试色。' }
      ],
      exampleAnswer: '通勤路上最怕口红暗沉...（此处省略示例文案）',
      variables: [
        { key: '{product_name}', value: '星光镜面唇釉' },
        { key: '{audience}', value: '白领女性' },
        { key: '{scenario}', value: '通勤补妆' },
        { key: '{cta}', value: '立即预约试色' }
      ],
      notes: '优先作为首个示例，突出正面表现。'
    },
    {
      id: 'sample-positive-02',
      name: '抖音口播脚本',
      style: '数据型说服',
      type: 'positive',
      tags: ['短视频', '脚本', '数据'],
      tokens: 152,
      rating: 4,
      usageCount: 42,
      lastUsed: '1 天前',
      selected: false,
      expanded: false,
      reasoningSteps: [
        { title: '开场', content: '抓住注意力，引入痛点问题。' },
        { title: '证据', content: '引用试色实验和持久度数据。' },
        { title: '体验', content: '模拟真实使用体验，突出镜面光泽。' },
        { title: '转化', content: '以限时福利推动下单。' }
      ],
      exampleAnswer: '镜面唇釉到底值不值得买？我做了 12 小时的持久实验...（此处省略）',
      variables: [
        { key: '{product_name}', value: '星光镜面唇釉' },
        { key: '{scenario}', value: '直播试色' },
        { key: '{cta}', value: '点击下方链接' }
      ],
      notes: ''
    },
    {
      id: 'sample-negative-01',
      name: '低质量示例（反例）',
      style: '泛泛口语',
      type: 'negative',
      tags: ['反例', '低质', '警示'],
      tokens: 96,
      rating: 2.5,
      usageCount: 5,
      lastUsed: '5 天前',
      selected: false,
      expanded: false,
      reasoningSteps: [
        { title: '问题', content: '缺少具体数据支撑，语言空洞。' },
        { title: '后果', content: '容易触发平台审查，转化率低。' }
      ],
      exampleAnswer: '这款唇釉超级好看，姐妹们赶紧入！没有它真的会后悔...（示例）',
      variables: [
        { key: '{product_name}', value: '某唇釉' },
        { key: '{cta}', value: '快来买' }
      ],
      notes: '用于强调不建议的写法，辅助模型对比学习。'
    }
  ]
});

const enrichSampleGroup = (group) => {
  if (!group) return createMockSampleGroup();
  const fallback = createMockSampleGroup();
  return {
    ...fallback,
    ...group,
    variables: group.variables?.length ? group.variables : fallback.variables,
    samples: (group.samples && group.samples.length ? group.samples : fallback.samples).map((item, index) => ({
      ...fallback.samples[index % fallback.samples.length],
      ...item,
      selected: item.selected ?? false,
      expanded: item.expanded ?? false
    }))
  };
};

const sampleGroup = ref(createMockSampleGroup());

watch(
  () => props.sample,
  (newSample) => {
    sampleGroup.value = enrichSampleGroup(newSample);
  },
  { immediate: true, deep: true }
);

const allSelected = computed({
  get: () =>
    sampleGroup.value.samples.length > 0 &&
    sampleGroup.value.samples.every((sample) => sample.selected),
  set: (val) => {
    sampleGroup.value.samples.forEach((sample) => {
      sample.selected = val;
    });
  }
});

const selectedSamples = computed(() =>
  sampleGroup.value.samples.filter((sample) => sample.selected)
);

const selectionStats = computed(() => ({
  count: selectedSamples.value.length,
  tokens: selectedSamples.value.reduce((sum, sample) => sum + (sample.tokens || 0), 0)
}));

const totalGroupTokens = computed(() =>
  sampleGroup.value.samples.reduce((sum, sample) => sum + (sample.tokens || 0), 0)
);

const tokenUsagePercent = computed(() => {
  if (!sampleGroup.value.tokenBudget) return 0;
  return Math.min(
    120,
    Math.round((totalGroupTokens.value / sampleGroup.value.tokenBudget) * 100)
  );
});

const positiveCount = computed(
  () => sampleGroup.value.samples.filter((sample) => sample.type === 'positive').length
);

const negativeCount = computed(
  () => sampleGroup.value.samples.filter((sample) => sample.type === 'negative').length
);

const toggleExpand = (item) => {
  item.expanded = !item.expanded;
};

const clearSelection = () => {
  sampleGroup.value.samples.forEach((sample) => {
    sample.selected = false;
  });
};

const reorderSample = (index, direction) => {
  const targetIndex = index + direction;
  if (targetIndex < 0 || targetIndex >= sampleGroup.value.samples.length) return;
  const list = [...sampleGroup.value.samples];
  [list[index], list[targetIndex]] = [list[targetIndex], list[index]];
  sampleGroup.value.samples = list;
};

const handleInjectSelected = () => {
  if (!selectionStats.value.count) return;
  emit('inject', {
    groupId: sampleGroup.value.id,
    samples: selectedSamples.value
  });
};

const handleClose = () => {
  visible.value = false;
  emit('close');
};

const handleSave = () => {
  emit('save', sampleGroup.value);
  handleClose();
};
</script>

<style scoped lang="scss">
.sample-detail-dialog {
  :deep(.el-dialog) {
    border-radius: 16px;
    overflow: hidden;
    background: #f6f9ff;
  }

  :deep(.el-dialog__header) {
    padding: 0;
    border-bottom: 1px solid rgba(90, 123, 200, 0.2);
    background: white;
  }

  :deep(.el-dialog__body) {
    padding: 24px;
    background: #f6f9ff;
  }

  :deep(.el-dialog__footer) {
    padding: 16px 24px;
    background: white;
    border-top: 1px solid rgba(90, 123, 200, 0.12);
  }
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  padding: 24px;

  .header-left {
    flex: 1;

    h3 {
      margin: 0 0 12px 0;
      font-size: 22px;
      font-weight: 600;
      color: #1a1a1a;
    }

    .group-description {
      margin: 0 0 12px 0;
      color: #5b6275;
      line-height: 1.6;
    }

    .group-tags {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
  }

  .header-actions {
    display: flex;
    gap: 16px;

    .stat {
      background: #f0f5ff;
      border-radius: 12px;
      padding: 12px 16px;
      min-width: 120px;

      .label {
        display: block;
        font-size: 12px;
        color: #5b6275;
      }

      .value {
        font-size: 20px;
        font-weight: 600;
        color: #1a1a1a;
      }
    }
  }
}

.sample-detail-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.section-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  border: 1px solid rgba(90, 123, 200, 0.12);
  box-shadow: 0 10px 40px rgba(90, 123, 200, 0.08);
}

.section-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;

  &.space-between {
    justify-content: space-between;

    .left,
    .right {
      display: flex;
      align-items: center;
      gap: 12px;
    }
  }

  .section-title {
    font-size: 16px;
    font-weight: 600;
    color: #1a1a1a;
  }
}

.overview-section {
  display: flex;
  gap: 24px;

  .overview-left {
    flex: 1;

    .section-title {
      font-size: 16px;
      font-weight: 600;
      margin-bottom: 8px;
    }

    .overview-text {
      margin: 0 0 12px 0;
      color: #414a64;
      line-height: 1.6;
    }

    .meta-line {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: #5b6275;
    }
  }

  .overview-right {
    width: 320px;
    display: flex;
    flex-direction: column;
    gap: 16px;

    .metric-card {
      background: #f8f9ff;
      border-radius: 12px;
      padding: 16px;
      border: 1px solid rgba(90, 123, 200, 0.1);

      .metric-label {
        font-size: 12px;
        color: #5b6275;
      }

      .metric-value {
        font-size: 20px;
        font-weight: 600;
        color: #1a1a1a;
      }

      small {
        color: #8a91a7;
      }
    }
  }
}

.token-chip {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(90, 123, 200, 0.1);
  color: #3b4c8c;
  font-weight: 500;
}

.sample-card {
  border: 1px solid rgba(90, 123, 200, 0.14);
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 16px;
  background: #fdfdff;
  transition: border-color 0.2s, box-shadow 0.2s;

  &.sample-card--negative {
    border-color: rgba(255, 99, 132, 0.4);
    background: #fff8f8;
  }

  &.is-expanded {
    box-shadow: 0 12px 32px rgba(90, 123, 200, 0.15);
  }
}

.sample-card-header {
  display: flex;
  justify-content: space-between;
  gap: 16px;

  .header-info {
    display: flex;
    gap: 12px;
    flex: 1;

    h4 {
      margin: 0;
      font-size: 16px;
      color: #1a1a1a;
    }

    .title-block {
      flex: 1;

      .title-line {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .sub-line {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 8px;
      }
    }
  }

  .header-controls {
    display: flex;
    align-items: center;
    gap: 12px;

    .control-item {
      min-width: 140px;
    }

    .reorder {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
  }
}

.token-pill {
  background: rgba(90, 123, 200, 0.12);
  color: #3b4c8c;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 12px;
}

.sample-card-body {
  margin-top: 16px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;

  .content-block {
    background: white;
    border-radius: 12px;
    border: 1px solid rgba(90, 123, 200, 0.12);
    padding: 16px;

    .block-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 12px;
      font-weight: 600;
      color: #1a1a1a;

      small {
        font-weight: 400;
        color: #8a91a7;
      }
    }
  }

  .reasoning-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;

    li {
      background: #f6f8ff;
      border-radius: 8px;
      padding: 10px 12px;

      strong {
        display: block;
        font-size: 13px;
        margin-bottom: 4px;
      }

      p {
        margin: 0;
        font-size: 13px;
        color: #5b6275;
      }
    }
  }
}

.variable-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.notes-block :deep(.el-textarea__inner) {
  min-height: 80px;
}

.sample-card-footer {
  margin-top: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid rgba(90, 123, 200, 0.12);
  padding-top: 12px;

  .footer-meta {
    color: #8a91a7;
    font-size: 12px;
  }

  .rotated {
    transform: rotate(180deg);
  }
}

.dialog-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;

  .selection-summary {
    display: flex;
    flex-direction: column;
    color: #5b6275;

    strong {
      font-size: 16px;
      color: #1a1a1a;
    }
  }

  .footer-actions {
    display: flex;
    gap: 12px;
  }
}

.custom-btn {
  background: rgba(90, 123, 200, 0.1);
  border: 1px solid rgba(90, 123, 200, 0.4);
  color: #3b4c8c;
}

.custom-btn-primary {
  background: linear-gradient(135deg, #5a7bc8, #4a6bb8);
  border: none;
  color: white;
}

.custom-btn-secondary {
  background: white;
  border: 1px solid rgba(90, 123, 200, 0.4);
  color: #3b4c8c;
}
</style>
