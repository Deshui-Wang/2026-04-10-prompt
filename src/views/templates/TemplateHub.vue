<template>
  <div class="template-hub">
    <section class="hero">
      <div>
        <p class="hero-eyebrow">Chapter 6 · 资源与工具集</p>
        <h1>模板市场 · Auto-Prompt · LangChain Lab</h1>
        <p>
          一站式管理高质量 Prompt 模板，借助自动化优化器增强指令细节，再用 API 实验室把 Prompt 模板化，直接输出到你的工作流。
        </p>
        <div class="hero-tags">
          <el-tag effect="dark" type="success">模板 Fork</el-tag>
          <el-tag effect="dark" type="info">Auto Prompt</el-tag>
          <el-tag effect="dark" type="warning">变量化输出</el-tag>
        </div>
      </div>
      <div class="hero-stats">
        <div class="stat-card">
          <span>模板总数</span>
          <strong>{{ allTemplates.length }}</strong>
        </div>
        <div class="stat-card">
          <span>精选分类</span>
          <strong>{{ categories.length }}</strong>
        </div>
        <div class="stat-card">
          <span>自定义模板</span>
          <strong>{{ customTemplates.length }}</strong>
        </div>
      </div>
    </section>

    <PageSection
      title="模板市场 (Template Hub)"
      description="覆盖代码生成、内容创作、数据分析等 10+ 分类模板，可一键 Fork 到工坊二次改写。"
      eyebrow="6.3 提示词模板库"
    >
      <div class="section-header">
        <div>
          <h2>提示词模板库</h2>
          <p>覆盖多行业场景的高质量模板，支持导入导出，可直接发送到工坊。</p>
        </div>
        <div class="header-actions">
          <el-button type="primary" @click="showCreateDialog = true">
            <el-icon><Plus /></el-icon>
            新建模板
          </el-button>
          <el-button @click="handleImport">
            <el-icon><Upload /></el-icon>
            导入模板
          </el-button>
          <el-button @click="handleExportAll">
            <el-icon><Download /></el-icon>
            导出全部
          </el-button>
        </div>
      </div>

      <div class="stats-bar">
        <el-statistic title="标准模板" :value="standardTemplates.length" />
        <el-statistic title="自定义模板" :value="customTemplates.length" />
        <el-statistic title="训练中心精选" :value="trainingTemplates.length" />
        <el-statistic title="总计" :value="allTemplates.length" />
      </div>

      <el-form :inline="true" :model="filters" class="filters">
        <el-form-item label="来源">
          <el-select v-model="filters.source" placeholder="选择来源" clearable>
            <el-option label="全部" value="" />
            <el-option label="标准模板" value="standard" />
            <el-option label="自定义" value="custom" />
            <el-option label="训练中心" value="training" />
          </el-select>
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="filters.category" placeholder="选择分类" clearable>
            <el-option v-for="cat in categories" :key="cat" :label="cat" :value="cat" />
          </el-select>
        </el-form-item>
        <el-form-item label="难度">
          <el-select v-model="filters.level" placeholder="难度" clearable>
            <el-option label="入门" value="basic" />
            <el-option label="进阶" value="advanced" />
            <el-option label="专家" value="expert" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-input v-model="filters.keyword" placeholder="搜索模板 / 标签" clearable>
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
      </el-form>

      <el-row :gutter="16" v-if="filteredTemplates.length > 0">
        <el-col v-for="template in filteredTemplates" :key="template.id" :lg="8" :md="12" :sm="24">
          <el-card class="template-card" shadow="hover">
            <template #header>
              <div class="card-header">
                <div class="card-top">
                  <h3>{{ template.name || template.title }}</h3>
                  <el-tag size="small" :type="getSourceType(template.source)">{{ getSourceLabel(template.source) }}</el-tag>
                </div>
                <div class="card-meta">
                  <el-tag size="small" effect="plain">{{ template.category }}</el-tag>
                  <el-tag v-if="template.tags && template.tags.length > 0" size="small" v-for="tag in template.tags.slice(0, 2)" :key="tag">{{ tag }}</el-tag>
                </div>
              </div>
            </template>
            
            <p class="template-desc">{{ template.description }}</p>
            
            <div class="template-content">
              <div class="prompt-preview">{{ (template.content || template.promptContent || '').substring(0, 150) }}{{ (template.content || template.promptContent || '').length > 150 ? '...' : '' }}</div>
            </div>

            <div class="meta">
              <span v-if="template.createdAt">
                <el-icon><Clock /></el-icon>
                {{ formatDate(template.createdAt) }}
              </span>
              <span v-if="template.level">
                <el-icon><TrendCharts /></el-icon>
                {{ template.level === 'basic' ? '入门' : template.level === 'advanced' ? '进阶' : '专家' }}
              </span>
            </div>

            <template #footer>
              <div class="card-actions">
                <el-button size="small" @click="viewDetail(template)">
                  <el-icon><View /></el-icon>
                  查看
                </el-button>
                <el-button size="small" @click="sendToWorkshop(template)">
                  <el-icon><Position /></el-icon>
                  Fork 到工坊
                </el-button>
                <el-dropdown trigger="click" @command="(cmd) => handleAction(cmd, template)">
                  <el-button size="small">
                    <el-icon><MoreFilled /></el-icon>
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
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
            </template>
          </el-card>
        </el-col>
      </el-row>
      
      <el-empty v-else description="暂无模板，点击上方按钮创建或导入" />
    </PageSection>

    <PageSection
      title="自动化优化器 (Auto-Prompt)"
      description="输入一句话意图，系统基于 TASTE / ALIGN 自动扩展为结构化 Prompt，支持语气与细节可调。"
      eyebrow="6.1.2 专业优化工具"
      status="warning"
    >
      <div class="auto-prompt">
        <div class="auto-input">
          <el-input
            v-model="autoPromptInput"
            type="textarea"
            :rows="4"
            placeholder="例如：帮我写新品发布会主持稿，面向科技媒体"
          />
          <div class="auto-controls">
            <el-segmented
              v-model="autoPromptTone"
              :options="[
                { label: '专业', value: 'professional' },
                { label: '亲和', value: 'friendly' },
                { label: '严谨', value: 'strict' }
              ]"
            />
            <el-select v-model="autoPromptDetail" placeholder="细节层级">
              <el-option label="标准" value="standard" />
              <el-option label="详细" value="detailed" />
              <el-option label="极致" value="extreme" />
            </el-select>
          </div>
          <el-button type="primary" @click="runAutoPrompt">一键优化</el-button>
        </div>
        <el-card class="auto-output" shadow="never">
          <template #header>
            <div class="card-header">
              <span>优化后的 Prompt</span>
              <el-button text size="small" @click="copyAutoPrompt">
                <el-icon><CopyDocument /></el-icon>
                复制
              </el-button>
            </div>
          </template>
          <pre>{{ autoPromptResult || '输入需求后自动生成结构化 Prompt' }}</pre>
        </el-card>
      </div>
    </PageSection>

    <PageSection
      title="API 实验室 (LangChain Playground)"
      description="以 PromptTemplate 方式管理变量，实时预览填充结果，可复制配置用于低代码编排。"
      eyebrow="6.1.1 LangChain 集成工具"
      status="info"
    >
      <div class="api-lab">
        <div class="api-config">
          <el-form label-position="top">
            <el-form-item label="PromptTemplate">
              <el-input
                v-model="apiTemplate"
                type="textarea"
                :rows="4"
                placeholder="写下包含 {variable} 的模板，例如：你是一名 {profession} ..."
              />
            </el-form-item>
          </el-form>
          <el-table :data="apiVariables" size="small" border>
            <el-table-column prop="key" label="变量名" width="150">
              <template #default="{ row }">
                <el-input v-model="row.key" />
              </template>
            </el-table-column>
            <el-table-column prop="value" label="示例值">
              <template #default="{ row }">
                <el-input v-model="row.value" />
              </template>
            </el-table-column>
            <el-table-column width="80">
              <template #default="{ $index }">
                <el-button text type="danger" @click="removeApiVariable($index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-button text type="primary" @click="addApiVariable">+ 添加变量</el-button>
        </div>
        <el-card class="api-preview" shadow="never">
          <template #header>
            <div class="card-header">
              <span>变量填充预览</span>
              <el-button text size="small" @click="copyApiPreview">复制</el-button>
            </div>
          </template>
          <pre>{{ apiPreview }}</pre>
        </el-card>
      </div>
    </PageSection>
  </div>

  <!-- 创建/编辑模板对话框 -->
  <el-dialog
    v-model="showCreateDialog"
    :title="editingTemplate ? '编辑模板' : '新建模板'"
    width="700px"
    :close-on-click-modal="false"
  >
    <el-form :model="templateForm" label-width="100px">
      <el-form-item label="模板名称" required>
        <el-input v-model="templateForm.name" placeholder="输入模板名称" />
      </el-form-item>
      <el-form-item label="分类" required>
        <el-select v-model="templateForm.category" placeholder="选择分类" style="width: 100%">
          <el-option v-for="cat in categories" :key="cat" :label="cat" :value="cat" />
        </el-select>
      </el-form-item>
      <el-form-item label="描述">
        <el-input v-model="templateForm.description" type="textarea" :rows="2" placeholder="简要描述模板用途" />
      </el-form-item>
      <el-form-item label="提示词内容" required>
        <el-input 
          v-model="templateForm.content" 
          type="textarea" 
          :rows="8" 
          placeholder="输入完整的提示词内容"
        />
      </el-form-item>
      <el-form-item label="标签">
        <el-select v-model="templateForm.tags" multiple placeholder="选择标签" style="width: 100%">
          <el-option v-for="tag in commonTags" :key="tag" :label="tag" :value="tag" />
        </el-select>
      </el-form-item>
      <el-form-item label="难度">
        <el-radio-group v-model="templateForm.level">
          <el-radio label="basic">入门</el-radio>
          <el-radio label="advanced">进阶</el-radio>
          <el-radio label="expert">专家</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="showCreateDialog = false">取消</el-button>
      <el-button type="primary" @click="saveTemplate" :loading="saving">
        {{ saving ? '保存中...' : '保存' }}
      </el-button>
    </template>
  </el-dialog>

  <!-- 查看详情对话框 -->
  <el-dialog
    v-model="showDetailDialog"
    :title="currentTemplate?.name || currentTemplate?.title"
    width="800px"
  >
    <div v-if="currentTemplate" class="template-detail">
      <div class="detail-header">
        <el-tag>{{ currentTemplate.category }}</el-tag>
        <el-tag type="info">{{ getSourceLabel(currentTemplate.source) }}</el-tag>
        <el-tag v-if="currentTemplate.level">
          {{ currentTemplate.level === 'basic' ? '入门' : currentTemplate.level === 'advanced' ? '进阶' : '专家' }}
        </el-tag>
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

      <div v-if="currentTemplate.tags && currentTemplate.tags.length > 0" class="detail-section">
        <h4>标签</h4>
        <el-tag v-for="tag in currentTemplate.tags" :key="tag" style="margin-right: 8px">{{ tag }}</el-tag>
      </div>
    </div>
    <template #footer>
      <el-button @click="showDetailDialog = false">关闭</el-button>
      <el-button type="primary" @click="sendToWorkshop(currentTemplate)">
        <el-icon><Position /></el-icon>
        发送到工坊
      </el-button>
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
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { 
  Plus, Upload, Download, Search, Clock, TrendCharts, 
  View, Position, MoreFilled, Edit, CopyDocument, Delete 
} from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import { allPromptTemplates } from '@/data/mockPrompts';
import { standardTemplates as stdTemplates } from '@/data/standardTemplates';

const router = useRouter();

// 筛选条件
const filters = ref({
  source: '',
  category: '',
  level: '',
  keyword: ''
});

// 对话框控制
const showCreateDialog = ref(false);
const showDetailDialog = ref(false);
const saving = ref(false);
const editingTemplate = ref(null);
const currentTemplate = ref(null);
const importFileInput = ref(null);

// 模板表单
const templateForm = ref({
  name: '',
  category: 'basic',
  description: '',
  content: '',
  tags: [],
  level: 'basic'
});

// 分类和标签
const categories = [
  'basic', '营销文案', '内容创作', '数据分析', '客户服务', 'NLP任务',
  '编程辅助', '教育培训', '翻译润色', '商业分析', '创意设计', '法律合规',
  '健康医疗', '基础结构', '高级技巧', '对话场景', '创作写作', '分析解读',
  '摄影风格', '艺术创作', '场景设计', '角色创作', '产品设计'
];

const commonTags = [
  '基础', '对话', '创意', '技术', '营销', '教育',
  '翻译', '总结', '分析', '问答', '写作', '编程',
  '客服', '文案', '策划', '设计', '数据', '管理'
];

// 标准模板（预置） - 整合所有来源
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
    tips: t.tips,
    createdAt: '2024-01-01'
  })),
  // 从standardTemplates转换而来 - 框架模板
  ...stdTemplates.map(t => ({
    id: t.id,
    name: t.name,
    title: t.name,
    description: t.description,
    content: `${t.description}\n\n这是一个${t.name}模板，使用这个框架可以帮助你更好地组织提示词。\n\n提示：${t.tips?.[0] || '使用此框架可以提高提示词的质量'}`,
    category: t.category,
    source: 'standard',
    tags: [t.category, t.name],
    level: t.difficulty === 'beginner' ? 'basic' : t.difficulty === 'intermediate' ? 'advanced' : 'expert',
    tips: t.tips,
    createdAt: '2024-01-01'
  }))
]);

// 自定义模板（未分类的）
const customTemplates = ref([]);

// 训练中心模板（从 localStorage 读取）
const trainingTemplates = ref([]);

// 所有模板
const allTemplates = computed(() => {
  return [
    ...standardTemplates.value.map(t => ({ ...t, source: 'standard' })),
    ...customTemplates.value.map(t => ({ ...t, source: 'custom' })),
    ...trainingTemplates.value.map(t => ({ ...t, source: 'training' }))
  ];
});

// 筛选后的模板
const filteredTemplates = computed(() => {
  let result = allTemplates.value;

  // 按来源筛选
  if (filters.value.source) {
    result = result.filter(t => t.source === filters.value.source);
  }

  // 按分类筛选
  if (filters.value.category) {
    result = result.filter(t => t.category === filters.value.category);
  }

  // 按难度筛选
  if (filters.value.level) {
    result = result.filter(t => t.level === filters.value.level);
  }

  // 按关键词搜索
  if (filters.value.keyword) {
    const keyword = filters.value.keyword.toLowerCase();
    result = result.filter(t => {
      const name = (t.name || t.title || '').toLowerCase();
      const desc = (t.description || '').toLowerCase();
      const tags = (t.tags || []).join(' ').toLowerCase();
      return name.includes(keyword) || desc.includes(keyword) || tags.includes(keyword);
    });
  }

  return result;
});

// 加载模板
const loadTemplates = () => {
  try {
    // 从 localStorage读取训练中心保存的模板
    const saved = localStorage.getItem('custom_prompts');
    if (saved) {
      const prompts = JSON.parse(saved);
      trainingTemplates.value = prompts.map((p) => ({
        ...p,
        source: 'training',
        content: p.promptContent || p.content
      }));
    }

    // 加载自定义模板
    const customSaved = localStorage.getItem('custom_templates');
    if (customSaved) {
      customTemplates.value = JSON.parse(customSaved);
    }
  } catch (error) {
    console.error('加载模板失败:', error);
  }
};

// 保存模板
const saveTemplate = () => {
  if (!templateForm.value.name || !templateForm.value.content) {
    ElMessage.warning('请填写模板名称和内容');
    return;
  }

  saving.value = true;

  try {
    const template = {
      id: editingTemplate.value?.id || `custom-${Date.now()}`,
      ...templateForm.value,
      source: 'custom',
      createdAt: editingTemplate.value?.createdAt || new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0]
    };

    if (editingTemplate.value) {
      // 编辑
      const index = customTemplates.value.findIndex(t => t.id === editingTemplate.value.id);
      if (index > -1) {
        customTemplates.value[index] = template;
      }
    } else {
      // 新建
      customTemplates.value.push(template);
    }

    // 保存到 localStorage
    localStorage.setItem('custom_templates', JSON.stringify(customTemplates.value));

    ElMessage.success(editingTemplate.value ? '模板已更新' : '模板已创建');
    showCreateDialog.value = false;
    resetForm();
  } catch (error) {
    ElMessage.error('保存失败');
  } finally {
    saving.value = false;
  }
};

// 重置表单
const resetForm = () => {
  templateForm.value = {
    name: '',
    category: 'basic',
    description: '',
    content: '',
    tags: [],
    level: 'basic'
  };
  editingTemplate.value = null;
};

// 查看详情
const viewDetail = (template) => {
  currentTemplate.value = template;
  showDetailDialog.value = true;
};

// 发送到工坊
const sendToWorkshop = (template) => {
  const content = template.content || template.promptContent;
  if (!content) {
    ElMessage.warning('模板内容为空');
    return;
  }

  // 存储到 sessionStorage，工坊页面读取
  sessionStorage.setItem('workshop_prompt', content);
  router.push('/workshop');
  ElMessage.success('已发送到工坊');
};

// 复制内容
const copyContent = (template) => {
  const content = template.content || template.promptContent;
  if (content) {
    navigator.clipboard.writeText(content);
    ElMessage.success('已复制到剪贴板');
  }
};

// 处理操作
const handleAction = (command, template) => {
  switch (command) {
    case 'edit':
      editingTemplate.value = template;
      templateForm.value = {
        name: template.name || template.title,
        category: template.category,
        description: template.description,
        content: template.content || template.promptContent,
        tags: template.tags || [],
        level: template.level || 'basic'
      };
      showCreateDialog.value = true;
      break;
    case 'duplicate':
      templateForm.value = {
        name: `${template.name || template.title} (复制)`,
        category: template.category,
        description: template.description,
        content: template.content || template.promptContent,
        tags: template.tags || [],
        level: template.level || 'basic'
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
  ElMessage.success('已导出模板');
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

// 导入模板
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
        const newTemplate = {
          ...t,
          id: `custom-${Date.now()}-${Math.random()}`,
          source: 'custom',
          createdAt: new Date().toISOString().split('T')[0]
        };
        customTemplates.value.push(newTemplate);
      });

      localStorage.setItem('custom_templates', JSON.stringify(customTemplates.value));
      ElMessage.success(`已导入 ${templates.length} 个模板`);
    } catch (error) {
      ElMessage.error('导入失败，请检查文件格式');
    }
  };
  reader.readAsText(file);
  target.value = ''; // 重置输入
};

// 删除模板
const handleDelete = (template) => {
  ElMessageBox.confirm(`确定要删除模板「${template.name || template.title}」吗？`, '提示', {
    type: 'warning'
  }).then(() => {
    if (template.source === 'custom') {
      customTemplates.value = customTemplates.value.filter(t => t.id !== template.id);
      localStorage.setItem('custom_templates', JSON.stringify(customTemplates.value));
    } else if (template.source === 'training') {
      trainingTemplates.value = trainingTemplates.value.filter(t => t.id !== template.id);
      const allPrompts = JSON.parse(localStorage.getItem('custom_prompts') || '[]');
      const updated = allPrompts.filter((p) => p.id !== template.id);
      localStorage.setItem('custom_prompts', JSON.stringify(updated));
    }
    ElMessage.success('已删除');
  }).catch(() => {});
};

// 获取来源标签类型
const getSourceType = (source) => {
  const map = {
    standard: 'info',
    custom: 'success',
    training: 'warning'
  };
  return map[source] || '';
};

// 获取来源标签文字
const getSourceLabel = (source) => {
  const map = {
    standard: '标准模板',
    custom: '自定义',
    training: '训练中心'
  };
  return map[source] || source;
};

// 格式化日期
const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('zh-CN');
};

// 初始化
onMounted(() => {
  loadTemplates();
});
</script>

<style scoped>
.template-hub {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.stats-bar {
  display: flex;
  justify-content: space-around;
  padding: 20px;
  background: var(--el-fill-color-lighter);
  border-radius: 8px;
}

.filters {
  margin-bottom: 12px;
}

.template-card {
  margin-bottom: 16px;
  min-height: 240px;
}

.card-header {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-top h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 200px;
}

.card-meta {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.template-desc {
  margin: 12px 0;
  color: var(--el-text-color-secondary);
  font-size: 13px;
  line-height: 1.6;
}

.template-content {
  margin: 12px 0;
  padding: 12px;
  background: var(--el-fill-color-light);
  border-radius: 4px;
}

.prompt-preview {
  font-size: 13px;
  color: var(--el-text-color-regular);
  line-height: 1.6;
}

.meta {
  display: flex;
  justify-content: flex-start;
  gap: 16px;
  color: var(--el-text-color-secondary);
  font-size: 12px;
  margin-top: 8px;
}

.meta span {
  display: flex;
  align-items: center;
  gap: 4px;
}

.card-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

/* 详情对话框样式 */
.template-detail {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.detail-header {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.detail-section h4 {
  margin: 0 0 12px;
  color: var(--el-color-primary);
  font-size: 15px;
  font-weight: 500;
}

.detail-section p {
  margin: 0;
  line-height: 1.6;
  color: var(--el-text-color-regular);
}

.prompt-content {
  position: relative;
  background: var(--el-fill-color-light);
  border-radius: 4px;
  padding: 16px;
}

.prompt-content pre {
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
  line-height: 1.8;
  font-size: 14px;
  color: var(--el-text-color-regular);
}

.prompt-content .el-button {
  position: absolute;
  top: 12px;
  right: 12px;
}
</style>
