<template>
  <div class="asset-library">
    <header class="page-header">
      <div>
        <p class="eyebrow">Prompt Registry</p>
        <h1>提示词资产库</h1>
        <p class="subtitle">已经发布的提示词资产库，快速浏览与复用优秀模版。</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" class="create-btn" @click="goToWorkshop">
          <el-icon><Plus /></el-icon>
          创建新提示词
        </el-button>
      </div>
    </header>

    <div class="toolbar">
      <div class="view-toggle">
        <button
          v-for="mode in viewModes"
          :key="mode.value"
          :class="['toggle-btn', { active: viewMode === mode.value }]"
          @click="viewMode = mode.value"
        >
          <el-icon><component :is="mode.icon" /></el-icon>
        </button>
      </div>
      <el-input
        v-model="searchKeyword"
        placeholder="搜索提示词..."
        class="search-input"
        clearable
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
    </div>

    <section v-if="viewMode === 'grid'" class="asset-grid">
      <article
        v-for="asset in assetsList"
        :key="asset.id"
        class="asset-card"
      >
        <div class="asset-card-header">
          <div class="status-tags">
            <span class="category-pill">{{ filterFields(asset.classification, 'classification') }}</span>
          </div>
          <el-dropdown @click.stop>
            <span class="more-anchor">
              <el-icon><MoreFilled /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item>查看详情</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>

        <h3 class="asset-title">{{ asset.promptTitle }}</h3>
        <p class="asset-desc">{{ asset.promptContent }}</p>

        <div class="asset-meta">
          <span>{{ formatDisplayTime(asset.createTime) }}</span>
        </div>

      </article>
    </section>

    <section v-else class="asset-table">
      <div class="table-header">
        <span>名称</span>
        <span>分类</span>
        <span>状态</span>
        <span>创建者</span>
        <span>更新时间</span>
      </div>
      <div v-for="asset in assetsList" :key="asset.id" class="table-row">
        <div>
          <p class="row-title">{{ asset.title }}</p>
          <p class="row-desc">{{ asset.description }}</p>
        </div>
        <span class="category-pill">{{ asset.categoryLabel }}</span>
        <span class="status-pill inline" :class="asset.status">
          {{ asset.status === 'published' ? '已发布' : '草稿' }}
        </span>
        <span>{{ asset.author }}</span>
        <span>{{ asset.publishedAt }}</span>
      </div>
    </section>

  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue';
import { Plus, Grid, List, Search, MoreFilled, View, Download, StarFilled } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { useRouter } from 'vue-router';
import { promptApi } from '@/api';

const router = useRouter();
const viewMode = ref('grid');
const searchKeyword = ref('');
const assetsList = ref([]);

const viewModes = [
  { label: '网格', value: 'grid', icon: Grid },
  { label: '列表', value: 'list', icon: List }
];

// 获取列表
const getList = async () => {
  const res = await promptApi.aiPromptAssetList({
    type: 0,
    pageNum: 1,
    pageSize: 10
  })
  assetsList.value = res.data;
}
// 跳转工作台
const goToWorkshop = () => {
  router.push({ path: '/home' });
};
// 过滤字段显示
const filterFields = (val, field) => {
  const mapping = {
    classification: {
      0: '文本',
      1: '视觉',
      2: '对话',
    },
    difficulty: {
      1: '简单',
      2: '中等',
      3: '困难',
    },
  };
  return mapping[field][val] || '未知';
};
// 格式化显示时间
const formatDisplayTime = (date) => {
  const target = typeof date === "string" ? new Date(date) : date;
  return target.toLocaleString();
};

onMounted(() => {
  getList();
});

</script>

<style scoped>
.asset-library {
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
  flex-wrap: wrap;
  gap: 16px;
  padding: 24px 32px;
  border-radius: 24px;
  background: linear-gradient(135deg, #f3f7ff 0%, #eef5ff 70%);
  box-shadow: 0 12px 30px rgba(91, 123, 200, 0.12);
}

.eyebrow {
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #7a8db7;
  font-size: 12px;
  margin-bottom: 6px;
}

.page-header h1 {
  font-size: 28px;
  color: #1f2a44;
  margin: 0;
}

.subtitle {
  color: #5a6389;
  margin-top: 8px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.create-btn {
  border-radius: 999px;
  padding: 0 18px;
  box-shadow: 0 12px 24px rgba(95, 121, 255, 0.2);
}

.toolbar {
  background: #fff;
  border-radius: 20px;
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  box-shadow: 0 12px 30px rgba(32, 62, 121, 0.08);
}

.view-toggle {
  display: flex;
  border: 1px solid #dfe4f7;
  border-radius: 14px;
  overflow: hidden;
  background: #f3f6ff;
}

.toggle-btn {
  border: none;
  background: transparent;
  padding: 8px 14px;
  cursor: pointer;
  color: #7a8db7;
  display: flex;
  align-items: center;
}

.toggle-btn.active {
  background: #fff;
  color: #4a6bb8;
  box-shadow: inset 0 0 0 1px rgba(90, 123, 200, 0.2);
}

.search-input {
  width: 240px;
}

.filters {
  display: flex;
  gap: 12px;
}

.filter-item {
  width: 140px;
}

.metric-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
}

.metric-card {
  background: #fff;
  border-radius: 18px;
  padding: 20px;
  display: flex;
  gap: 16px;
  align-items: center;
  box-shadow: 0 10px 24px rgba(32, 62, 121, 0.08);
}

.metric-icon {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #4455aa;
}

.metric-label {
  color: #7a8db7;
  margin-bottom: 4px;
}

.metric-value {
  font-size: 24px;
  font-weight: 600;
  color: #1f2a44;
  margin: 0;
}

.metric-desc {
  color: #7a8db7;
  margin: 4px 0 0;
}

.asset-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 20px;
}

.asset-card {
  background: #fff;
  border-radius: 20px;
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: 0 18px 40px rgba(32, 62, 121, 0.08);
  border: 1px solid rgba(95, 121, 255, 0.1);
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.asset-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 24px 48px rgba(32, 62, 121, 0.12);
}

.asset-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.status-tags {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-pill,
.category-pill {
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
}

.status-pill.published {
  background: rgba(89, 207, 147, 0.15);
  color: #228a59;
}

.status-pill.draft {
  background: rgba(255, 184, 0, 0.15);
  color: #a86c00;
}

.category-pill {
  background: rgba(95, 121, 255, 0.12);
  color: #4a6bb8;
}

.asset-title {
  font-size: 20px;
  margin: 0;
  color: #1f2a44;
}

.asset-desc {
  color: #5a6389;
  margin: 0;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-clamp: 2;
  box-orient: vertical;
  min-height: 50px;
}

.asset-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.tag-chip {
  background: #f3f6ff;
  color: #4a6bb8;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
}

.asset-meta {
  display: flex;
  gap: 16px;
  color: #7a8db7;
  justify-content: space-between;
}

.asset-meta span {
  display: flex;
  align-items: center;
  gap: 4px;
}

.asset-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #eff2fb;
  margin-top: 8px;
  flex-direction: row-reverse;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.author-name {
  margin: 0;
  font-weight: 600;
  color: #1f2a44;
}

.publish-date {
  margin: 0;
  color: #7a8db7;
  font-size: 13px;
}

.asset-table {
  background: #fff;
  border-radius: 20px;
  padding: 16px 20px;
  box-shadow: 0 12px 30px rgba(32, 62, 121, 0.08);
}

.table-header,
.table-row {
  display: grid;
  grid-template-columns: 2.5fr 1fr 0.8fr 1fr 1fr;
  gap: 12px;
  align-items: center;
}

.table-header {
  color: #7a8db7;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 12px;
}

.table-row {
  padding: 14px 0;
  border-top: 1px solid #eff2fb;
  color: #1f2a44;
}

.row-title {
  margin: 0;
  font-weight: 600;
}

.row-desc {
  margin: 4px 0 0;
  color: #7a8db7;
  font-size: 13px;
}

.status-pill.inline {
  justify-self: flex-start;
}

.asset-detail-dialog :deep(.el-dialog__body) {
  padding-top: 8px;
}

.detail-summary {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  padding: 12px 16px;
  background: #f7f8fc;
  border-radius: 16px;
  margin-bottom: 20px;
}

.summary-item p {
  margin: 0 0 4px;
  font-size: 12px;
  color: #7a8db7;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.summary-item strong {
  font-size: 16px;
  color: #1f2a44;
}

.detail-section {
  margin-bottom: 20px;
}

.detail-section h4 {
  margin: 0 0 10px;
  font-size: 14px;
  color: #7a8db7;
  letter-spacing: 0.06em;
}

.prompt-preview {
  background: #f0f7ff;
  color: #5a7bc8;
  border-radius: 12px;
  padding: 18px;
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  min-height: 100px;
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.dialog-actions :deep(.el-button) {
  min-width: 114px;
  height: 40px;
  border-radius: 999px;
  font-weight: 600;
  letter-spacing: 0.02em;
  transition: all 0.2s ease;
}

.dialog-actions :deep(.el-button--primary.is-plain) {
  color: #3b52ff;
  border-color: #c9d2ff;
  background: #f4f6ff;
}

.dialog-actions :deep(.el-button--primary.is-plain:hover) {
  color: #fff;
  border-color: #3b52ff;
  background: #3b52ff;
  box-shadow: 0 8px 16px rgba(59, 82, 255, 0.2);
}

.dialog-actions :deep(.el-button--info) {
  color: #1f2a44;
  border: none;
  background: #eef1fb;
}

.dialog-actions :deep(.el-button--info:hover) {
  background: #dce2ff;
  color: #2a3c7d;
}

.dialog-actions :deep(.el-button--primary:not(.is-plain)) {
  border: none;
  background: linear-gradient(120deg, #3b52ff, #7f5bff);
  box-shadow: 0 10px 20px rgba(63, 82, 255, 0.25);
}

.dialog-actions :deep(.el-button--primary:not(.is-plain):hover) {
  filter: brightness(1.05);
}

@media (max-width: 1200px) {
  .toolbar {
    flex-wrap: wrap;
  }

  .filters {
    flex-wrap: wrap;
    width: 100%;
  }

  .filter-item {
    flex: 1;
    min-width: 140px;
  }

  .table-header,
  .table-row {
    grid-template-columns: 2fr 1fr 1fr;
    grid-template-rows: repeat(2, auto);
  }
}
</style>

