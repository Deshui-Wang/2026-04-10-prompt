<template>
  <div class="workbench-pro">
    <!-- 专业工具栏 -->
    <div class="pro-toolbar">
      <div class="toolbar-left">
        <el-dropdown @command="handleProjectCommand">
          <el-button size="default">
            <el-icon><Folder /></el-icon>
            {{ currentProject.name || '选择项目' }}
            <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="new">
                <el-icon><FolderAdd /></el-icon>
                新建项目
              </el-dropdown-item>
              <el-dropdown-item divided v-for="proj in recentProjects" :key="proj.id" :command="proj.id">
                {{ proj.name }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        
        <el-divider direction="vertical" />
        
        <el-button-group>
          <el-button @click="handleNew" size="default">
            <el-icon><DocumentAdd /></el-icon>
            新建提示词
          </el-button>
          <el-button @click="handleSave" size="default">
            <el-icon><Document /></el-icon>
            保存
          </el-button>
        </el-button-group>
        
        <el-divider direction="vertical" />
        
        <el-button type="primary" @click="handleCommit" size="default">
          <el-icon><Upload /></el-icon>
          提交版本
        </el-button>
        
        <el-divider direction="vertical" />
        
        <el-button-group>
          <el-button @click="showRightPanel('analyzer')" size="default">
            <el-icon><DataAnalysis /></el-icon>
            分析
          </el-button>
          
          <el-button @click="showRightPanel('context')" size="default">
            <el-icon><Document /></el-icon>
            上下文
          </el-button>
          
          <el-button @click="showRightPanel('multimodal')" size="default">
            <el-icon><Picture /></el-icon>
            多模态
          </el-button>
        </el-button-group>
      </div>
      
      <div class="toolbar-right">
        <el-tag v-if="currentProject.name" type="info" size="large">
          {{ promptsInProject.length }} 个提示词
        </el-tag>
        
        <el-select v-model="currentVersion" size="default" style="width: 150px" placeholder="版本">
          <el-option v-for="v in versions" :key="v.id" :label="v.label" :value="v.id" />
        </el-select>
        
        <el-button @click="showVersionHistory = true" size="default">
          <el-icon><Clock /></el-icon>
          历史
        </el-button>
        
        <el-button @click="rightDrawerVisible = !rightDrawerVisible" size="default" :type="rightDrawerVisible ? 'primary' : ''">
          <el-icon><Menu /></el-icon>
          {{ rightDrawerVisible ? '关闭面板' : '辅助功能' }}
        </el-button>
      </div>
    </div>

    <!-- 三/四栏IDE布局 -->
    <div class="ide-layout">
      <!-- 左侧面板：框架和示例 -->
      <div class="left-panel" :style="{ width: leftWidth + 'px' }" v-show="showLeftPanel">
        <el-tabs v-model="activeLeftTab">
          <el-tab-pane label="框架库" name="frameworks">
            <FrameworkLibrary @apply-framework="applyFramework" />
          </el-tab-pane>
          
          <el-tab-pane label="示例库" name="examples">
            <ExampleManager @insert-example="insertExample" />
          </el-tab-pane>
        </el-tabs>
      </div>
      
      <!-- 中间编辑区 -->
      <div class="center-panel">
        <div class="editor-header">
          <el-input
            v-model="promptForm.name"
            placeholder="提示词名称"
            size="default"
            class="prompt-name-input"
          />
          
          <div class="header-actions">
            <el-select v-model="promptForm.modality" placeholder="生成类型" size="small" style="width: 120px">
              <el-option label="📝 文本" value="text" />
              <el-option label="🎨 图片" value="image" />
              <el-option label="🎵 音频" value="audio" />
              <el-option label="🎬 视频" value="video" />
            </el-select>
            
            <el-select v-model="selectedModels" placeholder="选择模型" size="small" style="width: 180px" multiple collapse-tags>
              <el-option-group v-if="promptForm.modality === 'text'" label="文本模型">
                <el-option label="GPT-4" value="gpt-4" />
                <el-option label="GPT-3.5 Turbo" value="gpt-3.5-turbo" />
                <el-option label="Claude 2" value="claude-2" />
                <el-option label="Gemini Pro" value="gemini-pro" />
              </el-option-group>
              
              <el-option-group v-if="promptForm.modality === 'image'" label="图像模型">
                <el-option label="DALL-E 3" value="dall-e-3" />
                <el-option label="Midjourney" value="midjourney" />
                <el-option label="Stable Diffusion" value="sd-xl" />
              </el-option-group>
              
              <el-option-group v-if="promptForm.modality === 'audio'" label="音频模型">
                <el-option label="ElevenLabs" value="elevenlabs" />
                <el-option label="Azure TTS" value="azure-tts" />
                <el-option label="OpenAI TTS" value="openai-tts" />
              </el-option-group>
              
              <el-option-group v-if="promptForm.modality === 'video'" label="视频模型">
                <el-option label="Runway Gen-2" value="runway-gen2" />
                <el-option label="Pika Labs" value="pika" />
                <el-option label="Stable Video" value="stable-video" />
              </el-option-group>
            </el-select>
            
            <el-tag v-if="selectedModels.length > 1" type="success" size="small">
              多模型对比
            </el-tag>
            
            <el-button type="primary" size="small" @click="saveToRegistry">
              <el-icon><FolderAdd /></el-icon>
              存入资产库
            </el-button>
          </div>
        </div>
        
        <div class="editor-main">
          <el-input
            v-model="promptForm.content"
            type="textarea"
            :rows="20"
            placeholder="在这里编写你的提示词...&#10;&#10;提示:&#10;- 使用 {{变量名}} 定义变量&#10;- 点击左侧框架库快速插入结构&#10;- Ctrl+S 保存，Ctrl+Enter 运行"
            class="prompt-editor-large"
            @keydown.ctrl.s.prevent="handleSave"
            @keydown.ctrl.enter.prevent="handleRun"
          />
          
          <div v-if="detectedVariables.length > 0" class="variables-indicator">
            <el-icon><Setting /></el-icon>
            <span>检测到 {{ detectedVariables.length }} 个变量</span>
            <div class="variable-tags">
              <el-tag
                v-for="variable in detectedVariables"
                :key="variable"
                size="small"
                type="info"
              >
                {{ variable }}
              </el-tag>
            </div>
          </div>
        </div>
        
        <!-- 运行配置区（编辑器下方） -->
        <div class="run-config-section">
          <div class="config-header">
            <h4>运行配置</h4>
          </div>
          <div class="config-content">
            <el-form inline size="small">
              <el-form-item
                v-for="variable in detectedVariables"
                :key="variable"
                :label="variable"
              >
                <el-input
                  v-model="variableValues[variable]"
                  :placeholder="`输入 ${variable} 的值`"
                  style="width: 200px"
                />
              </el-form-item>
              
              <el-form-item>
                <el-button type="primary" @click="handleRun" :loading="running">
                  <el-icon><CaretRight /></el-icon>
                  运行
                </el-button>
                <el-button v-if="selectedModels.length > 1" type="success" @click="handleMultiModelRun" :loading="running">
                  <el-icon><Coordinate /></el-icon>
                  多模型对比运行
                </el-button>
              </el-form-item>
            </el-form>
          </div>
        </div>
        
        <!-- 结果展示区（运行配置下方） -->
        <div class="results-section" v-if="runOutput || multiModelResults.length > 0">
          <el-tabs v-model="activeResultTab">
            <el-tab-pane label="单模型结果" name="single" v-if="runOutput">
              <div class="single-result">
                <div class="result-header">
                  <span>{{ currentModel }} 输出结果</span>
                  <el-button size="small" link @click="copyOutput">
                    <el-icon><DocumentCopy /></el-icon>
                    复制
                  </el-button>
                </div>
                <div class="result-content">{{ runOutput }}</div>
                <div class="result-meta">
                  <el-tag size="small">Token: {{ Math.floor(Math.random() * 200) + 50 }}</el-tag>
                  <el-tag size="small" type="success">耗时: {{ (Math.random() * 2 + 1).toFixed(1) }}s</el-tag>
                </div>
              </div>
            </el-tab-pane>
            
            <el-tab-pane label="多模型对比" name="compare" v-if="multiModelResults.length > 1">
              <div class="multi-results">
                <div class="results-grid">
                  <div v-for="result in multiModelResults" :key="result.model" class="result-card">
                    <div class="card-header">
                      <strong>{{ result.model }}</strong>
                      <el-button size="small" link @click="copyText(result.output)">
                        <el-icon><DocumentCopy /></el-icon>
                      </el-button>
                    </div>
                    <div class="card-content">{{ result.output }}</div>
                    <div class="card-meta">
                      <el-tag size="small">{{ result.tokens }} tokens</el-tag>
                      <el-tag size="small" :type="result.time < 2 ? 'success' : 'warning'">{{ result.time }}s</el-tag>
                      <el-tag size="small" type="info">{{ result.cost }}</el-tag>
                    </div>
                  </div>
                </div>
                <div class="comparison-summary">
                  <h4>对比总结</h4>
                  <p>✅ 速度最快: {{ fastestModel }}</p>
                  <p>💰 成本最低: {{ cheapestModel }}</p>
                </div>
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>
      
      <!-- 右侧保留，但改为窄边栏，只放辅助功能 -->
      <div class="right-sidebar" :style="{ width: rightWidth + 'px' }" v-if="showRightSidebar">">
        <el-tabs v-model="activeRightTab">
          <el-tab-pane label="预览" name="preview">
            <div class="preview-panel">
              <div class="preview-content">
                <h4>{{ promptForm.name || '未命名提示词' }}</h4>
                <p class="preview-text">{{ promptForm.content || '暂无内容' }}</p>
              </div>
            </div>
          </el-tab-pane>
          
          <el-tab-pane label="分析" name="analyzer">
            <PromptAnalyzer
              ref="analyzerRef"
              :content="promptForm.content"
              @apply-suggestion="applySuggestion"
            />
          </el-tab-pane>
          
          <el-tab-pane label="运行" name="run">
            <div class="run-panel">
              <el-form label-width="80px" size="small">
                <el-form-item label="模型">
                  <el-select v-model="runConfig.model">
                    <el-option label="GPT-4" value="gpt-4" />
                    <el-option label="GPT-3.5" value="gpt-3.5-turbo" />
                    <el-option label="Claude 2" value="claude-2" />
                  </el-select>
                </el-form-item>
                
                <el-form-item
                  v-for="variable in detectedVariables"
                  :key="variable"
                  :label="variable"
                >
                  <el-input
                    v-model="variableValues[variable]"
                    :placeholder="`输入 ${variable} 的值`"
                  />
                </el-form-item>
                
                <el-form-item>
                  <el-button type="primary" @click="handleRun" :loading="running">
                    <el-icon><CaretRight /></el-icon>
                    运行
                  </el-button>
                </el-form-item>
              </el-form>
              
              <div v-if="runOutput" class="run-output">
                <div class="output-header">
                  <span>输出结果</span>
                  <el-button size="small" link @click="copyOutput">
                    <el-icon><DocumentCopy /></el-icon>
                    复制
                  </el-button>
                </div>
                <div class="output-content">{{ runOutput }}</div>
              </div>
            </div>
          </el-tab-pane>
          
          <el-tab-pane label="测试" name="test">
            <TestPanel :prompt="promptForm.content" />
          </el-tab-pane>
          
          <el-tab-pane label="上下文" name="context">
            <ContextManager
              :content="promptForm.content"
              :max-tokens="4000"
              @apply-strategy="handleApplyStrategy"
              @update-content="updateContent"
            />
          </el-tab-pane>
          
          <el-tab-pane label="多模态" name="multimodal">
            <MultimodalTool
              @insert-prompt="insertMultimodalPrompt"
            />
          </el-tab-pane>
        </el-tabs>
      </div>
      
      <!-- 右侧固定面板 - 真正的同屏展示 -->
      <div class="right-panel" v-show="rightDrawerVisible" :style="{ width: rightPanelWidth + 'px' }">
        <div class="right-panel-header">
          <h3>辅助功能</h3>
          <el-button size="small" text @click="rightDrawerVisible = false">
            <el-icon><Close /></el-icon>
          </el-button>
        </div>
        
        <el-tabs v-model="activeRightTab" class="right-panel-tabs">
          <el-tab-pane label="智能分析" name="analyzer">
            <PromptAnalyzer
              ref="analyzerRef"
              :content="promptForm.content"
              @apply-suggestion="applySuggestion"
              @update-content="updateContent"
            />
          </el-tab-pane>
          
          <el-tab-pane label="上下文管理" name="context">
            <ContextManager
              :content="promptForm.content"
              :max-tokens="4000"
              @apply-strategy="handleApplyStrategy"
              @update-content="updateContent"
            />
          </el-tab-pane>
          
          <el-tab-pane label="多模态工具" name="multimodal">
            <MultimodalTool
              @insert-prompt="insertMultimodalPrompt"
            />
          </el-tab-pane>
          
          <el-tab-pane label="测试工具" name="test">
            <TestPanel :prompt="promptForm.content" />
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>
    
    <!-- 新建项目对话框 -->
    <el-dialog v-model="showProjectDialog" title="新建项目" width="600px">
      <el-form :model="newProjectForm" label-width="100px">
        <el-form-item label="项目名称">
          <el-input v-model="newProjectForm.name" placeholder="例如：客服对话助手" />
        </el-form-item>
        <el-form-item label="项目描述">
          <el-input
            v-model="newProjectForm.description"
            type="textarea"
            :rows="3"
            placeholder="简要描述项目用途..."
          />
        </el-form-item>
        <el-form-item label="生成类型">
          <el-radio-group v-model="newProjectForm.modality">
            <el-radio label="text">📝 文本生成</el-radio>
            <el-radio label="image">🎨 图片生成</el-radio>
            <el-radio label="audio">🎵 音频生成</el-radio>
            <el-radio label="video">🎬 视频生成</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="默认模型">
          <el-select v-model="newProjectForm.defaultModels" multiple placeholder="选择常用模型">
            <el-option label="GPT-4" value="gpt-4" />
            <el-option label="GPT-3.5" value="gpt-3.5-turbo" />
            <el-option label="Claude 2" value="claude-2" />
            <el-option label="Gemini Pro" value="gemini-pro" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showProjectDialog = false">取消</el-button>
        <el-button type="primary" @click="createProject">创建项目</el-button>
      </template>
    </el-dialog>
    
    <!-- Commit 对话框 -->
    <el-dialog v-model="showCommitDialog" title="提交版本" width="500px">
      <el-form :model="commitForm" label-width="100px">
        <el-form-item label="版本号">
          <el-input v-model="commitForm.version" placeholder="v1.0.0" />
        </el-form-item>
        <el-form-item label="提交说明">
          <el-input
            v-model="commitForm.message"
            type="textarea"
            :rows="4"
            placeholder="描述本次修改的内容..."
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showCommitDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmCommit">
          <el-icon><Upload /></el-icon>
          提交
        </el-button>
      </template>
    </el-dialog>

    <!-- 版本历史 -->
    <el-drawer v-model="showVersionHistory" title="版本历史" size="500px">
      <el-timeline>
        <el-timeline-item
          v-for="version in versionHistory"
          :key="version.id"
          :timestamp="version.time"
        >
          <div class="version-item">
            <strong>{{ version.version }}</strong>
            <p>{{ version.message }}</p>
          </div>
        </el-timeline-item>
      </el-timeline>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import FrameworkLibrary from '@/components/workbench/FrameworkLibrary-V2.vue'
import ExampleManager from '@/components/workbench/ExampleManager.vue'
import PromptAnalyzer from '@/components/workbench/PromptAnalyzer.vue'
import ContextManager from '@/components/workbench/ContextManager.vue'
import MultimodalTool from '@/components/workbench/MultimodalTool.vue'
import TestPanel from '@/components/workbench/TestPanel.vue'

const activeLeftTab = ref('frameworks')
const activeRightTab = ref('analyzer')
const leftWidth = ref(320)
const rightWidth = ref(420)
const rightPanelWidth = ref(480)
const showLeftPanel = ref(true)

const promptForm = ref({
  name: '',
  modality: 'text',
  content: ''
})

// 多模型选择
const selectedModels = ref(['gpt-4'])

const runConfig = ref({
  model: 'gpt-3.5-turbo'
})

const variableValues = ref({})
const running = ref(false)
const runOutput = ref('')
const currentModel = ref('GPT-4')

// 多模型结果
const multiModelResults = ref([])
const activeResultTab = ref('single')
const showRightSidebar = ref(false)

// 对比统计
const fastestModel = computed(() => {
  if (multiModelResults.value.length === 0) return '-'
  const fastest = multiModelResults.value.reduce((min, r) => r.time < min.time ? r : min)
  return fastest.model
})

const cheapestModel = computed(() => {
  if (multiModelResults.value.length === 0) return '-'
  const cheapest = multiModelResults.value.reduce((min, r) => {
    const minCost = min.cost === '免费' ? 0 : parseFloat(min.cost.replace('$', ''))
    const rCost = r.cost === '免费' ? 0 : parseFloat(r.cost.replace('$', ''))
    return rCost < minCost ? r : min
  })
  return cheapest.model
})

const showCommitDialog = ref(false)
const showVersionHistory = ref(false)
const showProjectDialog = ref(false)
const rightDrawerVisible = ref(false)
const analyzerRef = ref(null)

// 项目管理
const currentProject = ref({
  id: '',
  name: '',
  description: ''
})

const recentProjects = ref([
  { id: 'demo1', name: '客服对话助手', modality: 'text' },
  { id: 'demo2', name: '产品文案生成', modality: 'text' },
  { id: 'demo3', name: 'DALL-E图片项目', modality: 'image' }
])

const promptsInProject = ref([])

const newProjectForm = ref({
  name: '',
  description: '',
  modality: 'text',
  defaultModels: []
})

const commitForm = ref({
  version: '',
  message: ''
})

const currentVersion = ref('v1.0.0')
const versions = ref([
  { id: 'v1.0.0', label: 'v1.0.0 (current)' }
])

const versionHistory = ref([
  {
    id: 1,
    version: 'v1.0.0',
    message: '初始版本',
    time: '2024-01-15 10:30'
  }
])

// 检测变量
const detectedVariables = computed(() => {
  const content = promptForm.value.content
  const regex = /\{\{(\w+)\}\}/g
  const variables = []
  let match
  while ((match = regex.exec(content)) !== null) {
    if (!variables.includes(match[1])) {
      variables.push(match[1])
    }
  }
  return variables
})

// 应用框架
const applyFramework = (framework) => {
  promptForm.value.content = framework.template
  ElMessage.success(`已应用 ${framework.name} 框架`)
  activeRightTab.value = 'preview'
}

// 插入示例
const insertExample = (example) => {
  const exampleText = `\n\n# 示例\n输入: ${example.input}\n输出: ${example.output}\n`
  promptForm.value.content += exampleText
  ElMessage.success('已插入示例')
}

// 触发分析
const triggerAnalyze = () => {
  if (!promptForm.value.content) {
    ElMessage.warning('请先输入提示词内容')
    return
  }
  
  activeRightTab.value = 'analyzer'
  nextTick(() => {
    if (analyzerRef.value) {
      analyzerRef.value.analyzePrompt(promptForm.value.content)
      analyzerRef.value.detectVariables(promptForm.value.content)
      analyzerRef.value.estimateTokens(promptForm.value.content)
    }
  })
}

// 应用优化建议
const applySuggestion = (suggestion) => {
  // 这里可以实现更智能的替换逻辑
  ElMessage.success('已应用优化建议')
}

// 基础操作
const handleNew = () => {
  promptForm.value = { name: '', category: '', content: '' }
  ElMessage.success('新建成功')
}

const handleSave = () => {
  ElMessage.success('保存成功')
}

const handleCommit = () => {
  showCommitDialog.value = true
}

const confirmCommit = () => {
  ElMessage.success(`版本 ${commitForm.value.version} 提交成功`)
  showCommitDialog.value = false
}

const handleRun = async () => {
  running.value = true
  multiModelResults.value = []
  
  const model = selectedModels.value[0] || 'gpt-4'
  currentModel.value = model.toUpperCase()
  
  // 模拟API调用
  await new Promise(resolve => setTimeout(resolve, 2000))
  
  runOutput.value = `这是${currentModel.value}的运行结果示例...\n\n根据您的提示词"${promptForm.value.content.substring(0, 50)}..."生成的内容。\n\n人工智能正在改变世界，从医疗到教育，从交通到娱乐，AI的应用无处不在。这项技术的发展速度超出了大多数人的想象，正在深刻地影响着我们的生活方式和工作模式。`
  
  activeResultTab.value = 'single'
  running.value = false
  ElMessage.success('运行完成')
}

const copyOutput = () => {
  navigator.clipboard.writeText(runOutput.value)
  ElMessage.success('已复制')
}

// 上下文管理
const handleApplyStrategy = (strategy) => {
  ElMessage.success(`已应用策略：${strategy.name}`)
}

const updateContent = (newContent) => {
  promptForm.value.content = newContent
  ElMessage.success('内容已更新')
}

// 多模态工具
const insertMultimodalPrompt = (prompt) => {
  promptForm.value.content += '\n\n' + prompt
  ElMessage.success('多模态提示词已插入')
  activeRightTab.value = 'preview'
}

// 保存到资产库
const saveToRegistry = () => {
  if (!promptForm.value.name || !promptForm.value.content) {
    ElMessage.warning('请填写提示词名称和内容')
    return
  }
  
  const asset = {
    id: Date.now(),
    name: promptForm.value.name,
    modality: promptForm.value.modality,
    models: selectedModels.value,
    content: promptForm.value.content,
    createdAt: new Date().toISOString()
  }
  
  console.log('保存到资产库:', asset)
  ElMessage.success('已保存到资产库')
}

// 多模型对比运行
const handleMultiModelRun = async () => {
  if (selectedModels.value.length < 2) {
    ElMessage.warning('请选择至少2个模型进行对比')
    return
  }
  
  running.value = true
  multiModelResults.value = []
  
  try {
    // 模拟并发运行多个模型
    const promises = selectedModels.value.map(async (model) => {
      await new Promise(resolve => setTimeout(resolve, Math.random() * 1000 + 1000))
      
      const time = (Math.random() * 2 + 1).toFixed(1)
      const tokens = Math.floor(Math.random() * 200) + 100
      let cost = '免费'
      
      if (model.includes('gpt-4')) {
        cost = '$0.01'
      } else if (model.includes('gpt-3.5')) {
        cost = '$0.002'
      } else if (model.includes('claude')) {
        cost = '$0.008'
      }
      
      return {
        model: model.toUpperCase(),
        output: `这是${model}的输出结果...\n\n根据您的提示词"${promptForm.value.content.substring(0, 50)}..."生成的内容。\n\n人工智能正在改变世界，从医疗到教育，从交通到娱乐，AI的应用无处不在。`,
        time: parseFloat(time),
        tokens,
        cost
      }
    })
    
    multiModelResults.value = await Promise.all(promises)
    activeResultTab.value = 'compare'
    ElMessage.success(`成功运行${selectedModels.value.length}个模型`)
  } catch (error) {
    ElMessage.error('运行失败')
  } finally {
    running.value = false
  }
}

// 复制文本
const copyText = (text) => {
  navigator.clipboard.writeText(text)
  ElMessage.success('已复制到剪贴板')
}

// 项目管理
const handleProjectCommand = (command) => {
  if (command === 'new') {
    showProjectDialog.value = true
  } else {
    const project = recentProjects.value.find(p => p.id === command)
    if (project) {
      currentProject.value = { ...project }
      promptForm.value.modality = project.modality
      ElMessage.success(`已切换到项目：${project.name}`)
    }
  }
}

const createProject = () => {
  if (!newProjectForm.value.name) {
    ElMessage.warning('请输入项目名称')
    return
  }
  
  const newProject = {
    id: Date.now().toString(),
    name: newProjectForm.value.name,
    description: newProjectForm.value.description,
    modality: newProjectForm.value.modality,
    defaultModels: newProjectForm.value.defaultModels,
    createdAt: new Date().toISOString()
  }
  
  recentProjects.value.unshift(newProject)
  currentProject.value = newProject
  promptForm.value.modality = newProject.modality
  selectedModels.value = newProject.defaultModels.length > 0 ? newProject.defaultModels : ['gpt-4']
  
  showProjectDialog.value = false
  newProjectForm.value = { name: '', description: '', modality: 'text', defaultModels: [] }
  
  ElMessage.success(`项目"${newProject.name}"创建成功！`)
}

// 显示右侧面板
const showRightPanel = (tab) => {
  activeRightTab.value = tab
  rightDrawerVisible.value = true
}
</script>

<style scoped lang="scss">
.workbench-pro {
  height: calc(100vh - 64px);
  display: flex;
  flex-direction: column;
  background: var(--bg-primary);
  
  .pro-toolbar {
    height: 56px;
    background: var(--bg-secondary);
    border-bottom: 1px solid var(--border-primary);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20px;
    gap: 16px;
    flex-shrink: 0;
    
    .toolbar-left,
    .toolbar-right {
      display: flex;
      align-items: center;
      gap: 12px;
    }
  }
  
  .ide-layout {
    flex: 1;
    display: flex;
    overflow: hidden;
    
    .left-panel {
      width: 320px;
      background: var(--bg-secondary);
      border-right: 1px solid var(--border-primary);
      overflow: hidden;
      
      :deep(.el-tabs) {
        height: 100%;
        display: flex;
        flex-direction: column;
        
        .el-tabs__header {
          margin: 0;
          padding: 0 12px;
          background: var(--bg-tertiary);
          flex-shrink: 0;
        }
        
        .el-tabs__content {
          flex: 1;
          overflow: hidden;
        }
        
        .el-tab-pane {
          height: 100%;
        }
      }
    }
    
    .center-panel {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-width: 0;
      
      .editor-header {
        height: 56px;
        background: var(--bg-secondary);
        border-bottom: 1px solid var(--border-primary);
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 0 20px;
        flex-shrink: 0;
        
        .prompt-name-input {
          flex: 1;
          
          :deep(.el-input__wrapper) {
            background: transparent;
            box-shadow: none;
            font-size: 15px;
            font-weight: 500;
          }
        }
      }
      
      .editor-main {
        flex: 1;
        display: flex;
        flex-direction: column;
        padding: 20px;
        overflow: hidden;
        
        .prompt-editor {
          min-height: calc(100vh - 320px);
          font-size: 14px;
          line-height: 1.8;
          font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
          
          :deep(.el-textarea__inner) {
            min-height: calc(100vh - 320px);
            background: rgba(0, 0, 0, 0.2);
            border: 1px solid rgba(99, 102, 241, 0.2);
            color: var(--text-primary);
            resize: vertical;
            
            &:focus {
              border-color: var(--primary-color);
              box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.1);
            }
          }
        }
        
        .prompt-editor-large {
          font-size: 15px;
          line-height: 1.8;
          font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
          
          :deep(.el-textarea__inner) {
            min-height: 500px;
            background: rgba(0, 0, 0, 0.3);
            border: 2px solid rgba(99, 102, 241, 0.3);
            border-radius: 12px;
            color: var(--text-primary);
            resize: vertical;
            padding: 20px;
            
            &:focus {
              border-color: var(--primary-color);
              box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15),
                          0 4px 12px rgba(99, 102, 241, 0.2);
            }
          }
        }
        
        .variables-indicator {
          margin-top: 16px;
          padding: 12px;
          background: var(--bg-tertiary);
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 13px;
          color: var(--text-secondary);
          
          .variable-tags {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            flex: 1;
          }
        }
      }
    }
    
    .right-panel {
      width: 420px;
      background: var(--bg-secondary);
      border-left: 1px solid var(--border-primary);
      overflow: hidden;
      
      :deep(.el-tabs) {
        height: 100%;
        display: flex;
        flex-direction: column;
        
        .el-tabs__header {
          margin: 0;
          padding: 0 16px;
          background: var(--bg-tertiary);
          flex-shrink: 0;
        }
        
        .el-tabs__content {
          flex: 1;
          overflow: hidden;
        }
        
        .el-tab-pane {
          height: 100%;
          overflow-y: auto;
        }
      }
      
      .preview-panel,
      .run-panel {
        padding: 16px;
        
        .preview-content {
          h4 {
            font-size: 18px;
            font-weight: 600;
            color: var(--text-primary);
            margin-bottom: 16px;
          }
          
          .preview-text {
            font-size: 14px;
            line-height: 1.8;
            color: var(--text-secondary);
            white-space: pre-wrap;
          }
        }
        
        .run-output {
          margin-top: 20px;
          padding: 16px;
          background: var(--bg-tertiary);
          border-radius: var(--radius-md);
          
          .output-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 12px;
            font-size: 13px;
            font-weight: 500;
            color: var(--text-secondary);
          }
          
          .output-content {
            font-size: 13px;
            line-height: 1.6;
            color: var(--text-primary);
            white-space: pre-wrap;
          }
        }
        
        .run-config-section {
          border-top: 1px solid var(--border-primary);
          background: rgba(102, 126, 234, 0.03);
          padding: 16px 20px;
          
          .config-header {
            h4 {
              font-size: 14px;
              font-weight: 600;
              color: var(--text-primary);
              margin: 0 0 12px 0;
            }
          }
          
          .config-content {
            :deep(.el-form--inline .el-form-item) {
              margin-right: 16px;
              margin-bottom: 0;
            }
          }
        }
        
        .results-section {
          border-top: 2px solid rgba(102, 126, 234, 0.2);
          background: linear-gradient(180deg, rgba(10, 11, 15, 0.95) 0%, rgba(15, 17, 26, 0.98) 100%);
          padding: 24px;
          max-height: 450px;
          overflow-y: auto;
          
          &::-webkit-scrollbar {
            width: 8px;
          }
          
          &::-webkit-scrollbar-thumb {
            background: linear-gradient(135deg, rgba(102, 126, 234, 0.4) 0%, rgba(118, 75, 162, 0.4) 100%);
            border-radius: 4px;
            
            &:hover {
              background: linear-gradient(135deg, rgba(102, 126, 234, 0.6) 0%, rgba(118, 75, 162, 0.6) 100%);
            }
          }
          
          .single-result {
            .result-header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 12px;
              
              span {
                font-weight: 600;
                color: var(--text-primary);
              }
            }
            
            .result-content {
              padding: 16px;
              background: rgba(0, 0, 0, 0.2);
              border-radius: 8px;
              color: var(--text-secondary);
              line-height: 1.8;
              white-space: pre-wrap;
              margin-bottom: 12px;
            }
            
            .result-meta {
              display: flex;
              gap: 8px;
            }
          }
          
          .multi-results {
            .results-grid {
              display: grid;
              grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
              gap: 16px;
              margin-bottom: 20px;
              
              .result-card {
                background: rgba(0, 0, 0, 0.2);
                border: 1px solid rgba(99, 102, 241, 0.2);
                border-radius: 12px;
                padding: 16px;
                
                .card-header {
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                  margin-bottom: 12px;
                  
                  strong {
                    color: var(--primary-color);
                    font-size: 14px;
                  }
                }
                
                .card-content {
                  color: var(--text-secondary);
                  font-size: 13px;
                  line-height: 1.6;
                  margin-bottom: 12px;
                  max-height: 150px;
                  overflow-y: auto;
                }
                
                .card-meta {
                  display: flex;
                  gap: 8px;
                  flex-wrap: wrap;
                }
              }
            }
            
            .comparison-summary {
              padding: 16px;
              background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
              border-radius: 8px;
              
              h4 {
                font-size: 14px;
                margin: 0 0 8px 0;
                color: var(--text-primary);
              }
              
              p {
                margin: 4px 0;
                color: var(--text-secondary);
                font-size: 13px;
              }
            }
          }
        }
      }
    }
    
    // 右侧固定面板样式
    .right-panel {
      width: 480px;
      background: var(--bg-secondary);
      border-left: 2px solid rgba(102, 126, 234, 0.3);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: -4px 0 16px rgba(0, 0, 0, 0.3);
      
      .right-panel-header {
        height: 56px;
        padding: 0 20px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.05) 100%);
        border-bottom: 2px solid rgba(102, 126, 234, 0.2);
        flex-shrink: 0;
        
        h3 {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
          color: var(--text-primary);
        }
      }
      
      .right-panel-tabs {
        flex: 1;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        
        :deep(.el-tabs__header) {
          margin: 0;
          padding: 0 20px;
          background: rgba(0, 0, 0, 0.2);
          border-bottom: 1px solid rgba(102, 126, 234, 0.2);
          flex-shrink: 0;
          
          .el-tabs__nav-wrap::after {
            display: none;
          }
        }
        
        :deep(.el-tabs__content) {
          flex: 1;
          overflow-y: auto;
          padding: 0;
          
          &::-webkit-scrollbar {
            width: 6px;
          }
          
          &::-webkit-scrollbar-thumb {
            background: linear-gradient(135deg, rgba(102, 126, 234, 0.3) 0%, rgba(118, 75, 162, 0.3) 100%);
            border-radius: 3px;
            
            &:hover {
              background: linear-gradient(135deg, rgba(102, 126, 234, 0.5) 0%, rgba(118, 75, 162, 0.5) 100%);
            }
          }
          
          .el-tab-pane {
            height: 100%;
          }
        }
      }
    }
  }
  
  .version-item {
    strong {
      color: var(--text-primary);
      display: block;
      margin-bottom: 4px;
    }
    
    p {
      font-size: 13px;
      color: var(--text-secondary);
      margin: 0;
    }
  }
}
</style>
