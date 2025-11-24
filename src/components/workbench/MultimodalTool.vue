<template>
  <div class="multimodal-tool">
    <div class="tool-header">
      <h4>多模态提示工具</h4>
      <el-tag type="info" size="small">支持图片、文档、音频</el-tag>
    </div>
    
    <!-- 模态选择 -->
    <div class="modality-selector">
      <el-radio-group v-model="activeModality" @change="handleModalityChange">
        <el-radio-button label="text">
          <el-icon><Document /></el-icon>
          文本
        </el-radio-button>
        <el-radio-button label="image">
          <el-icon><Picture /></el-icon>
          图片
        </el-radio-button>
        <el-radio-button label="document">
          <el-icon><Folder /></el-icon>
          文档
        </el-radio-button>
        <el-radio-button label="audio">
          <el-icon><Microphone /></el-icon>
          音频
        </el-radio-button>
      </el-radio-group>
    </div>
    
    <!-- 图片模态 -->
    <div v-show="activeModality === 'image'" class="modality-panel">
      <el-upload
        class="image-uploader"
        drag
        accept="image/*"
        :auto-upload="false"
        :on-change="handleImageUpload"
        :show-file-list="false"
      >
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">
          拖拽图片到此处或<em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            支持 JPG、PNG、GIF，大小不超过 10MB
          </div>
        </template>
      </el-upload>
      
      <div v-if="uploadedImages.length > 0" class="image-list">
        <div v-for="(img, index) in uploadedImages" :key="index" class="image-item">
          <img :src="img.url" :alt="img.name" />
          <div class="image-overlay">
            <el-button size="small" circle @click="removeImage(index)">
              <el-icon><Close /></el-icon>
            </el-button>
          </div>
          <div class="image-caption">
            <el-input
              v-model="img.description"
              placeholder="描述这张图片..."
              size="small"
            />
          </div>
        </div>
      </div>
      
      <div class="prompt-templates">
        <h5>图片提示词模板</h5>
        <el-tag
          v-for="template in imageTemplates"
          :key="template.id"
          class="template-tag"
          @click="applyTemplate(template)"
        >
          {{ template.name }}
        </el-tag>
      </div>
      
      <div class="prompt-builder">
        <h5>组合提示词</h5>
        <el-input
          v-model="multimodalPrompt"
          type="textarea"
          :rows="6"
          placeholder="描述你想让AI对这些图片做什么...&#10;&#10;例如：&#10;- 分析图片中的主要元素&#10;- 对比多张图片的差异&#10;- 根据图片生成描述文案"
        />
        <el-button type="primary" @click="generateMultimodalPrompt" style="margin-top: 12px">
          <el-icon><MagicStick /></el-icon>
          生成完整提示词
        </el-button>
      </div>
    </div>
    
    <!-- 文档模态 -->
    <div v-show="activeModality === 'document'" class="modality-panel">
      <el-upload
        class="document-uploader"
        drag
        accept=".pdf,.doc,.docx,.txt,.md"
        :auto-upload="false"
        :on-change="handleDocumentUpload"
      >
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">
          上传文档进行分析
        </div>
        <template #tip>
          <div class="el-upload__tip">
            支持 PDF、Word、TXT、Markdown
          </div>
        </template>
      </el-upload>
      
      <div v-if="uploadedDocument" class="document-info">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>{{ uploadedDocument.name }}</span>
              <el-button size="small" type="danger" @click="removeDocument">
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
          </template>
          
          <div class="document-stats">
            <el-statistic title="页数" :value="uploadedDocument.pages" />
            <el-statistic title="字数" :value="uploadedDocument.words" />
            <el-statistic title="预估Token" :value="uploadedDocument.tokens" />
          </div>
          
          <div class="document-actions">
            <el-button @click="extractText">
              <el-icon><DocumentCopy /></el-icon>
              提取全文
            </el-button>
            <el-button @click="summarizeDocument">
              <el-icon><Notebook /></el-icon>
              生成摘要
            </el-button>
            <el-button @click="extractKeyPoints">
              <el-icon><Star /></el-icon>
              提取要点
            </el-button>
          </div>
        </el-card>
      </div>
      
      <div class="document-templates">
        <h5>文档分析模板</h5>
        <div class="template-grid">
          <div
            v-for="template in documentTemplates"
            :key="template.id"
            class="template-card"
            @click="applyTemplate(template)"
          >
            <el-icon><component :is="template.icon" /></el-icon>
            <strong>{{ template.name }}</strong>
            <p>{{ template.description }}</p>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 音频模态 -->
    <div v-show="activeModality === 'audio'" class="modality-panel">
      <el-upload
        class="audio-uploader"
        drag
        accept="audio/*,.mp3,.wav,.m4a"
        :auto-upload="false"
        :on-change="handleAudioUpload"
      >
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">
          上传音频文件
        </div>
        <template #tip>
          <div class="el-upload__tip">
            支持 MP3、WAV、M4A，时长不超过 30 分钟
          </div>
        </template>
      </el-upload>
      
      <div v-if="uploadedAudio" class="audio-player">
        <audio :src="uploadedAudio.url" controls style="width: 100%"></audio>
        
        <div class="audio-actions">
          <el-button type="primary" @click="transcribeAudio" :loading="transcribing">
            <el-icon><Microphone /></el-icon>
            {{ transcribing ? '转录中...' : '转为文字' }}
          </el-button>
          <el-button @click="analyzeAudio">
            <el-icon><DataAnalysis /></el-icon>
            分析内容
          </el-button>
        </div>
        
        <div v-if="transcription" class="transcription-result">
          <h5>转录结果</h5>
          <div class="transcript-text">
            {{ transcription }}
          </div>
          <el-button @click="insertTranscription">
            <el-icon><DocumentAdd /></el-icon>
            插入编辑器
          </el-button>
        </div>
      </div>
    </div>
    
    <!-- 生成的多模态提示词预览 -->
    <el-dialog v-model="showPromptPreview" title="多模态提示词预览" width="700px">
      <div class="prompt-preview">
        <el-alert
          title="提示"
          type="info"
          :closable="false"
          style="margin-bottom: 16px"
        >
          <p>此提示词已针对多模态输入优化</p>
        </el-alert>
        
        <div class="preview-content">
          <pre>{{ generatedPrompt }}</pre>
        </div>
        
        <div class="preview-meta">
          <el-tag>{{ modalityCount }} 种模态</el-tag>
          <el-tag type="info">预估 {{ estimatedTokens }} Tokens</el-tag>
        </div>
      </div>
      <template #footer>
        <el-button @click="showPromptPreview = false">取消</el-button>
        <el-button type="primary" @click="insertToEditor">
          <el-icon><DocumentAdd /></el-icon>
          插入编辑器
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'

const emit = defineEmits(['insert-prompt'])

const activeModality = ref('image')
const multimodalPrompt = ref('')
const uploadedImages = ref([])
const uploadedDocument = ref(null)
const uploadedAudio = ref(null)
const transcribing = ref(false)
const transcription = ref('')
const showPromptPreview = ref(false)
const generatedPrompt = ref('')

// 图片模板
const imageTemplates = ref([
  { id: 1, name: '图片描述', prompt: '请详细描述这张图片中的内容，包括主要元素、颜色、构图等。' },
  { id: 2, name: '对象识别', prompt: '识别图片中的所有对象，并列出它们的位置和特征。' },
  { id: 3, name: '场景分析', prompt: '分析图片展示的场景，包括时间、地点、氛围等。' },
  { id: 4, name: 'OCR文字提取', prompt: '提取图片中的所有文字内容。' },
  { id: 5, name: '图片对比', prompt: '对比这些图片的异同点，找出关键差异。' }
])

// 文档模板
const documentTemplates = ref([
  {
    id: 1,
    name: '文档摘要',
    icon: 'Notebook',
    description: '生成文档核心要点摘要',
    prompt: '请阅读以下文档并生成一份简洁的摘要，包含核心观点和关键信息。'
  },
  {
    id: 2,
    name: '关键词提取',
    icon: 'PriceTag',
    description: '提取文档关键词',
    prompt: '从文档中提取10个最重要的关键词，并说明其重要性。'
  },
  {
    id: 3,
    name: 'Q&A生成',
    icon: 'ChatDotRound',
    description: '生成问答对',
    prompt: '基于文档内容生成5组问答对，用于理解核心知识点。'
  },
  {
    id: 4,
    name: '结构分析',
    icon: 'Grid',
    description: '分析文档结构',
    prompt: '分析文档的组织结构，列出各部分的主题和逻辑关系。'
  }
])

const modalityCount = computed(() => {
  let count = 1 // 文本
  if (uploadedImages.value.length > 0) count++
  if (uploadedDocument.value) count++
  if (uploadedAudio.value) count++
  return count
})

const estimatedTokens = computed(() => {
  let tokens = Math.floor((generatedPrompt.value?.length || 0) * 0.5)
  tokens += uploadedImages.value.length * 150 // 每张图片约150 tokens
  if (uploadedDocument.value) tokens += uploadedDocument.value.tokens
  return tokens
})

const handleModalityChange = (modality) => {
  ElMessage.info(`切换到${getModalityName(modality)}模式`)
}

const getModalityName = (modality) => {
  const names = {
    text: '文本',
    image: '图片',
    document: '文档',
    audio: '音频'
  }
  return names[modality] || modality
}

const handleImageUpload = (file) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    uploadedImages.value.push({
      url: e.target.result,
      name: file.name,
      description: ''
    })
    ElMessage.success('图片上传成功')
  }
  reader.readAsDataURL(file.raw)
}

const removeImage = (index) => {
  uploadedImages.value.splice(index, 1)
  ElMessage.info('已移除图片')
}

const handleDocumentUpload = (file) => {
  uploadedDocument.value = {
    name: file.name,
    size: file.size,
    pages: Math.floor(Math.random() * 50) + 10,
    words: Math.floor(Math.random() * 10000) + 5000,
    tokens: Math.floor(Math.random() * 5000) + 2500
  }
  ElMessage.success('文档上传成功')
}

const removeDocument = () => {
  uploadedDocument.value = null
  ElMessage.info('已移除文档')
}

const handleAudioUpload = (file) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    uploadedAudio.value = {
      url: e.target.result,
      name: file.name,
      duration: Math.floor(Math.random() * 600) + 60 // 1-10分钟
    }
    ElMessage.success('音频上传成功')
  }
  reader.readAsDataURL(file.raw)
}

const transcribeAudio = async () => {
  transcribing.value = true
  
  // 模拟转录
  await new Promise(resolve => setTimeout(resolve, 2000))
  
  transcription.value = '这是一段音频转录的示例文本。在实际应用中，这里会显示语音识别的结果。音频内容包含了关于产品介绍的讨论，提到了核心功能和用户反馈等关键信息。'
  
  transcribing.value = false
  ElMessage.success('转录完成')
}

const extractText = () => {
  ElMessage.success('正在提取文档全文...')
}

const summarizeDocument = () => {
  ElMessage.success('正在生成文档摘要...')
}

const extractKeyPoints = () => {
  ElMessage.success('正在提取关键要点...')
}

const analyzeAudio = () => {
  ElMessage.success('正在分析音频内容...')
}

const applyTemplate = (template) => {
  multimodalPrompt.value = template.prompt
  ElMessage.success(`已应用模板：${template.name}`)
}

const generateMultimodalPrompt = () => {
  let prompt = ''
  
  // 添加图片描述
  if (uploadedImages.value.length > 0) {
    prompt += `# 图片分析\n\n`
    uploadedImages.value.forEach((img, index) => {
      prompt += `图片${index + 1}: ${img.description || '待分析的图片'}\n`
    })
    prompt += `\n`
  }
  
  // 添加文档信息
  if (uploadedDocument.value) {
    prompt += `# 文档分析\n\n文档名称: ${uploadedDocument.value.name}\n文档页数: ${uploadedDocument.value.pages}\n\n`
  }
  
  // 添加音频转录
  if (transcription.value) {
    prompt += `# 音频转录\n\n${transcription.value}\n\n`
  }
  
  // 添加用户自定义提示
  if (multimodalPrompt.value) {
    prompt += `# 任务要求\n\n${multimodalPrompt.value}\n`
  }
  
  generatedPrompt.value = prompt
  showPromptPreview.value = true
}

const insertToEditor = () => {
  emit('insert-prompt', generatedPrompt.value)
  showPromptPreview.value = false
  ElMessage.success('已插入编辑器')
}

const insertTranscription = () => {
  emit('insert-prompt', transcription.value)
  ElMessage.success('转录文本已插入编辑器')
}
</script>

<style scoped lang="scss">
.multimodal-tool {
  padding: 16px;
  height: 100%;
  overflow-y: auto;
  
  .tool-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    
    h4 {
      font-size: 16px;
      font-weight: 600;
      color: var(--text-primary);
    }
  }
  
  .modality-selector {
    margin-bottom: 20px;
    
    :deep(.el-radio-button) {
      .el-radio-button__inner {
        display: flex;
        align-items: center;
        gap: 6px;
      }
    }
  }
  
  .modality-panel {
    .image-uploader,
    .document-uploader,
    .audio-uploader {
      margin-bottom: 20px;
    }
    
    .image-list {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
      margin-bottom: 20px;
      
      .image-item {
        position: relative;
        border-radius: var(--radius-md);
        overflow: hidden;
        border: 1px solid var(--border-primary);
        
        img {
          width: 100%;
          height: 150px;
          object-fit: cover;
        }
        
        .image-overlay {
          position: absolute;
          top: 8px;
          right: 8px;
          opacity: 0;
          transition: opacity var(--transition-fast);
        }
        
        &:hover .image-overlay {
          opacity: 1;
        }
        
        .image-caption {
          padding: 8px;
          background: var(--bg-tertiary);
        }
      }
    }
    
    .prompt-templates,
    .document-templates {
      margin-bottom: 20px;
      
      h5 {
        font-size: 14px;
        font-weight: 600;
        color: var(--text-primary);
        margin-bottom: 12px;
      }
      
      .template-tag {
        margin-right: 8px;
        margin-bottom: 8px;
        cursor: pointer;
        
        &:hover {
          opacity: 0.8;
        }
      }
      
      .template-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
        
        .template-card {
          padding: 12px;
          background: var(--bg-tertiary);
          border: 1px solid var(--border-primary);
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: all var(--transition-fast);
          
          &:hover {
            border-color: var(--primary-color);
          }
          
          strong {
            display: block;
            font-size: 13px;
            color: var(--text-primary);
            margin: 8px 0 4px 0;
          }
          
          p {
            font-size: 12px;
            color: var(--text-tertiary);
            margin: 0;
          }
        }
      }
    }
    
    .prompt-builder {
      h5 {
        font-size: 14px;
        font-weight: 600;
        color: var(--text-primary);
        margin-bottom: 12px;
      }
    }
    
    .document-info,
    .audio-player {
      margin-bottom: 20px;
      
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      
      .document-stats {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 16px;
        margin-bottom: 16px;
      }
      
      .document-actions,
      .audio-actions {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        margin-top: 12px;
      }
    }
    
    .transcription-result {
      margin-top: 16px;
      padding: 16px;
      background: var(--bg-tertiary);
      border-radius: var(--radius-md);
      
      h5 {
        font-size: 14px;
        font-weight: 600;
        color: var(--text-primary);
        margin-bottom: 12px;
      }
      
      .transcript-text {
        font-size: 13px;
        line-height: 1.8;
        color: var(--text-primary);
        margin-bottom: 12px;
        padding: 12px;
        background: var(--bg-primary);
        border-radius: var(--radius-sm);
      }
    }
  }
  
  .prompt-preview {
    .preview-content {
      padding: 16px;
      background: var(--bg-tertiary);
      border-radius: var(--radius-md);
      margin-bottom: 16px;
      max-height: 400px;
      overflow-y: auto;
      
      pre {
        margin: 0;
        font-size: 13px;
        line-height: 1.6;
        color: var(--text-primary);
        white-space: pre-wrap;
        font-family: 'Monaco', 'Menlo', monospace;
      }
    }
    
    .preview-meta {
      display: flex;
      gap: 8px;
    }
  }
}
</style>
