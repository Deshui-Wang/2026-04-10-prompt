<template>
  <PageSection
    title="少样本 (Few-shot) 样本库管理"
    description="集中管理高质量样本，支持 CSV 导入与一键注入 Prompt，系统自动提示多样性与相关性。"
  >
    <template #actions>
      <el-upload
        :auto-upload="false"
        :show-file-list="false"
        accept=".csv"
        @change="handleSampleCSVUpload"
      >
        <el-button :icon="Upload">导入 CSV</el-button>
      </el-upload>
    </template>
    <div class="sample-library fewshot-library-wrapper">
      <el-row :gutter="16">
        <el-col
          v-for="sample in visibleSamples"
          :key="sample.id"
          :xs="24"
          :sm="12"
          :md="8"
        >
          <div class="sample-card" @click="handleCardClick(sample)">
            <div class="sample-card-header">
              <h4>{{ sample.title }}</h4>
            </div>
            <p class="sample-description">{{ sample.question }}</p>
            <div class="sample-meta">
              <div class="meta-left">
                <span class="version-tag">{{ sample.version || 'V1' }}</span>
                <el-tag size="small" :type="getCategoryTagType(sample.typeLabel)" effect="plain" class="category-tag">
                  <el-icon><Document /></el-icon>
                  {{ sample.typeLabel }}
                </el-tag>
              </div>
              <div class="meta-right">
                <el-button class="batch-evaluate-btn" @click.stop="handleBatchEvaluate(sample)">
                  <el-icon><Document /></el-icon>
                  样本详情
                </el-button>
              </div>
            </div>
            <div class="sample-footer">
              <span class="edit-time">编辑于 {{ formatEditTime(sample.editTime) }}</span>
            </div>
          </div>
        </el-col>
      </el-row>
      <el-empty v-if="visibleSamples.length === 0" description="暂无样本" />
    </div>
  </PageSection>
</template>

<script setup>
import { ref, computed } from 'vue';
import { Upload, Document } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import PageSection from '@/components/layout/PageSection.vue';

const emit = defineEmits(['open-sample', 'batch-evaluate']);

const customSamples = ref([]);

const baseSampleLibrary = {
  marketing: [
    {
      id: 'm1',
      title: '短视频脚本',
      source: '平台模板',
      question: '为 30 秒视频撰写脚本，突出品牌记忆点',
      reasoning: '拆解画面 → 插入卖点 → 加 CTA',
      answer: '镜头 1：痛点；镜头 2：产品；镜头 3：行动号召',
      type: 'success',
      typeLabel: '营销',
      tokens: 120
    },
    {
      id: 'm2',
      title: '小红书标题',
      source: '官方示例',
      question: '给出 5 个高点击标题，面向职场女性',
      reasoning: '识别痛点 -> 加数字 -> 设计反差',
      answer: '示例标题列表……',
      type: 'warning',
      typeLabel: '营销',
      tokens: 90
    }
  ],
  code: [
    {
      id: 'c1',
      title: '订单聚合',
      source: '代码沙盒',
      question: '请用 Python 读取 CSV 并计算 GMV',
      reasoning: '读取 -> 清洗 -> groupby -> sum',
      answer: '示例代码片段',
      type: 'info',
      typeLabel: '数据',
      tokens: 140
    }
  ],
  research: [
    {
      id: 'r1',
      title: '文献综述',
      source: '研究模式',
      question: '总结三篇论文的共同观点',
      reasoning: '提取主题 -> 对比方法 -> 输出差异',
      answer: '结论 + 表格',
      type: 'success',
      typeLabel: '研究',
      tokens: 160
    }
  ]
};

const visibleSamples = computed(() => {
  const allBase = [
    ...(baseSampleLibrary.marketing || []),
    ...(baseSampleLibrary.code || []),
    ...(baseSampleLibrary.research || [])
  ];
  return [...allBase, ...customSamples.value];
});

const estimateTokens = (text) => Math.max(20, Math.ceil(text.length / 4));

const handleSampleCSVUpload = (uploadFile) => {
  const file = uploadFile?.raw || uploadFile;
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (event) => {
    const text = event.target?.result || '';
    const lines = text.split('\n').filter((line) => line.trim().length > 0);
    const imported = [];
    lines.forEach((line, index) => {
      const [title, question, reasoning, answer] = line.split(',');
      if (question && reasoning && answer) {
        imported.push({
          id: `custom-${Date.now()}-${index}`,
          title: title || `导入样本 ${index + 1}`,
          source: 'CSV 导入',
          question,
          reasoning,
          answer,
          type: 'info',
          typeLabel: '自定义',
          tokens: estimateTokens(question + reasoning + answer)
        });
      }
    });
    customSamples.value.push(...imported);
    ElMessage.success(`已导入 ${imported.length} 条样本`);
  };
  reader.readAsText(file, 'utf-8');
  return false;
};

const formatEditTime = (time) => {
  if (!time) {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${month}-${day} ${hours}:${minutes}`;
  }
  return time;
};

const getCategoryTagType = (typeLabel) => {
  const typeMap = {
    '营销': 'success',
    '研究': 'success',
    '数据': 'info',
    '自定义': 'warning'
  };
  return typeMap[typeLabel] || 'info';
};

const handleCardClick = (sample) => {
  emit('open-sample', sample);
};

const handleBatchEvaluate = (sample) => {
  emit('batch-evaluate', sample);
};
</script>

<style scoped>
.fewshot-library-wrapper {
  padding: 0;
  display: block;
}

.fewshot-library-wrapper .el-row {
  margin: 0;
}

.fewshot-library-wrapper .el-col {
  margin-bottom: 24px;
}

.sample-card {
  height: auto;
  min-height: 240px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid rgba(228, 231, 237, 0.8);
  border-radius: 16px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  background: linear-gradient(135deg, #ffffff 0%, #fafbfc 100%);
  cursor: pointer;
  position: relative;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.06);
  overflow: hidden;
}

.sample-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #4a90e2 0%, #764ba2 50%, #f093fb 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.sample-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(74, 144, 226, 0.12), 0 4px 8px rgba(0, 0, 0, 0.08);
  border-color: rgba(74, 144, 226, 0.3);
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fb 100%);
}

.sample-card:hover::before {
  opacity: 1;
}

.sample-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
  position: relative;
}

.sample-card-header h4 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: #1a1a1a;
  flex: 1;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  letter-spacing: -0.01em;
}

.sample-description {
  margin: 0;
  font-size: 14px;
  line-height: 1.7;
  color: #606266;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  min-height: 48px;
  flex: 1;
  padding: 12px;
  background: rgba(74, 144, 226, 0.03);
  border-radius: 8px;
  border-left: 3px solid rgba(74, 144, 226, 0.2);
}

.sample-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 0;
  flex-wrap: wrap;
  gap: 10px;
  padding-top: 12px;
  border-top: 1px solid rgba(228, 231, 237, 0.5);
}

.meta-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.version-tag {
  font-size: 13px;
  font-weight: 700;
  color: #4a90e2;
  line-height: 1;
  padding: 4px 10px;
  background: rgba(74, 144, 226, 0.1);
  border-radius: 6px;
  letter-spacing: 0.5px;
}

.category-tag {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 12px;
  font-size: 12px;
  border-radius: 8px;
  margin: 0;
  font-weight: 600;
  transition: all 0.2s ease;
}

.category-tag.el-tag--success {
  background: linear-gradient(135deg, rgba(103, 194, 58, 0.15) 0%, rgba(103, 194, 58, 0.08) 100%);
  border-color: rgba(103, 194, 58, 0.4);
  color: #52c41a;
  box-shadow: 0 1px 3px rgba(103, 194, 58, 0.15);
}

.category-tag.el-tag--success:hover {
  background: linear-gradient(135deg, rgba(103, 194, 58, 0.2) 0%, rgba(103, 194, 58, 0.12) 100%);
  transform: translateY(-1px);
  box-shadow: 0 2px 6px rgba(103, 194, 58, 0.25);
}

.category-tag.el-tag--warning {
  background: linear-gradient(135deg, rgba(230, 162, 60, 0.15) 0%, rgba(230, 162, 60, 0.08) 100%);
  border-color: rgba(230, 162, 60, 0.4);
  color: #fa8c16;
  box-shadow: 0 1px 3px rgba(230, 162, 60, 0.15);
}

.category-tag.el-tag--warning:hover {
  background: linear-gradient(135deg, rgba(230, 162, 60, 0.2) 0%, rgba(230, 162, 60, 0.12) 100%);
  transform: translateY(-1px);
  box-shadow: 0 2px 6px rgba(230, 162, 60, 0.25);
}

.category-tag.el-tag--info {
  background: linear-gradient(135deg, rgba(74, 144, 226, 0.15) 0%, rgba(74, 144, 226, 0.08) 100%);
  border-color: rgba(74, 144, 226, 0.4);
  color: #4a90e2;
  box-shadow: 0 1px 3px rgba(74, 144, 226, 0.15);
}

.category-tag.el-tag--info:hover {
  background: linear-gradient(135deg, rgba(74, 144, 226, 0.2) 0%, rgba(74, 144, 226, 0.12) 100%);
  transform: translateY(-1px);
  box-shadow: 0 2px 6px rgba(74, 144, 226, 0.25);
}

.batch-evaluate-btn {
  background: linear-gradient(135deg, #f8f9fb 0%, #f0f2f5 100%);
  border: 1px solid rgba(220, 223, 230, 0.8);
  color: #606266;
  border-radius: 8px;
  padding: 6px 14px;
  font-size: 12px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 5px;
  transition: all 0.2s ease;
  height: auto;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}

.batch-evaluate-btn:hover {
  background: linear-gradient(135deg, #4a90e2 0%, #764ba2 100%);
  border-color: transparent;
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(74, 144, 226, 0.3);
  transform: translateY(-1px);
}

.sample-footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid rgba(228, 231, 237, 0.5);
}

.footer-left {
  display: flex;
  align-items: center;
  gap: 6px;
}

.user-avatar {
  background: linear-gradient(135deg, #4a90e2 0%, #764ba2 100%);
  color: white;
  font-size: 11px;
  font-weight: 600;
  flex-shrink: 0;
  box-shadow: 0 2px 4px rgba(74, 144, 226, 0.2);
}

.user-info {
  font-size: 12px;
  color: #606266;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 150px;
  font-weight: 500;
}

.edit-time {
  font-size: 12px;
  color: #909399;
  white-space: nowrap;
  font-weight: 400;
}
</style>

