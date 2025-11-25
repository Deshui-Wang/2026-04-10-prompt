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
      <div class="filters">
        <el-select v-model="categoryFilter" placeholder="分类" class="filter-item">
          <el-option
            v-for="option in categoryOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
        <el-select v-model="statusFilter" placeholder="状态" class="filter-item">
          <el-option
            v-for="option in statusOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
        <el-select v-model="sortOption" placeholder="排序" class="filter-item">
          <el-option
            v-for="option in sortOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </div>
    </div>

    <section v-if="viewMode === 'grid'" class="asset-grid">
      <article
        v-for="asset in filteredAssets"
        :key="asset.id"
        class="asset-card"
        @click="openAsset(asset)"
      >
        <div class="asset-card-header">
          <div class="status-tags">
            <span class="status-pill" :class="asset.status">
              {{ asset.status === 'published' ? '已发布' : '草稿' }}
            </span>
            <span class="category-pill">{{ asset.categoryLabel }}</span>
          </div>
          <el-dropdown @click.stop>
            <span class="more-anchor">
              <el-icon><MoreFilled /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item>查看详情</el-dropdown-item>
                <el-dropdown-item>复制链接</el-dropdown-item>
                <el-dropdown-item>导出模版</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>

        <h3 class="asset-title">{{ asset.title }}</h3>
        <p class="asset-desc">{{ asset.description }}</p>

        <div class="asset-tags">
          <span v-for="tag in asset.tags" :key="tag" class="tag-chip">{{ tag }}</span>
        </div>

        <div class="asset-meta">
          <span><el-icon><View /></el-icon> {{ asset.metrics.views }}</span>
          <span><el-icon><Download /></el-icon> {{ asset.metrics.uses }}</span>
          <span><el-icon><StarFilled /></el-icon> {{ asset.metrics.rating }}</span>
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
      <div v-for="asset in filteredAssets" :key="asset.id" class="table-row">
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

    <el-dialog
      v-model="detailVisible"
      :title="activeAsset?.title || '资产详情'"
      width="820px"
      class="asset-detail-dialog"
      :close-on-click-modal="false"
    >
      <template v-if="activeAsset">
        <section class="detail-summary">
          <div class="summary-item">
            <p>分类</p>
            <strong>{{ activeAsset.categoryLabel }}</strong>
          </div>
          <div class="summary-item">
            <p>版本</p>
            <strong>{{ activeAsset.version }}</strong>
          </div>
          <div class="summary-item">
            <p>状态</p>
            <strong :class="['status-pill', 'inline', activeAsset.status]">
              {{ activeAsset.status === 'published' ? '已发布' : '草稿' }}
            </strong>
          </div>
          <div class="summary-item">
            <p>创建时间</p>
            <strong>{{ activeAsset.createdAt }}</strong>
          </div>
          <div class="summary-item">
            <p>更新时间</p>
            <strong>{{ activeAsset.publishedAt }}</strong>
          </div>
          <div class="summary-item">
            <p>作者</p>
            <strong>{{ activeAsset.author }}</strong>
          </div>
        </section>

        <section class="detail-section">
          <h4>描述</h4>
          <p>{{ activeAsset.longDescription }}</p>
        </section>

        <section class="detail-section">
          <h4>标签</h4>
          <div class="asset-tags">
            <span v-for="tag in activeAsset.tags" :key="tag" class="tag-chip">{{ tag }}</span>
          </div>
        </section>

        <section class="detail-section">
          <h4>提示词内容</h4>
          <div class="prompt-preview">
            {{ activeAsset.promptContent }}
          </div>
        </section>
      </template>

      <template #footer>
        <div class="dialog-actions">
          <el-button type="primary" plain @click="goToWorkshop">编辑</el-button>
          <el-button type="info">测试</el-button>
          <el-button type="primary">去发布</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  Download,
  Grid,
  List,
  MoreFilled,
  Plus,
  Search,
  StarFilled,
  View
} from '@element-plus/icons-vue';

const router = useRouter();
const viewMode = ref('grid');
const searchKeyword = ref('');
const categoryFilter = ref('all');
const statusFilter = ref('all');
const sortOption = ref('recent');
const showOnlyPublished = ref(true);
const detailVisible = ref(false);
const activeAsset = ref(null);

const viewModes = [
  { label: '网格', value: 'grid', icon: Grid },
  { label: '列表', value: 'list', icon: List }
];

const categoryOptions = [
  { label: '全部分类', value: 'all' },
  { label: '营销推广', value: 'marketing' },
  { label: '开发文档', value: 'development' },
  { label: '内容写作', value: 'writing' }
];

const statusOptions = [
  { label: '全部状态', value: 'all' },
  { label: '已发布', value: 'published' },
  { label: '草稿', value: 'draft' }
];

const sortOptions = [
  { label: '最近更新', value: 'recent' },
  { label: '最高评分', value: 'rating' },
  { label: '最多使用', value: 'usage' }
];

const assets = [
  {
    id: 1,
    status: 'published',
    category: 'marketing',
    categoryLabel: 'marketing',
    title: '产品营销文案生成器',
    description: '快速生成吸引人的产品营销文案，提升转化率',
    tags: ['营销', '文案', 'AI'],
    metrics: { views: 1234, uses: 567, rating: 4.8 },
    author: 'Alice Chen',
    authorInitial: 'AC',
    publishedAt: '2024-01-15',
    createdAt: '2024-01-10',
    version: 'v2.1.0',
    longDescription: '快速生成吸引人的产品营销文案，提升转化率，支持多语种自适应。',
    promptContent: '这是展示初拟内容……'
  },
  {
    id: 2,
    status: 'published',
    category: 'development',
    categoryLabel: 'development',
    title: 'API文档生成器',
    description: '自动生成清晰、完整的API文档',
    tags: ['开发', 'API', '文档'],
    metrics: { views: 890, uses: 423, rating: 4.6 },
    author: 'Bob Zhang',
    authorInitial: 'BZ',
    publishedAt: '2024-01-14',
    createdAt: '2024-01-08',
    version: 'v1.3.2',
    longDescription: '自动生成清晰、结构化的API文档，覆盖示例、参数说明等模块。',
    promptContent: '请为以下接口生成API文档......'
  },
  {
    id: 3,
    status: 'draft',
    category: 'writing',
    categoryLabel: 'writing',
    title: '创意文章写作助手',
    description: '帮助创作者生成高质量创意内容',
    tags: ['写作', '创意', '文案'],
    metrics: { views: 245, uses: 89, rating: 4.2 },
    author: 'Carol Li',
    authorInitial: 'CL',
    publishedAt: '2024-01-12',
    createdAt: '2024-01-05',
    version: 'v0.9.0',
    longDescription: '帮助创作者生成高质量创意内容，提供多种故事框架和灵感提示。',
    promptContent: '请根据主题生成创意草稿......'
  }
];

const goToWorkshop = () => {
  router.push('/');
};

const openAsset = (asset) => {
  activeAsset.value = asset;
  detailVisible.value = true;
};


const filteredAssets = computed(() => {
  let list = [...assets];

  if (showOnlyPublished.value) {
    list = list.filter((item) => item.status === 'published');
  }

  if (categoryFilter.value !== 'all') {
    list = list.filter((item) => item.category === categoryFilter.value);
  }

  if (statusFilter.value !== 'all') {
    list = list.filter((item) => item.status === statusFilter.value);
  }

  if (searchKeyword.value.trim()) {
    const keyword = searchKeyword.value.trim().toLowerCase();
    list = list.filter(
      (item) =>
        item.title.toLowerCase().includes(keyword) ||
        item.description.toLowerCase().includes(keyword) ||
        item.tags.some((tag) => tag.toLowerCase().includes(keyword))
    );
  }

  if (sortOption.value === 'rating') {
    list.sort((a, b) => b.metrics.rating - a.metrics.rating);
  } else if (sortOption.value === 'usage') {
    list.sort((a, b) => b.metrics.uses - a.metrics.uses);
  } else {
    list.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  }

  return list;
});
</script>

<style scoped>
.asset-library {
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-height: 100%;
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
  flex: 1;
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

