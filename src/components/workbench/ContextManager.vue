<template>
  <div class="context-manager">
    <!-- 上下文概览 -->
    <div class="context-overview">
      <div class="overview-card">
        <div class="card-icon" :class="getUsageLevel(tokenUsage)">
          <el-icon><Document /></el-icon>
        </div>
        <div class="card-content">
          <div class="card-value">{{ currentTokens }} / {{ maxTokens }}</div>
          <div class="card-label">Token使用量</div>
          <el-progress
            :percentage="tokenUsage"
            :color="getProgressColor(tokenUsage)"
            :stroke-width="8"
            :show-text="false"
          />
        </div>
      </div>
      
      <el-alert
        v-if="recommendation"
        :title="recommendation.title"
        :type="recommendation.type"
        :closable="false"
        style="margin-top: 16px"
      >
        <template #default>
          <p>{{ recommendation.message }}</p>
          <el-button 
            v-if="recommendation.action"
            size="small" 
            type="primary" 
            @click="applyRecommendation"
            style="margin-top: 8px"
          >
            {{ recommendation.actionText }}
          </el-button>
        </template>
      </el-alert>
    </div>
    
    <el-divider />
    
    <!-- 策略选择器 -->
    <div class="strategy-selector">
      <h4>上下文管理策略</h4>
      
      <el-tabs v-model="activeStrategy" class="strategy-tabs">
        <!-- 截断策略 -->
        <el-tab-pane label="截断" name="truncate">
          <div class="strategy-panel">
            <el-radio-group v-model="truncateMethod" class="method-group">
              <el-radio label="fixed" border>
                <div class="radio-content">
                  <strong>固定长度截断</strong>
                  <p>保留最近N个Token，适用于简单对话</p>
                </div>
              </el-radio>
              
              <el-radio label="sliding" border>
                <div class="radio-content">
                  <strong>滑动窗口</strong>
                  <p>保留最新对话，丢弃最早内容</p>
                </div>
              </el-radio>
              
              <el-radio label="importance" border>
                <div class="radio-content">
                  <strong>重要性排序</strong>
                  <p>基于关键词权重保留重要内容</p>
                </div>
              </el-radio>
            </el-radio-group>
            
            <div class="config-section">
              <el-form label-width="120px" size="small">
                <el-form-item label="保留长度">
                  <el-slider
                    v-model="truncateConfig.maxLength"
                    :min="100"
                    :max="4000"
                    :step="100"
                    show-input
                  />
                </el-form-item>
                
                <el-form-item label="预览效果">
                  <el-button @click="previewTruncate">预览截断结果</el-button>
                </el-form-item>
              </el-form>
            </div>
          </div>
        </el-tab-pane>
        
        <!-- 摘要策略 -->
        <el-tab-pane label="摘要" name="summarize">
          <div class="strategy-panel">
            <el-radio-group v-model="summarizeMethod" class="method-group">
              <el-radio label="extractive" border>
                <div class="radio-content">
                  <strong>抽取式摘要</strong>
                  <p>提取关键句子，保留原文表述</p>
                  <el-tag size="small" type="success">速度快</el-tag>
                </div>
              </el-radio>
              
              <el-radio label="abstractive" border>
                <div class="radio-content">
                  <strong>生成式摘要</strong>
                  <p>AI重新生成摘要，更加简洁</p>
                  <el-tag size="small" type="warning">需调用API</el-tag>
                </div>
              </el-radio>
              
              <el-radio label="hierarchical" border>
                <div class="radio-content">
                  <strong>分层摘要</strong>
                  <p>按对话轮次分层，保留结构</p>
                  <el-tag size="small" type="info">推荐</el-tag>
                </div>
              </el-radio>
            </el-radio-group>
            
            <div class="config-section">
              <el-form label-width="120px" size="small">
                <el-form-item label="压缩比例">
                  <el-slider
                    v-model="summarizeConfig.ratio"
                    :min="10"
                    :max="70"
                    :step="10"
                    show-input
                  />
                  <span class="help-text">预计节省{{ summarizeConfig.ratio }}% Token</span>
                </el-form-item>
                
                <el-form-item label="生成摘要">
                  <el-button type="primary" @click="generateSummary" :loading="summarizing">
                    {{ summarizing ? '生成中...' : '开始生成' }}
                  </el-button>
                </el-form-item>
              </el-form>
            </div>
          </div>
        </el-tab-pane>
        
        <!-- 文档检索 (LlamaIndex风格) -->
        <el-tab-pane label="文档检索" name="document-retrieval">
          <div class="strategy-panel">
            <div class="upload-section">
              <el-upload
                class="upload-dragger"
                drag
                :auto-upload="false"
                :on-change="handleFileUpload"
                multiple
                accept=".txt,.md,.pdf,.docx"
              >
                <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
                <div class="el-upload__text">
                  拖拽文件到此处或<em>点击上传</em>
                </div>
                <template #tip>
                  <div class="el-upload__tip">
                    支持 TXT、MD、PDF、DOCX 格式
                  </div>
                </template>
              </el-upload>
              
              <div v-if="uploadedDocs.length > 0" class="uploaded-list">
                <h5>已上传文档 ({{ uploadedDocs.length }})</h5>
                <div v-for="doc in uploadedDocs" :key="doc.id" class="doc-item">
                  <el-icon><Document /></el-icon>
                  <span class="doc-name">{{ doc.name }}</span>
                  <el-tag size="small">{{ doc.size }}</el-tag>
                  <el-button
                    type="danger"
                    size="small"
                    link
                    @click="removeDoc(doc.id)"
                  >
                    删除
                  </el-button>
                </div>
              </div>
            </div>
            
            <el-divider />
            
            <div class="retrieval-section">
              <h5>智能检索</h5>
              <el-input
                v-model="retrievalQuery"
                placeholder="输入问题，自动检索相关文档片段..."
                type="textarea"
                :rows="3"
              >
                <template #append>
                  <el-button
                    type="primary"
                    @click="performRetrieval"
                    :loading="retrieving"
                    :disabled="uploadedDocs.length === 0"
                  >
                    <el-icon><Search /></el-icon>
                    检索
                  </el-button>
                </template>
              </el-input>
              
              <div v-if="retrievalResults.length > 0" class="results-list">
                <h5>检索结果 ({{ retrievalResults.length }})</h5>
                <div
                  v-for="(result, idx) in retrievalResults"
                  :key="idx"
                  class="result-item"
                  :class="{ selected: selectedResults.includes(idx) }"
                  @click="toggleResult(idx)"
                >
                  <div class="result-header">
                    <span class="result-rank">#{{ idx + 1 }}</span>
                    <span class="result-source">{{ result.source }}</span>
                    <el-tag size="small" type="success">
                      相关度: {{ result.relevance }}%
                    </el-tag>
                  </div>
                  <div class="result-content">{{ result.content }}</div>
                  <el-icon v-if="selectedResults.includes(idx)" class="check-icon">
                    <Select />
                  </el-icon>
                </div>
                
                <div class="results-actions">
                  <el-button @click="selectedResults = []" size="small">
                    清空选择
                  </el-button>
                  <el-button
                    type="primary"
                    @click="injectContext"
                    :disabled="selectedResults.length === 0"
                    size="small"
                  >
                    <el-icon><DocumentAdd /></el-icon>
                    注入上下文 ({{ selectedResults.length }}个片段)
                  </el-button>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>
        
        <!-- 知识库 -->
        <el-tab-pane label="知识库" name="knowledge-base">
          <div class="strategy-panel">
            <el-alert
              title="项目知识库"
              type="info"
              :closable="false"
              style="margin-bottom: 16px"
            >
              <p>为当前项目构建专属知识库，支持语义搜索和自动引用</p>
            </el-alert>
            
            <div class="kb-stats">
              <div class="stat-card">
                <el-icon><Files /></el-icon>
                <div class="stat-value">{{ knowledgeBase.docCount }}</div>
                <div class="stat-label">文档数</div>
              </div>
              <div class="stat-card">
                <el-icon><Connection /></el-icon>
                <div class="stat-value">{{ knowledgeBase.chunkCount }}</div>
                <div class="stat-label">片段数</div>
              </div>
              <div class="stat-card">
                <el-icon><Checked /></el-icon>
                <div class="stat-value">{{ knowledgeBase.indexStatus }}</div>
                <div class="stat-label">索引状态</div>
              </div>
            </div>
            
            <el-divider />
            
            <div class="kb-search">
              <h5>语义搜索</h5>
              <el-input
                v-model="kbSearchQuery"
                placeholder="语义搜索知识库..."
                clearable
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
              
              <el-button
                type="primary"
                @click="searchKnowledgeBase"
                style="width: 100%; margin-top: 12px"
                :loading="kbSearching"
              >
                搜索知识库
              </el-button>
              
              <div v-if="kbSearchResults.length > 0" class="kb-results">
                <div v-for="result in kbSearchResults" :key="result.id" class="kb-result-item">
                  <div class="kb-result-header">
                    <strong>{{ result.title }}</strong>
                    <el-tag size="small">{{ result.score }}分</el-tag>
                  </div>
                  <p class="kb-result-snippet">{{ result.snippet }}</p>
                  <el-button size="small" type="primary" @click="useKBResult(result)">
                    使用此内容
                  </el-button>
                </div>
              </div>
            </div>
            
            <el-divider />
            
            <div class="kb-actions">
              <el-button @click="rebuildIndex" :loading="rebuilding">
                <el-icon><Refresh /></el-icon>
                重建索引
              </el-button>
              <el-button @click="exportKB">
                <el-icon><Download /></el-icon>
                导出知识库
              </el-button>
            </div>
          </div>
        </el-tab-pane>
        
        <!-- 结构化存储 -->
        <el-tab-pane label="结构化" name="structured">
          <div class="strategy-panel">
            <el-alert
              title="结构化存储说明"
              type="info"
              :closable="false"
              style="margin-bottom: 16px"
            >
              <p>将对话历史结构化存储，按需检索相关内容</p>
            </el-alert>
            
            <el-radio-group v-model="structuredMethod" class="method-group">
              <el-radio label="key_value" border>
                <div class="radio-content">
                  <strong>键值对存储</strong>
                  <p>按主题分类存储，快速检索</p>
                </div>
              </el-radio>
              
              <el-radio label="vector" border>
                <div class="radio-content">
                  <strong>向量数据库</strong>
                  <p>语义相似度检索，智能匹配</p>
                  <el-tag size="small" type="warning">需要Embedding</el-tag>
                </div>
              </el-radio>
              
              <el-radio label="graph" border>
                <div class="radio-content">
                  <strong>知识图谱</strong>
                  <p>实体关系存储，关联查询</p>
                  <el-tag size="small" type="danger">高级功能</el-tag>
                </div>
              </el-radio>
            </el-radio-group>
            
            <div class="config-section">
              <el-form label-width="120px" size="small">
                <el-form-item label="存储结构">
                  <el-tree
                    :data="structureTree"
                    :props="treeProps"
                    default-expand-all
                  />
                </el-form-item>
                
                <el-form-item label="检索测试">
                  <el-input
                    v-model="searchQuery"
                    placeholder="输入关键词测试检索..."
                  >
                    <template #append>
                      <el-button @click="testRetrieval">
                        <el-icon><Search /></el-icon>
                      </el-button>
                    </template>
                  </el-input>
                </el-form-item>
              </el-form>
            </div>
          </div>
        </el-tab-pane>
        
        <!-- 智能混合 -->
        <el-tab-pane label="智能混合" name="hybrid">
          <div class="strategy-panel">
            <el-alert
              title="AI智能推荐"
              type="success"
              :closable="false"
              style="margin-bottom: 16px"
            >
              <p>根据当前内容自动选择最佳策略组合</p>
            </el-alert>
            
            <div class="hybrid-strategies">
              <div class="strategy-card" v-for="strategy in hybridStrategies" :key="strategy.id">
                <div class="strategy-header">
                  <el-icon :style="{ color: strategy.color }">
                    <component :is="strategy.icon" />
                  </el-icon>
                  <h5>{{ strategy.name }}</h5>
                  <el-tag :type="strategy.tagType" size="small">
                    {{ strategy.score }}分
                  </el-tag>
                </div>
                <p class="strategy-desc">{{ strategy.description }}</p>
                <div class="strategy-metrics">
                  <span><strong>节省:</strong> {{ strategy.saving }}</span>
                  <span><strong>成本:</strong> {{ strategy.cost }}</span>
                  <span><strong>质量:</strong> {{ strategy.quality }}</span>
                </div>
                <el-button 
                  size="small" 
                  type="primary" 
                  @click="applyHybridStrategy(strategy)"
                  style="width: 100%; margin-top: 12px"
                >
                  应用此策略
                </el-button>
              </div>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
    
    <!-- 策略预览对话框 -->
    <el-dialog v-model="showPreview" title="策略效果预览" width="800px">
      <div class="preview-content">
        <div class="preview-comparison">
          <div class="comparison-item">
            <h4>原始内容</h4>
            <div class="content-box">
              <pre>{{ previewData.original }}</pre>
            </div>
            <div class="metrics">
              <el-tag>{{ previewData.originalTokens }} Tokens</el-tag>
            </div>
          </div>
          
          <div class="comparison-arrow">
            <el-icon><Right /></el-icon>
          </div>
          
          <div class="comparison-item">
            <h4>处理后</h4>
            <div class="content-box processed">
              <pre>{{ previewData.processed }}</pre>
            </div>
            <div class="metrics">
              <el-tag type="success">{{ previewData.processedTokens }} Tokens</el-tag>
              <el-tag type="warning">节省 {{ previewData.savedTokens }} ({{ previewData.savedPercent }}%)</el-tag>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="showPreview = false">取消</el-button>
        <el-button type="primary" @click="confirmApply">应用策略</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  content: {
    type: String,
    default: ''
  },
  maxTokens: {
    type: Number,
    default: 4000
  }
})

const emit = defineEmits(['apply-strategy', 'update-content'])

// 状态管理
const activeStrategy = ref('truncate')
const truncateMethod = ref('sliding')
const summarizeMethod = ref('hierarchical')
const structuredMethod = ref('key_value')
const summarizing = ref(false)
const showPreview = ref(false)
const searchQuery = ref('')

// 文档检索相关
const uploadedDocs = ref([])
const retrievalQuery = ref('')
const retrieving = ref(false)
const retrievalResults = ref([])
const selectedResults = ref([])

// 知识库相关
const knowledgeBase = ref({
  docCount: 0,
  chunkCount: 0,
  indexStatus: '未初始化'
})
const kbSearchQuery = ref('')
const kbSearching = ref(false)
const kbSearchResults = ref([])
const rebuilding = ref(false)

// 配置
const truncateConfig = ref({
  maxLength: 2000
})

const summarizeConfig = ref({
  ratio: 40
})

// 当前Token使用量
const currentTokens = computed(() => {
  return Math.floor(props.content.length * 0.5) // 简单估算
})

const tokenUsage = computed(() => {
  return Math.min(Math.round((currentTokens.value / props.maxTokens) * 100), 100)
})

// 预览数据
const previewData = ref({
  original: '',
  processed: '',
  originalTokens: 0,
  processedTokens: 0,
  savedTokens: 0,
  savedPercent: 0
})

// 结构树
const structureTree = ref([
  {
    label: '对话历史',
    children: [
      { label: '第1轮: 用户询问' },
      { label: '第2轮: AI回答' },
      { label: '第3轮: 用户追问' }
    ]
  },
  {
    label: '关键信息',
    children: [
      { label: '用户偏好' },
      { label: '上下文要点' }
    ]
  }
])

const treeProps = {
  children: 'children',
  label: 'label'
}

// 混合策略推荐
const hybridStrategies = ref([
  {
    id: 1,
    name: '摘要 + 截断组合',
    description: '先生成摘要保留核心信息，再截断冗余内容',
    score: 95,
    tagType: 'success',
    icon: 'TrendCharts',
    color: '#10b981',
    saving: '60%',
    cost: '中等',
    quality: '高'
  },
  {
    id: 2,
    name: '滑动窗口 + 关键信息提取',
    description: '保留最新对话，提取历史关键点',
    score: 88,
    tagType: 'success',
    icon: 'DataLine',
    color: '#3b82f6',
    saving: '45%',
    cost: '低',
    quality: '中高'
  },
  {
    id: 3,
    name: '向量检索 + 动态加载',
    description: '智能检索相关历史，按需加载',
    score: 92,
    tagType: 'warning',
    icon: 'MagicStick',
    color: '#f59e0b',
    saving: '70%',
    cost: '高',
    quality: '最高'
  }
])

// AI推荐
const recommendation = computed(() => {
  if (tokenUsage.value < 50) {
    return null
  } else if (tokenUsage.value < 70) {
    return {
      title: '建议启用监控',
      type: 'info',
      message: '上下文使用量接近警戒线，建议关注Token消耗',
      action: null
    }
  } else if (tokenUsage.value < 85) {
    return {
      title: '推荐使用摘要策略',
      type: 'warning',
      message: '上下文较长，建议使用分层摘要节省Token（预计节省40%）',
      action: 'summarize',
      actionText: '启用摘要'
    }
  } else {
    return {
      title: '需要截断处理',
      type: 'danger',
      message: '上下文即将超限！建议立即使用滑动窗口截断',
      action: 'truncate',
      actionText: '立即截断'
    }
  }
})

// 工具方法
const getUsageLevel = (usage) => {
  if (usage >= 85) return 'danger'
  if (usage >= 70) return 'warning'
  if (usage >= 50) return 'info'
  return 'normal'
}

const getProgressColor = (usage) => {
  if (usage >= 85) return '#ef4444'
  if (usage >= 70) return '#f59e0b'
  if (usage >= 50) return '#3b82f6'
  return '#10b981'
}

const applyRecommendation = () => {
  if (recommendation.value.action === 'summarize') {
    activeStrategy.value = 'summarize'
    generateSummary()
  } else if (recommendation.value.action === 'truncate') {
    activeStrategy.value = 'truncate'
    previewTruncate()
  }
}

const previewTruncate = () => {
  const original = props.content || '这是一段很长的上下文内容...'
  const maxLen = truncateConfig.value.maxLength
  
  let processed = ''
  if (truncateMethod.value === 'fixed') {
    processed = original.substring(0, maxLen) + '\n...[已截断]'
  } else if (truncateMethod.value === 'sliding') {
    const start = Math.max(0, original.length - maxLen)
    processed = '...[已省略前文]\n' + original.substring(start)
  } else {
    // 重要性排序（模拟）
    processed = original.substring(0, maxLen) + '\n...[保留重要内容]'
  }
  
  previewData.value = {
    original,
    processed,
    originalTokens: Math.floor(original.length * 0.5),
    processedTokens: Math.floor(processed.length * 0.5),
    savedTokens: Math.floor((original.length - processed.length) * 0.5),
    savedPercent: Math.round(((original.length - processed.length) / original.length) * 100)
  }
  
  showPreview.value = true
}

const generateSummary = async () => {
  summarizing.value = true
  
  // 模拟AI摘要生成
  await new Promise(resolve => setTimeout(resolve, 2000))
  
  const original = props.content || '这是一段很长的对话历史...'
  const ratio = summarizeConfig.value.ratio / 100
  const targetLength = Math.floor(original.length * (1 - ratio))
  
  let processed = ''
  if (summarizeMethod.value === 'extractive') {
    processed = '[摘要] ' + original.substring(0, targetLength)
  } else if (summarizeMethod.value === 'abstractive') {
    processed = '[AI生成摘要]\n核心要点：\n1. 用户询问了关于XX的问题\n2. 系统提供了YY的解答\n3. 讨论了ZZ的细节'
  } else {
    processed = '[分层摘要]\n# 第1-3轮对话\n要点总结...\n\n# 第4-6轮对话\n要点总结...'
  }
  
  previewData.value = {
    original,
    processed,
    originalTokens: Math.floor(original.length * 0.5),
    processedTokens: Math.floor(processed.length * 0.5),
    savedTokens: Math.floor((original.length - processed.length) * 0.5),
    savedPercent: summarizeConfig.value.ratio
  }
  
  summarizing.value = false
  showPreview.value = true
  ElMessage.success('摘要生成完成')
}

// 文档上传
const handleFileUpload = (file) => {
  const newDoc = {
    id: Date.now(),
    name: file.name,
    size: (file.size / 1024).toFixed(2) + ' KB',
    file: file.raw
  }
  uploadedDocs.value.push(newDoc)
  
  // 更新知识库统计
  knowledgeBase.value.docCount = uploadedDocs.value.length
  knowledgeBase.value.chunkCount += Math.floor(Math.random() * 10) + 5
  knowledgeBase.value.indexStatus = '已索引'
  
  ElMessage.success(`已上传: ${file.name}`)
}

const removeDoc = (id) => {
  uploadedDocs.value = uploadedDocs.value.filter(doc => doc.id !== id)
  knowledgeBase.value.docCount = uploadedDocs.value.length
  ElMessage.info('文档已删除')
}

// 执行检索
const performRetrieval = async () => {
  if (!retrievalQuery.value.trim()) {
    ElMessage.warning('请输入检索问题')
    return
  }
  
  retrieving.value = true
  retrievalResults.value = []
  
  try {
    // 模拟检索过程
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    // 生成模拟结果
    retrievalResults.value = [
      {
        source: uploadedDocs.value[0]?.name || '文档1.txt',
        content: '这是从文档中检索到的相关段落。根据你的问题，这里包含了最相关的信息...',
        relevance: 95
      },
      {
        source: uploadedDocs.value[1]?.name || '文档2.md',
        content: '另一个相关段落。这里提供了补充信息和背景知识...',
        relevance: 87
      },
      {
        source: uploadedDocs.value[0]?.name || '文档1.txt',
        content: '第三个相关片段。包含了具体的实施细节和注意事项...',
        relevance: 82
      }
    ]
    
    ElMessage.success(`找到${retrievalResults.value.length}个相关片段`)
  } catch (error) {
    ElMessage.error('检索失败')
  } finally {
    retrieving.value = false
  }
}

const toggleResult = (index) => {
  const idx = selectedResults.value.indexOf(index)
  if (idx > -1) {
    selectedResults.value.splice(idx, 1)
  } else {
    selectedResults.value.push(index)
  }
}

// 注入上下文
const injectContext = () => {
  const selected = selectedResults.value.map(idx => retrievalResults.value[idx])
  
  const contextText = `
参考资料：
${selected.map((r, i) => `
[来源${i + 1}: ${r.source}]
${r.content}
`).join('\n')}

---
用户问题：${retrievalQuery.value}
`
  
  emit('update-content', contextText)
  ElMessage.success(`已注入${selected.length}个片段到编辑器`)
  selectedResults.value = []
}

// 知识库搜索
const searchKnowledgeBase = async () => {
  if (!kbSearchQuery.value.trim()) {
    ElMessage.warning('请输入搜索内容')
    return
  }
  
  kbSearching.value = true
  kbSearchResults.value = []
  
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    kbSearchResults.value = [
      {
        id: 1,
        title: '相关概念解释',
        snippet: '这是知识库中关于该主题的详细解释...',
        score: 92
      },
      {
        id: 2,
        title: '最佳实践案例',
        snippet: '根据以往经验，推荐使用以下方法...',
        score: 88
      },
      {
        id: 3,
        title: '常见问题解答',
        snippet: 'Q: 如何处理这种情况？A: 建议...',
        score: 85
      }
    ]
    
    ElMessage.success(`找到${kbSearchResults.value.length}条相关记录`)
  } catch (error) {
    ElMessage.error('搜索失败')
  } finally {
    kbSearching.value = false
  }
}

const useKBResult = (result) => {
  const contextText = `
[知识库引用: ${result.title}]
${result.snippet}
`
  emit('update-content', contextText)
  ElMessage.success('已应用知识库内容')
}

const rebuildIndex = async () => {
  rebuilding.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 2000))
    knowledgeBase.value.indexStatus = '已更新'
    ElMessage.success('索引重建完成')
  } catch (error) {
    ElMessage.error('重建失败')
  } finally {
    rebuilding.value = false
  }
}

const exportKB = () => {
  ElMessage.info('知识库导出功能开发中')
}

const testRetrieval = () => {
  if (!searchQuery.value) {
    ElMessage.warning('请输入检索关键词')
    return
  }
  ElMessage.success(`检索到3条相关记录：${searchQuery.value}`)
}

const applyHybridStrategy = (strategy) => {
  ElMessage.success(`已应用策略：${strategy.name}`)
  emit('apply-strategy', strategy)
}

const confirmApply = () => {
  emit('update-content', previewData.value.processed)
  showPreview.value = false
  ElMessage.success('策略已应用')
}

// 暴露方法给父组件
defineExpose({
  previewTruncate,
  generateSummary
})
</script>

<style scoped lang="scss">
.context-manager {
  padding: 16px;
  height: 100%;
  overflow-y: auto;
  
  .context-overview {
    .overview-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px;
      background: var(--bg-tertiary);
      border-radius: var(--radius-md);
      
      .card-icon {
        width: 56px;
        height: 56px;
        border-radius: var(--radius-md);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        color: white;
        
        &.normal {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
        }
        
        &.info {
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
        }
        
        &.warning {
          background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
        }
        
        &.danger {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
        }
      }
      
      .card-content {
        flex: 1;
        
        .card-value {
          font-size: 20px;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 4px;
        }
        
        .card-label {
          font-size: 12px;
          color: var(--text-tertiary);
          margin-bottom: 8px;
        }
      }
    }
  }
  
  .strategy-selector {
    h4 {
      font-size: 16px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 16px;
    }
    
    .strategy-tabs {
      :deep(.el-tabs__content) {
        padding: 16px 0;
      }
    }
    
    .strategy-panel {
      .method-group {
        display: flex;
        flex-direction: column;
        gap: 12px;
        margin-bottom: 24px;
        
        :deep(.el-radio) {
          height: auto;
          margin-right: 0;
          
          .el-radio__label {
            width: 100%;
          }
        }
        
        .radio-content {
          padding: 8px 0;
          
          strong {
            display: block;
            font-size: 14px;
            color: var(--text-primary);
            margin-bottom: 4px;
          }
          
          p {
            font-size: 12px;
            color: var(--text-tertiary);
            margin: 0 0 8px 0;
          }
        }
      }
      
      .config-section {
        padding: 16px;
        background: var(--bg-tertiary);
        border-radius: var(--radius-md);
        
        .help-text {
          font-size: 12px;
          color: var(--text-tertiary);
          margin-left: 12px;
        }
      }
      
      .hybrid-strategies {
        display: grid;
        grid-template-columns: 1fr;
        gap: 16px;
        
        .strategy-card {
          padding: 16px;
          background: var(--bg-tertiary);
          border: 1px solid var(--border-primary);
          border-radius: var(--radius-md);
          transition: all var(--transition-fast);
          
          &:hover {
            border-color: var(--primary-color);
          }
          
          .strategy-header {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 12px;
            
            h5 {
              flex: 1;
              font-size: 15px;
              font-weight: 600;
              color: var(--text-primary);
              margin: 0;
            }
          }
          
          .strategy-desc {
            font-size: 13px;
            color: var(--text-secondary);
            line-height: 1.6;
            margin-bottom: 12px;
          }
          
          .strategy-metrics {
            display: flex;
            justify-content: space-between;
            font-size: 12px;
            color: var(--text-tertiary);
            
            strong {
              color: var(--text-secondary);
            }
          }
        }
      }
    }
  }
  
  .preview-content {
    .preview-comparison {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      gap: 16px;
      
      .comparison-item {
        h4 {
          font-size: 14px;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 12px;
        }
        
        .content-box {
          padding: 16px;
          background: var(--bg-tertiary);
          border: 1px solid var(--border-primary);
          border-radius: var(--radius-md);
          min-height: 200px;
          max-height: 300px;
          overflow-y: auto;
          margin-bottom: 12px;
          
          &.processed {
            border-color: var(--success);
          }
          
          pre {
            margin: 0;
            font-size: 13px;
            line-height: 1.6;
            color: var(--text-primary);
            white-space: pre-wrap;
            font-family: 'Monaco', 'Menlo', monospace;
          }
        }
        
        .metrics {
          display: flex;
          gap: 8px;
        }
      }
      
      .comparison-arrow {
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        color: var(--text-tertiary);
      }
    }
  }
  
  // 文档检索样式
  .upload-section {
    margin-bottom: 16px;
    
    .uploaded-list {
      margin-top: 16px;
      
      h5 {
        font-size: 14px;
        font-weight: 600;
        color: var(--text-primary);
        margin-bottom: 12px;
      }
      
      .doc-item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px;
        background: rgba(102, 126, 234, 0.05);
        border: 1px solid rgba(102, 126, 234, 0.2);
        border-radius: 8px;
        margin-bottom: 8px;
        
        .doc-name {
          flex: 1;
          font-size: 13px;
          color: var(--text-primary);
        }
      }
    }
  }
  
  .retrieval-section {
    h5 {
      font-size: 14px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 12px;
    }
    
    .results-list {
      margin-top: 16px;
      
      .result-item {
        padding: 16px;
        background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.03) 100%);
        border: 2px solid rgba(102, 126, 234, 0.2);
        border-radius: 12px;
        margin-bottom: 12px;
        cursor: pointer;
        transition: all 0.3s ease;
        position: relative;
        
        &:hover {
          border-color: rgba(102, 126, 234, 0.4);
          transform: translateY(-2px);
        }
        
        &.selected {
          border-color: #667eea;
          background: rgba(102, 126, 234, 0.1);
        }
        
        .result-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 8px;
          
          .result-rank {
            width: 28px;
            height: 28px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            font-weight: 600;
            color: white;
          }
          
          .result-source {
            flex: 1;
            font-size: 13px;
            font-weight: 600;
            color: var(--text-primary);
          }
        }
        
        .result-content {
          font-size: 13px;
          line-height: 1.6;
          color: var(--text-secondary);
          padding-left: 40px;
        }
        
        .check-icon {
          position: absolute;
          top: 12px;
          right: 12px;
          font-size: 20px;
          color: #667eea;
        }
      }
      
      .results-actions {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
        margin-top: 16px;
      }
    }
  }
  
  // 知识库样式
  .kb-stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    margin-bottom: 16px;
    
    .stat-card {
      padding: 16px;
      background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.03) 100%);
      border: 2px solid rgba(102, 126, 234, 0.2);
      border-radius: 12px;
      text-align: center;
      
      .stat-value {
        font-size: 24px;
        font-weight: 700;
        color: var(--primary-color);
        margin: 8px 0;
      }
      
      .stat-label {
        font-size: 12px;
        color: var(--text-tertiary);
      }
    }
  }
  
  .kb-search {
    h5 {
      font-size: 14px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 12px;
    }
    
    .kb-results {
      margin-top: 16px;
      
      .kb-result-item {
        padding: 16px;
        background: rgba(255, 255, 255, 0.02);
        border: 2px solid rgba(102, 126, 234, 0.2);
        border-radius: 12px;
        margin-bottom: 12px;
        
        .kb-result-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
          
          strong {
            color: var(--text-primary);
            font-size: 14px;
          }
        }
        
        .kb-result-snippet {
          font-size: 13px;
          line-height: 1.6;
          color: var(--text-secondary);
          margin-bottom: 12px;
        }
      }
    }
  }
  
  .kb-actions {
    display: flex;
    justify-content: space-between;
    gap: 12px;
  }
}
</style>
