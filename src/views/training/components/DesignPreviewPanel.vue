<template>
  <PageSection
    title="创意设计预览室"
    description="结合 DALL·E / Midjourney / Wenzhong 等模型，实时预览视觉 Prompt 效果并记录迭代历史。"
    status="info"
  >
    <div class="design-lab">
      <div class="design-config">
        <el-form label-position="top">
          <el-form-item label="选择模型">
            <el-select v-model="selectedDesignModel">
              <el-option
                v-for="model in designModels"
                :key="model.value"
                :label="model.label"
                :value="model.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="画面描述 Prompt">
            <el-input
              v-model="designPrompt"
              type="textarea"
              :rows="4"
              placeholder="描述主体、材质、光线、构图、配色等要素..."
            />
          </el-form-item>
          <div class="design-actions">
            <el-button type="primary" @click="generateDesignPreview">生成预览</el-button>
            <el-button text @click="applyDesignTemplate">套用视觉模板</el-button>
          </div>
        </el-form>
      </div>
      <div class="design-preview">
        <div class="preview-card" v-if="designPreview">
          <img :src="designPreview.url" alt="design preview" />
          <div class="preview-meta">
            <span>{{ designPreview.caption }}</span>
            <el-tag v-for="tag in designPreview.tags" :key="tag" size="small">{{ tag }}</el-tag>
          </div>
        </div>
        <el-empty v-else description="生成后可预览效果" />
        <el-divider />
        <h4>迭代历史</h4>
        <el-timeline>
          <el-timeline-item
            v-for="history in designHistory"
            :key="history.id"
            :timestamp="history.time"
          >
            {{ history.summary }}
          </el-timeline-item>
        </el-timeline>
      </div>
    </div>
  </PageSection>
</template>

<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import PageSection from '@/components/layout/PageSection.vue';

const designModels = [
  { label: 'DALL·E 3', value: 'dalle' },
  { label: 'Midjourney v6', value: 'midjourney' },
  { label: '文生图·通义万相', value: 'wanxiang' }
];

const selectedDesignModel = ref(designModels[0].value);
const designPrompt = ref('为 618 电商节设计一张赛博感紫色海报，展示智能助手。');
const designPreview = ref(null);
const designHistory = ref([]);

const generateDesignPreview = () => {
  designPreview.value = {
    url: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&w=800&q=80',
    caption: `${selectedDesignModel.value.toUpperCase()} · 赛博城市光影`,
    tags: ['霓虹', '紫色调', '未来感']
  };
  designHistory.value.unshift({
    id: Date.now(),
    time: new Date().toLocaleTimeString(),
    summary: `输出 ${selectedDesignModel.value} 预览 · 关键词 ${designPrompt.value.slice(0, 12)}...`
  });
  ElMessage.success('已生成预览，可根据效果继续优化 Prompt');
};

const applyDesignTemplate = () => {
  designPrompt.value = [
    '主体：亚洲女性站在发光 HUD 前，手持平板展示数据',
    '场景：夜间城市高楼，霓虹折射，地面有倒影',
    '风格：赛博朋克 + 商业科技，色调#7B61FF',
    '构图：前景人物 60%，背景虚化，添加中文 Slogan “AI 驾驭训练营”'
  ].join('\n');
};
</script>

<style scoped>
.design-lab {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 24px;
}

.design-config {
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 20px;
  padding: 20px;
  background: #fff;
}

.design-preview {
  border: 1px dashed var(--el-border-color);
  border-radius: 20px;
  padding: 20px;
  background: #f8fafc;
}

.preview-card {
  position: relative;
  border-radius: 16px;
  overflow: hidden;
  margin-bottom: 16px;
}

.preview-card img {
  width: 100%;
  display: block;
}

.preview-meta {
  position: absolute;
  left: 16px;
  bottom: 16px;
  background: rgba(15, 23, 42, 0.6);
  color: #fff;
  padding: 12px;
  border-radius: 12px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.design-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

@media (max-width: 768px) {
  .design-actions {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>

