<template>
  <div class="template-library-content">
    <!-- 统计信息卡片 -->
    <div class="stats-section">
      <div class="stat-card" v-for="stat in stats" :key="stat.label">
        <div class="stat-icon" :style="{ background: stat.color }">
          <el-icon :size="24"><component :is="stat.icon" /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-label">{{ stat.label }}</div>
          <div class="stat-value">{{ stat.value }}</div>
        </div>
      </div>
    </div>

    <!-- 工具栏：操作按钮 + 筛选 -->
    <div class="toolbar">
      <div class="toolbar-left">
        <el-button type="primary" @click="showCreateDialog = true">
          <el-icon><Plus /></el-icon>
          新建模板
        </el-button>
        <el-button @click="handleImport">
          <el-icon><Upload /></el-icon>
          导入
        </el-button>
        <el-button @click="handleExportAll">
          <el-icon><Download /></el-icon>
          导出全部
        </el-button>
      </div>
      
      <div class="toolbar-right">
        <el-select 
          v-model="filters.source" 
          placeholder="来源" 
          clearable 
          style="width: 120px"
        >
          <el-option label="全部" value="" />
          <el-option label="标准" value="standard" />
          <el-option label="自定义" value="custom" />
          <el-option label="训练" value="training" />
        </el-select>
        
        <el-select 
          v-model="filters.category" 
          placeholder="分类" 
          clearable 
          style="width: 140px"
        >
          <el-option v-for="cat in categories" :key="cat" :label="cat" :value="cat" />
        </el-select>
        
        <el-input 
          v-model="filters.keyword" 
          placeholder="搜索模板..." 
          clearable 
          style="width: 200px"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </div>
    </div>

    <!-- 模板卡片网格 -->
    <div class="templates-container">
      <div class="templates-grid" v-if="filteredTemplates.length > 0">
        <div
          v-for="template in filteredTemplates"
          :key="template.id"
          class="template-card"
          @click="viewDetail(template)"
        >
          <div class="card-header">
            <div class="card-title">
              <h4>{{ template.name || template.title }}</h4>
              <el-tag 
                size="small" 
                :type="getSourceType(template.source)"
                effect="light"
              >
                {{ getSourceLabel(template.source) }}
              </el-tag>
            </div>
            <div class="card-category">{{ template.category }}</div>
          </div>
          
          <div class="card-body">
            <p class="card-desc">{{ template.description }}</p>
            <div class="card-preview">
              {{ (template.content || template.promptContent || '').substring(0, 120) }}...
            </div>
          </div>
          
          <div class="card-footer">
            <div class="card-tags">
              <el-tag
                v-for="tag in (template.tags || []).slice(0, 3)"
                :key="tag"
                size="small"
                effect="plain"
              >
                {{ tag }}
              </el-tag>
            </div>
            
            <div class="card-actions" @click.stop>
              <el-button 
                type="primary" 
                size="small" 
                @click="useTemplate(template)"
                :icon="Position"
              >
                使用
              </el-button>
              <el-dropdown trigger="click" @command="(cmd) => handleAction(cmd, template)">
                <el-button size="small" :icon="MoreFilled" />
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="view">
                      <el-icon><View /></el-icon>
                      查看详情
                    </el-dropdown-item>
                    <el-dropdown-item command="edit" v-if="template.source !== 'standard'">
                      <el-icon><Edit /></el-icon>
                      编辑
                    </el-dropdown-item>
                    <el-dropdown-item command="duplicate">
                      <el-icon><CopyDocument /></el-icon>
                      复制
                    </el-dropdown-item>
                    <el-dropdown-item command="export">
                      <el-icon><Download /></el-icon>
                      导出
                    </el-dropdown-item>
                    <el-dropdown-item command="delete" v-if="template.source !== 'standard'" divided>
                      <el-icon><Delete /></el-icon>
                      删除
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>
        </div>
      </div>
      
      <el-empty v-else description="暂无模板" :image-size="120" />
    </div>


    <!-- 创建/编辑模板对话框 -->
    <el-dialog
      v-model="showCreateDialog"
      :title="editingTemplate ? '编辑模板' : '新建模板'"
      width="600px"
    >
      <el-form :model="templateForm" label-width="80px" size="small">
        <el-form-item label="名称" required>
          <el-input v-model="templateForm.name" placeholder="模板名称" />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="templateForm.category" style="width: 100%">
            <el-option v-for="cat in categories" :key="cat" :label="cat" :value="cat" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="templateForm.description" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="内容" required>
          <el-input v-model="templateForm.content" type="textarea" :rows="6" />
        </el-form-item>
        <el-form-item label="标签">
          <el-select v-model="templateForm.tags" multiple style="width: 100%">
            <el-option v-for="tag in commonTags" :key="tag" :label="tag" :value="tag" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showCreateDialog = false">取消</el-button>
        <el-button type="primary" @click="saveTemplate" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <!-- 查看详情对话框 -->
    <el-dialog
      v-model="showDetailDialog"
      :title="currentTemplate?.name || currentTemplate?.title"
      width="700px"
    >
      <div v-if="currentTemplate" class="template-detail">
        <div class="detail-tags">
          <el-tag size="small">{{ currentTemplate.category }}</el-tag>
          <el-tag size="small" type="info">{{ getSourceLabel(currentTemplate.source) }}</el-tag>
        </div>
        
        <div class="detail-section">
          <h4>描述</h4>
          <p>{{ currentTemplate.description }}</p>
        </div>

        <div class="detail-section">
          <h4>提示词内容</h4>
          <div class="prompt-content">
            <pre>{{ currentTemplate.content || currentTemplate.promptContent }}</pre>
            <el-button size="small" @click="copyContent(currentTemplate)">
              <el-icon><CopyDocument /></el-icon>
              复制
            </el-button>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="showDetailDialog = false">关闭</el-button>
        <el-button type="primary" @click="useTemplate(currentTemplate)">使用</el-button>
      </template>
    </el-dialog>

    <!-- 导入文件输入 -->
    <input 
      ref="importFileInput" 
      type="file" 
      accept=".json" 
      style="display: none" 
      @change="handleFileImport"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  Plus, Upload, Download, Search, View, Position, MoreFilled,
  Edit, CopyDocument, Delete, DataAnalysis, User, School, Grid
} from '@element-plus/icons-vue';

// 定义 emit
const emit = defineEmits();

// 响应式数据
const filters = ref({
  source: '',
  category: '',
  keyword: ''
});

const showCreateDialog = ref(false);
const showDetailDialog = ref(false);
const saving = ref(false);
const editingTemplate = ref(null);
const currentTemplate = ref(null);
const importFileInput = ref(null);

const templateForm = ref({
  name: '',
  category: 'basic',
  description: '',
  content: '',
  tags: []
});

const categories = [
  'basic', '营销文案', '内容创作', '数据分析', '客户服务', 'NLP任务',
  '编程辅助', '教育培训', '翻译润色', '商业分析', '创意设计', '法律合规',
  '健康医疗', '基础结构', '高级技巧', '对话场景', '创作写作', '分析解读',
  '摄影风格', '艺术创作', '场景设计', '角色创作', '产品设计'
];

const commonTags = [
  '基础', '对话', '创意', '技术', '营销', '教育',
  '翻译', '总结', '分析', '问答', '写作', '编程',
  '文案', '数据', '客服', '科普', '故事', '代码审查',
  '算法', '教学设计', '学术', 'SWOT', 'UX写作', '隐私政策',
  '健康', 'RTF', 'CoT', 'Few-shot', 'STAR', 'SCQA',
  '5W1H', 'AIDA', '框架', '结构化', '摄影', '艺术',
  '场景', '角色设计', '产品', '电商', '社交媒体'
];

// 导入扩展的模板数据
import { allPromptTemplates } from '@/data/mockPrompts';
import { standardTemplates as stdTemplates } from '@/data/standardTemplates';

// 标准模板 - 整合所有来源
const standardTemplates = ref([
  // 从mockPrompts转换而来
  ...allPromptTemplates.map(t => ({
    id: t.id,
    name: t.title,
    title: t.title,
    description: t.description,
    content: t.prompt,
    promptContent: t.prompt,
    category: t.category,
    source: 'standard',
    tags: t.tags,
    level: t.difficulty === 'beginner' ? 'basic' : t.difficulty === 'intermediate' ? 'advanced' : 'expert',
    industry: t.industry,
    mode: t.mode,
    tips: t.tips
  })),
  // 从standardTemplates转换而来 - 这些是框架模板
  ...stdTemplates.map(t => ({
    id: t.id,
    name: t.name,
    title: t.name,
    description: t.description,
    // 为框架模板生成简化的内容说明
    content: `${t.description}\n\n这是一个${t.name}模板，使用这个框架可以帮助你更好地组织提示词。\n\n提示：${t.tips?.[0] || '使用此框架可以提高提示词的质量'}`,
    category: t.category,
    source: 'standard',
    tags: [t.category, t.name],
    level: t.difficulty === 'beginner' ? 'basic' : t.difficulty === 'intermediate' ? 'advanced' : 'expert',
    tips: t.tips
  }))
]);

const customTemplates = ref([]);
const trainingTemplates = ref([]);

const allTemplates = computed(() => {
  return [
    ...standardTemplates.value,
    ...customTemplates.value,
    ...trainingTemplates.value
  ];
});

// 统计数据
const stats = computed(() => [
  {
    label: '标准模板',
    value: standardTemplates.value.length,
    icon: Grid,
    color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },
  {
    label: '自定义',
    value: customTemplates.value.length,
    icon: User,
    color: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
  },
  {
    label: '训练中心',
    value: trainingTemplates.value.length,
    icon: School,
    color: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
  },
  {
    label: '总计',
    value: allTemplates.value.length,
    icon: DataAnalysis,
    color: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
  }
]);

const filteredTemplates = computed(() => {
  let result = allTemplates.value;

  if (filters.value.source) {
    result = result.filter(t => t.source === filters.value.source);
  }

  if (filters.value.category) {
    result = result.filter(t => t.category === filters.value.category);
  }

  if (filters.value.keyword) {
    const keyword = filters.value.keyword.toLowerCase();
    result = result.filter(t => {
      const name = (t.name || t.title || '').toLowerCase();
      const desc = (t.description || '').toLowerCase();
      return name.includes(keyword) || desc.includes(keyword);
    });
  }

  return result;
});

// 加载模板
const loadTemplates = () => {
  try {
    const saved = localStorage.getItem('custom_prompts');
    if (saved) {
      const prompts = JSON.parse(saved);
      trainingTemplates.value = prompts.map((p) => ({
        ...p,
        source: 'training',
        content: p.promptContent || p.content
      }));
    }
    
    const customSaved = localStorage.getItem('custom_templates');
    if (customSaved) {
      customTemplates.value = JSON.parse(customSaved).map((t) => ({
        ...t,
        source: 'custom'
      }));
    }
  } catch (error) {
    console.error('加载模板失败:', error);
  }
};

// 保存模板
const saveTemplate = () => {
  if (!templateForm.value.name || !templateForm.value.content) {
    ElMessage.warning('请填写名称和内容');
    return;
  }

  saving.value = true;
  try {
    const template = {
      id: editingTemplate.value?.id || `custom-${Date.now()}`,
      ...templateForm.value,
      source: 'custom',
      createdAt: new Date().toISOString().split('T')[0]
    };

    if (editingTemplate.value) {
      const index = customTemplates.value.findIndex(t => t.id === editingTemplate.value.id);
      if (index > -1) customTemplates.value[index] = template;
    } else {
      customTemplates.value.push(template);
    }

    localStorage.setItem('custom_templates', JSON.stringify(customTemplates.value));
    ElMessage.success(editingTemplate.value ? '已更新' : '已创建');
    showCreateDialog.value = false;
    templateForm.value = { name: '', category: 'basic', description: '', content: '', tags: [] };
    editingTemplate.value = null;
  } finally {
    saving.value = false;
  }
};

// 使用模板
const useTemplate = (template) => {
  emit('useTemplate', template);
  ElMessage.success('已加载模板');
};

// 查看详情
const viewDetail = (template) => {
  currentTemplate.value = template;
  showDetailDialog.value = true;
};

// 复制内容
const copyContent = (template) => {
  const content = template.content || template.promptContent;
  if (content) {
    navigator.clipboard.writeText(content);
    ElMessage.success('已复制');
  }
};

// 处理操作
const handleAction = (command, template) => {
  switch (command) {
    case 'view':
      viewDetail(template);
      break;
    case 'edit':
      editingTemplate.value = template;
      templateForm.value = {
        name: template.name || template.title,
        category: template.category,
        description: template.description,
        content: template.content || template.promptContent,
        tags: template.tags || []
      };
      showCreateDialog.value = true;
      break;
    case 'duplicate':
      templateForm.value = {
        name: `${template.name || template.title} (复制)`,
        category: template.category,
        description: template.description,
        content: template.content || template.promptContent,
        tags: template.tags || []
      };
      showCreateDialog.value = true;
      break;
    case 'export':
      exportTemplate(template);
      break;
    case 'delete':
      handleDelete(template);
      break;
  }
};

// 导出模板
const exportTemplate = (template) => {
  const data = JSON.stringify(template, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${template.name || template.title}.json`;
  a.click();
  URL.revokeObjectURL(url);
  ElMessage.success('已导出');
};

// 导出全部
const handleExportAll = () => {
  const data = JSON.stringify(allTemplates.value, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `templates_${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  ElMessage.success(`已导出 ${allTemplates.value.length} 个模板`);
};

// 导入
const handleImport = () => {
  importFileInput.value?.click();
};

const handleFileImport = (event) => {
  const target = event.target;
  const file = target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target?.result);
      const templates = Array.isArray(data) ? data : [data];
      
      templates.forEach(t => {
        customTemplates.value.push({
          ...t,
          id: `custom-${Date.now()}-${Math.random()}`,
          source: 'custom'
        });
      });

      localStorage.setItem('custom_templates', JSON.stringify(customTemplates.value));
      ElMessage.success(`已导入 ${templates.length} 个模板`);
    } catch (error) {
      ElMessage.error('导入失败');
    }
  };
  reader.readAsText(file);
  target.value = '';
};

// 删除
const handleDelete = (template) => {
  ElMessageBox.confirm(`确定要删除「${template.name || template.title}」吗？`, '提示', {
    type: 'warning'
  }).then(() => {
    if (template.source === 'custom') {
      customTemplates.value = customTemplates.value.filter(t => t.id !== template.id);
      localStorage.setItem('custom_templates', JSON.stringify(customTemplates.value));
    } else if (template.source === 'training') {
      const allPrompts = JSON.parse(localStorage.getItem('custom_prompts') || '[]');
      const updated = allPrompts.filter((p) => p.id !== template.id);
      localStorage.setItem('custom_prompts', JSON.stringify(updated));
      loadTemplates();
    }
    ElMessage.success('已删除');
  }).catch(() => {});
};

const getSourceType = (source) => {
  const map = {
    standard: 'info',
    custom: 'success',
    training: 'warning'
  };
  return map[source] || '';
};

const getSourceLabel = (source) => {
  const map = {
    standard: '标准',
    custom: '自定义',
    training: '训练'
  };
  return map[source] || source;
};

onMounted(() => {
  loadTemplates();
});
</script>

<style scoped>
.template-library-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  height: 100%;
  padding: 4px;
}

/* 统计卡片区域 */
.stats-section {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  transition: transform 0.2s, box-shadow 0.2s;
  cursor: pointer;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.stat-info {
  flex: 1;
}

.stat-label {
  font-size: 13px;
  color: var(--el-text-color-secondary);
  margin-bottom: 4px;
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

/* 工具栏 */
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.toolbar-left {
  display: flex;
  gap: 12px;
}

.toolbar-right {
  display: flex;
  gap: 12px;
  align-items: center;
}

/* 模板容器 */
.templates-container {
  flex: 1;
  overflow-y: auto;
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.templates-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 20px;
}

/* 模板卡片 */
.template-card {
  background: white;
  border: 1px solid var(--el-border-color-light);
  border-radius: 12px;
  padding: 20px;
  transition: all 0.3s ease;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 280px;
}

.template-card:hover {
  border-color: var(--el-color-primary);
  box-shadow: 0 4px 16px rgba(64, 158, 255, 0.15);
  transform: translateY(-2px);
}

/* 卡片头部 */
.card-header {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.card-title {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.card-title h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  flex: 1;
  line-height: 1.4;
}

.card-category {
  font-size: 12px;
  color: var(--el-color-primary);
  font-weight: 500;
  padding: 4px 8px;
  background: var(--el-color-primary-light-9);
  border-radius: 4px;
  width: fit-content;
}

/* 卡片主体 */
.card-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow: hidden;
}

.card-desc {
  margin: 0;
  font-size: 13px;
  color: var(--el-text-color-regular);
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-preview {
  padding: 12px;
  background: var(--el-fill-color-light);
  border-radius: 8px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-family: 'Courier New', monospace;
}

/* 卡片底部 */
.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid var(--el-border-color-lighter);
}

.card-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  flex: 1;
}

.card-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.detail-tags {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.detail-section {
  margin-bottom: 20px;
}

.detail-section h4 {
  margin: 0 0 8px;
  color: var(--el-color-primary);
  font-size: 14px;
}

.detail-section p {
  margin: 0;
  line-height: 1.6;
}

.prompt-content {
  position: relative;
  background: var(--el-fill-color-light);
  border-radius: 4px;
  padding: 12px;
}

.prompt-content pre {
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
  line-height: 1.6;
  font-size: 13px;
  max-height: 300px;
  overflow-y: auto;
}

.prompt-content .el-button {
  position: absolute;
  top: 8px;
  right: 8px;
}
</style>
