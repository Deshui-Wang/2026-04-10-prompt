<template>
  <div class="markdown-editor" ref="markdownEditorRef">
    <div class="preview-container">
      <!-- 显示插槽内容 -->
      <slot></slot>
      <div class="markdown-body" ref="markdownBodyRef">
        <VNodeRenderer :nodes="renderedVNodes" />
      </div>
    </div>

    <!-- SVG 预览模态框 -->
    <el-dialog v-model="svgPreviewVisible" title="预览" width="90%" :before-close="closeSvgPreview"
      class="svg-preview-dialog">
      <div class="svg-preview-container">
        <div class="svg-preview-content" @wheel="handleSvgWheel" @mousedown="handleMouseDown"
          @mousemove="handleMouseMove" @mouseup="handleMouseUp" @mouseleave="handleMouseUp">
          <div v-if="previewSvgHtml" v-html="previewSvgHtml" :style="{
            transform: `scale(${svgScale}) translate(${svgPosition.x}px, ${svgPosition.y}px)`,
            cursor: isDragging ? 'grabbing' : 'grab'
          }" class="svg-draggable"></div>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="resetSvgView">重置</el-button>
          <el-button @click="closeSvgPreview">关闭</el-button>
          <el-button type="primary" @click="downloadSvg">下载</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- HTML 代码块预览抽屉 - 使用 teleport 传送到全局 -->
    <teleport to="body">
      <el-drawer v-model="htmlPreviewVisible" :show-close="false" :size="'80%'" direction="rtl" append-to-body
        :with-header="false">
        <div class="html-preview-content">
          <div class="html-preview-header">
            <el-tabs v-model="htmlPreviewActiveTab" class="html-preview-tabs">
              <el-tab-pane label="代码" name="code"></el-tab-pane>
              <el-tab-pane label="预览" name="preview"></el-tab-pane>
            </el-tabs>
            <div class="header-actions">
              <el-button text @click="copyHtmlCode" size="small" class="header-action-btn">
                <el-icon>
                  <DocumentCopy />
                </el-icon>
                <!-- 复制 -->
              </el-button>
              <el-button text @click="htmlPreviewVisible = false" size="small" class="header-action-btn close-btn">
                <el-icon>
                  <Close />
                </el-icon>
              </el-button>
            </div>
          </div>
          <div class="html-preview-body">
            <div v-if="htmlPreviewActiveTab === 'code'" class="code-editor-container">
              <div class="code-editor-header">
                <span class="file-name">html</span>
              </div>
              <div class="hl-editor">
                <pre class="hljs hl-preview"><code ref="htmlCodeHighlight" v-html="htmlHighlighted"></code></pre>
                <textarea ref="htmlCodeEditor" class="html-code-editor overlay" v-model="previewHtmlContent"
                  spellcheck="false" @scroll="syncHtmlEditorScroll"></textarea>
              </div>
            </div>
            <div v-if="htmlPreviewActiveTab === 'preview'" class="preview-container-wrapper">
              <iframe ref="htmlPreviewIframe" class="html-preview-iframe" frameborder="0"></iframe>
            </div>
          </div>
        </div>
      </el-drawer>
    </teleport>
  </div>
</template>

<script setup>
import { ref, watch, computed, onMounted, onBeforeUnmount, defineExpose, nextTick, h, Fragment, defineComponent } from 'vue'
import { ElMessage } from 'element-plus'
import { DocumentCopy, Close } from '@element-plus/icons-vue'
import MarkdownIt from 'markdown-it'
import markdownItEmoji from 'markdown-it-emoji/dist/markdown-it-emoji.js'
import markdownItFootnote from 'markdown-it-footnote'
import markdownItContainer from 'markdown-it-container'
import markdownItKatex from 'markdown-it-katex'
import 'katex/dist/katex.min.css'
import markdownItEcharts from './markdown-it-echarts'
import 'github-markdown-css'
import hljs from 'highlight.js'
import 'highlight.js/styles/monokai.min.css'

import * as echarts from 'echarts'
import markdownItTaskLists from 'markdown-it-task-lists'
import { asBlob } from 'html-docx-js-typescript'
import mermaid from 'mermaid'

const props = defineProps({
  content: {
    type: String,
    default: ''
  },
  downLoad: {
    type: Boolean,
    default: false
  },
  downLoadName: {
    type: String,
    default: ''
  },
  autoScrollPre: {
    type: Boolean,
    default: true
  },
})

const localContent = ref()
const md = ref(null)
const observer = ref(null)
const mermaidCleanupInterval = ref(null)
const renderQueue = ref([])
const isRendering = ref(false)
const finalCheckCount = ref(0)
const renderTimeout = ref(null)
const lastContentChange = ref(0)
const markdownEditorRef = ref(null)
const markdownBodyRef = ref(null)

// SVG 预览相关
const svgPreviewVisible = ref(false)
const previewSvgHtml = ref('')

// HTML 预览相关
const htmlPreviewVisible = ref(false)
const previewHtmlContent = ref('')
const htmlPreviewIframe = ref(null)
const htmlPreviewActiveTab = ref('preview')
const htmlCodeEditor = ref(null)
const htmlCodeHighlight = ref(null)

// 高亮的预览（代码 Tab 下）
const htmlHighlighted = computed(() => {
  const src = previewHtmlContent.value || ''
  try {
    // 优先按 html/xml 语言高亮
    return hljs.highlight(src, { language: 'xml', ignoreIllegals: true }).value
  } catch (e) {
    try { return hljs.highlightAuto(src).value } catch { return src.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])) }
  }
})

const setHtmlPreviewScrollFromEditor = () => {
  const ed = htmlCodeEditor.value
  const codeEl = htmlCodeHighlight.value
  const pre = codeEl ? codeEl.parentElement : null
  if (ed && pre) {
    pre.scrollTop = ed.scrollTop
    pre.scrollLeft = ed.scrollLeft
  }
}

const syncHtmlEditorScroll = (e) => {
  try {
    const codeEl = htmlCodeHighlight.value
    const pre = codeEl ? codeEl.parentElement : null
    if (!pre) return
    pre.scrollTop = e.target.scrollTop
    pre.scrollLeft = e.target.scrollLeft
  } catch { }
}

// 滚动自动跟随控制
const shouldAutoScroll = ref(true)
const isNearBottom = (el, threshold = 40) => {
  try {
    return el.scrollTop + el.clientHeight >= el.scrollHeight - threshold
  } catch {
    return true
  }
}
const updateShouldAutoScroll = () => {
  const pc = markdownEditorRef.value?.querySelector('.preview-container')
  if (!pc) return
  shouldAutoScroll.value = isNearBottom(pc)
}

let codeEnhanceTimer = null
let previewScrollElement = null
const scheduleCodeBlockEnhancements = (delay = 160) => {
  if (codeEnhanceTimer) {
    clearTimeout(codeEnhanceTimer)
  }
  codeEnhanceTimer = setTimeout(() => {
    addHtmlPreviewIcons()
    addCopyIcons()
    codeEnhanceTimer = null
  }, delay)
}

watch(() => props.content, async (val) => {
  if (localContent.value !== val) {
    localContent.value = val
    lastContentChange.value = Date.now()

    // 将渲染任务添加到队列
    renderQueue.value.push({
      content: val,
      timestamp: Date.now()
    })

    // 清除之前的定时器
    if (renderTimeout.value) {
      clearTimeout(renderTimeout.value)
    }

    // 缩短延迟时间，在数据相对稳定时就尝试渲染
    if (!isRendering.value) {
      renderTimeout.value = setTimeout(() => {
        processRenderQueue()
      }, 300) // 延迟300ms，在数据相对稳定时就开始渲染
    }
  }
}, { immediate: true })

// 兼容旧逻辑：渲染交由 VNode Diff 完成，这里仅清空队列避免未定义错误
const processRenderQueue = async () => {
  isRendering.value = true
  try {
    renderQueue.value = []
    // 渲染由 renderedVNodes -> VNodeRenderer 驱动
  } finally {
    isRendering.value = false
  }
}

// 滚动到底部方法
const scrollToBottom = () => {
  try {
    const previewContainer = markdownEditorRef.value?.querySelector('.preview-container')
    if (previewContainer) {
      previewContainer.scrollTop = previewContainer.scrollHeight
    }
  } catch (error) {
    // 滚动到底部失败
  }
}

const scrollPreBlocksToBottom = () => {
  try {
    const preElements = markdownEditorRef.value?.querySelectorAll('.markdown-body pre')
    const lastPre = preElements && preElements.length ? preElements[preElements.length - 1] : null
    if (lastPre) {
      lastPre.scrollTop = lastPre.scrollHeight
    }
  } catch (error) {
    // 代码块滚动失败
  }
}

// VNode 渲染：把 HTML 转为 VNodes，交给 Vue Diff 渲染
const VNodeRenderer = defineComponent({
  name: 'VNodeRenderer',
  props: { nodes: { type: Array, default: () => [] } },
  setup (props) {
    return () => h(Fragment, {}, props.nodes)
  }
})

function nodeToVNode (node) {
  if (node.nodeType === 3) {
    return node.nodeValue
  }
  if (node.nodeType !== 1) return null
  const tag = node.tagName.toLowerCase()
  const props = {}
  for (const attr of Array.from(node.attributes)) {
    props[attr.name] = attr.value
  }
  const children = []
  for (const child of Array.from(node.childNodes)) {
    const vnode = nodeToVNode(child)
    if (vnode != null) children.push(vnode)
  }
  return h(tag, props, children)
}

function htmlToVNodes (html) {
  const tpl = document.createElement('template')
  tpl.innerHTML = html || ''
  const nodes = []
  for (const child of Array.from(tpl.content.childNodes)) {
    const vnode = nodeToVNode(child)
    if (vnode != null) nodes.push(vnode)
  }
  return nodes
}

// markdown → HTML（用于导出/二次处理）
function renderSvgMarkdown (markdown) {
  const echartsBlocks = []
  let echartsIndex = 0
  const markdownWithProtectedEcharts = markdown.replace(/```echarts\s*\n([\s\S]*?)\n```/g, (match, content) => {
    echartsBlocks.push(match)
    return `__ECHARTS_BLOCK_${echartsIndex++}__`
  })

  const cleanMarkdown = markdownWithProtectedEcharts
    .replace(/\\\[([\s\S]*?)\\\]/g, (_, equation) => `$$${equation.trim()}$$`)
    .replace(/\\\(([\s\S]*?)\\\)/g, (_, equation) => `$${equation.trim()}$`)

  let finalMarkdown = cleanMarkdown
  echartsBlocks.forEach((block, index) => {
    finalMarkdown = finalMarkdown.replace(`__ECHARTS_BLOCK_${index}__`, block)
  })

  finalMarkdown = finalMarkdown.replace(/<svg([^>]*)>([\s\S]*?)<\/svg>/g, (match, attrs, content) => {
    return `<svg${attrs} class=\"svg-preview\" style=\"cursor: pointer; max-width: 100%;\">${content}</svg>`
  })

  return md.value.render(finalMarkdown)
}

const renderedContent = computed(() => {
  const a = localContent.value || ''
  return md.value ? renderSvgMarkdown(a) : ''
})

// VNode 列表（用于页面渲染，触发 Vue Diff）
const renderedVNodes = computed(() => htmlToVNodes(renderedContent.value))

watch(renderedVNodes, async () => {
  await nextTick()
  if (props.autoScrollPre && shouldAutoScroll.value) {
    scrollPreBlocksToBottom()
  }
  scheduleCodeBlockEnhancements()
  await initEchartsWithRetry()
  await renderMermaidChartsFinal()
}, { immediate: true })

// 渲染 Mermaid 图表
const renderMermaidCharts = async () => {
  try {
    const mermaidElements = document.querySelectorAll('.mermaid')
    if (mermaidElements.length === 0) {
      return
    }
    const elementsToRender = []
    for (let i = 0; i < mermaidElements.length; i++) {
      const element = mermaidElements[i]
      if (element.querySelector('svg')) continue
      if (element.hasAttribute('data-rendering')) continue
      if (!element.hasAttribute('data-mermaid')) continue
      const code = decodeURIComponent(element.getAttribute('data-mermaid'))
      if (!code || code.trim() === '') continue
      element.setAttribute('data-rendering', 'true')
      elementsToRender.push({ element, code, index: i })
    }
    if (elementsToRender.length === 0) return
    for (const item of elementsToRender) {
      const { element, code, index } = item
      try {
        const result = await mermaid.render(`mermaid-${Date.now()}-${index}`, code)
        element.innerHTML = result.svg
      } catch (error) { element.innerHTML = '' }
    }
    setTimeout(() => {
      elementsToRender.forEach(item => {
        item.element.removeAttribute('data-rendering')
        if (!item.element.innerHTML || item.element.innerHTML.trim() === '') {
          item.element.innerHTML = `<div class=\"mermaid-loading\" style=\"opacity: 0.5;\"><div class=\"loading-text\">图表渲染失败</div></div>`
        }
      })
      const dmermaidElements = document.querySelectorAll('[id^="dmermaid-"]')
      const tempContainer = document.getElementById('mermaid-temp-container')
      dmermaidElements.forEach(el => { if (el && tempContainer && el.parentNode !== tempContainer) tempContainer.appendChild(el) })
      if (finalCheckCount.value < 3) {
        const remainingElements = document.querySelectorAll('.mermaid:not([data-rendering])')
        if (remainingElements.length > 0) { finalCheckCount.value++; setTimeout(() => { renderMermaidCharts() }, 200) }
        else finalCheckCount.value = 0
      } else finalCheckCount.value = 0
    }, 100)
  } catch (error) { }
}

const renderMermaidChartsFinal = async () => {
  try {
    const mermaidElements = document.querySelectorAll('.mermaid')
    if (mermaidElements.length === 0) return
    const elementsToRender = []
    for (let i = 0; i < mermaidElements.length; i++) {
      const element = mermaidElements[i]
      if (element.querySelector('svg')) continue
      if (!element.hasAttribute('data-mermaid')) continue
      const code = decodeURIComponent(element.getAttribute('data-mermaid'))
      if (!code || code.trim() === '') continue
      if (element.hasAttribute('data-rendering')) continue
      element.setAttribute('data-rendering', 'true')
      elementsToRender.push({ element, code, index: i })
    }
    if (elementsToRender.length === 0) return
    for (const item of elementsToRender) {
      const { element, code, index } = item
      try {
        const result = await mermaid.render(`mermaid-final-${Date.now()}-${index}`, code)
        element.innerHTML = result.svg
      } catch (error) { element.innerHTML = '' }
    }
    setTimeout(() => {
      elementsToRender.forEach(item => {
        item.element.removeAttribute('data-rendering')
        if (!item.element.innerHTML || item.element.innerHTML.trim() === '') {
          item.element.innerHTML = `<div class=\"mermaid-loading\" style=\"opacity: 0.5;\"><div class=\"loading-text\">图表渲染失败</div></div>`
        }
      })
      const dmermaidElements = document.querySelectorAll('[id^="dmermaid-"]')
      const tempContainer = document.getElementById('mermaid-temp-container')
      dmermaidElements.forEach(el => { if (el && tempContainer && el.parentNode !== tempContainer) tempContainer.appendChild(el) })
    }, 100)
  } catch (error) { }
}

// MarkdownIt 初始化
watch(() => props.downLoad, (val) => { downLoadWord() })
function initMarkdownIt () {
  try {
    let tempContainer = document.getElementById('mermaid-temp-container')
    if (!tempContainer) {
      tempContainer = document.createElement('div')
      tempContainer.id = 'mermaid-temp-container'
      tempContainer.style.cssText = `position: fixed !important; left: -9999px !important; top: -9999px !important; width: 1px !important; height: 1px !important; overflow: hidden !important; opacity: 0 !important; pointer-events: none !important; z-index: -9999 !important; visibility: hidden !important;`
      document.body.appendChild(tempContainer)
    }
    const originalRender = mermaid.render
    mermaid.render = async function (id, code) {
      try { const result = await originalRender.call(this, id, code); const tempElement = document.getElementById(`dmermaid-${id}`); if (tempElement && tempContainer) tempContainer.appendChild(tempElement); return result } catch (error) { throw error }
    }
    mermaid.initialize({ startOnLoad: false, theme: 'default', securityLevel: 'loose' })
    mermaidCleanupInterval.value = setInterval(() => {
      const dmermaidElements = document.querySelectorAll('[id^="dmermaid-"]')
      const tempContainer = document.getElementById('mermaid-temp-container')
      if (tempContainer) dmermaidElements.forEach(el => { if (el && el.parentNode !== tempContainer) tempContainer.appendChild(el) })
    }, 500)
    const style = document.createElement('style')
    style.textContent = `#mermaid-temp-container{position:fixed!important;left:-9999px!important;top:-9999px!important;width:1px!important;height:1px!important;overflow:hidden!important;opacity:0!important;pointer-events:none!important;z-index:-9999!important;visibility:hidden!important;}
    [id^="dmermaid-"]{position:absolute!important;left:-9999px!important;top:-9999px!important;width:1px!important;height:1px!important;overflow:hidden!important;opacity:0!important;pointer-events:none!important;z-index:-9999!important;}
    .mermaid{margin:1em 0;transition:opacity .3s ease,visibility .3s ease}
    .mermaid svg{max-width:100%;height:auto}
    .mermaid-loading{display:flex;align-items:center;justify-content:center;padding:40px 20px;background:#f8f9fa;border:2px dashed #007bff;border-radius:8px;margin:1em 0;min-height:200px;text-align:center}`
    document.head.appendChild(style)
  } catch (error) { }

  const instance = new MarkdownIt({
    html: true,
    linkify: true,
    breaks: true,
    escape: false,
    typographer: true,
    highlight: function (str, lang) {
      if (lang && hljs.getLanguage(lang)) { try { return hljs.highlight(str, { language: lang }).value } catch (__) { } }
      return ''
    }
  })
  instance
    .use(markdownItFootnote)
    .use(markdownItEmoji)
    .use(markdownItKatex)
    .use(markdownItEcharts)
    .use(markdownItTaskLists)

  const originalRender = instance.render.bind(instance)
  instance.render = (src) => {
    let rendered = originalRender(src)
    rendered = rendered
      .replace(/:::\s*grid\s+(\d+)/g, '<div class="md-grid" style="grid-template-columns: repeat($1, 1fr);">')
      .replace(/:::\s*grid-end/g, '</div>')
      .replace(/:::\s*col\s+(\d+)/g, '<div class="md-col" style="grid-column: span $1;">')
      .replace(/:::\s*col-end/g, '</div>')
      .replace(/<think>/g, '<details style="width: 100%;color:gray;background-color: #f8f8f8;padding: 8px;border-radius: 4px;" open><summary> Thinking... </summary>')
      .replace(/<\/think>/g, '</details>')
    if (rendered.includes('<details style="width: 100%;color:gray;background-color: #f8f8f8;padding: 8px;border-radius: 4px;" open>') && rendered.includes('</details>')) {
      rendered = rendered.replace('width: 100%;color:gray;background-color: #f8f8f8;padding: 8px;border-radius: 4px;" open', 'width: 100%;color:gray;background-color: #f8f8f8;padding: 8px;border-radius: 4px;"')
    }
    return rendered
  }

  // 自定义 fence：mermaid 与 html 预览标记
  const defaultFenceRender = instance.renderer.rules.fence || function (tokens, idx, options, env, self) { return self.renderToken(tokens, idx, options) }
  instance.renderer.rules.fence = (tokens, idx, options, env, self) => {
    const token = tokens[idx]
    const code = token.content
    const info = token.info ? token.info.trim().toLowerCase() : ''
    if (info === 'mermaid') {
      return `<div class="mermaid" data-mermaid="${encodeURIComponent(code)}"><div class="mermaid-loading"><div class="loading-text">图表加载中...</div></div></div>`
    }
    if (info === 'html') {
      const rendered = defaultFenceRender(tokens, idx, options, env, self)
      return rendered.replace(/<pre([^>]*)>/, `<pre$1 data-html-code="${encodeURIComponent(code)}">`)
    }
    return defaultFenceRender(tokens, idx, options, env, self)
  }

  md.value = instance
}

// 导出 Word 用到 renderedContent
const downLoadWord = async () => {
  const content = renderedContent.value.replace(/<svg[^>]*>[\s\S]*?<\/svg>/g, svg => {
    return `<img src="data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}" alt="SVG Image" />`
  })
  const content1 = content.replace(/<pre([^>]*)>([\s\S]*?)<\/pre>/g, (pre, attrs, code) => {
    const codeContent = code.replace(/<code[^>]*>|<\/code>/g, '').replace(/\r?\n/g, '<br/>')
    return `<pre${attrs} style="background:#f6f8fa;border-radius:6px;padding:16px;overflow-x:auto;font-size:13px;white-space: pre-wrap"><code style="font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', 'Consolas', 'source-code-pro', monospace; background:transparent; color:#24292f; display:block;">${codeContent.replace(/<code[^>]*>|<\/code>/g, '')}</code></pre>`
  })
  const data = await asBlob(content1, { orientation: 'portrait' })
  const a = document.createElement('a')
  a.href = window.URL.createObjectURL(data)
  a.setAttribute('download', props.downLoadName ? props.downLoadName : '对话记录.docx')
  a.click()
  a.remove()
}

// HTML 预览相关方法（保持不变）
const addHtmlPreviewIcons = () => {
  if (!markdownEditorRef.value) return
  const previewContainer = markdownEditorRef.value.querySelector('.preview-container')
  if (!previewContainer) return
  const htmlPreElements = previewContainer.querySelectorAll('.markdown-body pre[data-html-code]')
  htmlPreElements.forEach((preElement) => {
    if (preElement.parentElement && preElement.parentElement.classList.contains('html-code-wrapper')) return
    const wrapper = document.createElement('div')
    wrapper.className = 'html-code-wrapper'
    wrapper.style.cssText = 'position: relative; display: inline-block; width: 100%;'
    const iconContainer = document.createElement('div')
    iconContainer.className = 'html-preview-icon-container'
    const icon = document.createElement('div')
    icon.className = 'html-preview-icon'
    icon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`
    icon.title = '预览 HTML'
    icon.addEventListener('click', (e) => { e.stopPropagation(); const htmlCode = decodeURIComponent(preElement.getAttribute('data-html-code') || ''); showHtmlPreview(htmlCode) })
    iconContainer.appendChild(icon)
    preElement.parentNode.insertBefore(wrapper, preElement)
    wrapper.appendChild(preElement)
    wrapper.appendChild(iconContainer)
  })
}

const copyCodeToClipboard = async (codeText) => {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(codeText); ElMessage.success('代码已复制到剪贴板') }
    else {
      const textArea = document.createElement('textarea')
      textArea.value = codeText
      textArea.style.position = 'fixed'
      textArea.style.left = '-999999px'
      textArea.style.top = '-999999px'
      document.body.appendChild(textArea)
      textArea.focus(); textArea.select()
      try { document.execCommand('copy'); ElMessage.success('代码已复制到剪贴板') } catch (err) { ElMessage.error('复制失败，请手动复制') } finally { document.body.removeChild(textArea) }
    }
  } catch (error) { ElMessage.error('复制失败，请手动复制') }
}

const addCopyIcons = () => {
  if (!markdownEditorRef.value) return
  const previewContainer = markdownEditorRef.value.querySelector('.preview-container')
  if (!previewContainer) return
  const allPreElements = previewContainer.querySelectorAll('.markdown-body pre')
  allPreElements.forEach((preElement) => {
    const existingCopyIcon = preElement.querySelector('.copy-code-icon-container') || (preElement.parentElement && preElement.parentElement.querySelector('.copy-code-icon-container'))
    if (existingCopyIcon) return
    const codeElement = preElement.querySelector('code')
    const codeText = codeElement ? codeElement.textContent || codeElement.innerText : preElement.textContent || preElement.innerText
    const copyIconContainer = document.createElement('div')
    copyIconContainer.className = 'copy-code-icon-container'
    const copyIcon = document.createElement('div')
    copyIcon.className = 'copy-code-icon'
    copyIcon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`
    copyIcon.title = '复制代码'
    copyIcon.addEventListener('click', async (e) => { e.stopPropagation(); await copyCodeToClipboard(codeText) })
    copyIconContainer.appendChild(copyIcon)
    if (preElement.parentElement && preElement.parentElement.classList.contains('html-code-wrapper')) {
      preElement.parentElement.appendChild(copyIconContainer)
    } else {
      const wrapper = document.createElement('div')
      wrapper.className = 'code-block-wrapper'
      wrapper.style.cssText = 'position: relative; display: inline-block; width: 100%;'
      preElement.parentNode.insertBefore(wrapper, preElement)
      wrapper.appendChild(preElement)
      wrapper.appendChild(copyIconContainer)
    }
  })
}

const copyHtmlCode = async () => { await copyCodeToClipboard(previewHtmlContent.value) }

const updateHtmlPreview = () => {
  if (!htmlPreviewIframe.value) return
  try {
    const iframeDoc = htmlPreviewIframe.value.contentDocument || htmlPreviewIframe.value.contentWindow.document
    if (iframeDoc) {
      iframeDoc.open();
      iframeDoc.write(`<!DOCTYPE html><html><head><meta charset='UTF-8'><meta name='viewport' content='width=device-width, initial-scale=1.0'>
        <link rel='stylesheet' href='https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/monokai.min.css'>
        <style>*{margin:0;padding:0;box-sizing:border-box;}body{padding:20px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;}</style>
      </head><body>${previewHtmlContent.value}
        <script src='https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js'><\/script>
        <script>try{window.hljs&&window.hljs.highlightAll()}catch(e){}<\/script>
      </body></html>`);
      iframeDoc.close()
    }
  } catch (error) {
    if (htmlPreviewIframe.value) {
      htmlPreviewIframe.value.srcdoc = `<!DOCTYPE html><html><head><meta charset='UTF-8'><meta name='viewport' content='width=device-width, initial-scale=1.0'><style>*{margin:0;padding:0;box-sizing:border-box;}body{padding:20px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;}</style></head><body>${previewHtmlContent.value}</body></html>`
    }
  }
}

watch(previewHtmlContent, () => {
  if (htmlPreviewActiveTab.value === 'preview') {
    nextTick(() => updateHtmlPreview())
  }
  if (htmlPreviewActiveTab.value === 'code') {
    nextTick(() => setHtmlPreviewScrollFromEditor())
  }
})
watch(htmlPreviewActiveTab, (newTab) => {
  if (newTab === 'preview') {
    nextTick(() => updateHtmlPreview())
  }
  if (newTab === 'code') {
    nextTick(() => {
      setHtmlPreviewScrollFromEditor()
      if (htmlCodeEditor.value) htmlCodeEditor.value.focus()
    })
  }
})

const showHtmlPreview = (htmlCode) => {
  if (!htmlCode) return
  previewHtmlContent.value = htmlCode
  htmlPreviewActiveTab.value = 'code'
  htmlPreviewVisible.value = true
  nextTick(() => { setTimeout(() => { htmlCodeEditor.value && htmlCodeEditor.value.focus() }, 300) })
}

// SVG 预览相关
const showSvgPreviewModal = (svgHtml) => { if (!svgPreviewVisible.value) { previewSvgHtml.value = svgHtml; svgPreviewVisible.value = true } }
const closeSvgPreview = () => { svgPreviewVisible.value = false; previewSvgHtml.value = ''; resetSvgView() }
const downloadSvg = () => {
  const svgElement = document.querySelector('.svg-preview-content svg')
  if (svgElement) {
    const svgData = new XMLSerializer().serializeToString(svgElement)
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
    const svgUrl = URL.createObjectURL(svgBlob)
    const downloadLink = document.createElement('a')
    downloadLink.href = svgUrl
    downloadLink.download = 'svg-preview.svg'
    document.body.appendChild(downloadLink)
    downloadLink.click()
    document.body.removeChild(downloadLink)
    URL.revokeObjectURL(svgUrl)
  }
}

// SVG 缩放/拖拽
const svgScale = ref(1.0)
const minScale = 0.5
const maxScale = 3.0
const svgPosition = ref({ x: 0, y: 0 })
const isDragging = ref(false)
const dragStart = ref({ x: 0, y: 0 })
const handleSvgWheel = (event) => { event.preventDefault(); const d = event.deltaY > 0 ? -0.1 : 0.1; svgScale.value = Math.max(minScale, Math.min(maxScale, svgScale.value + d)) }
const handleMouseDown = (e) => { isDragging.value = true; dragStart.value = { x: e.clientX - svgPosition.value.x, y: e.clientY - svgPosition.value.y }; e.preventDefault() }
const handleMouseMove = (e) => { if (!isDragging.value) return; svgPosition.value = { x: e.clientX - dragStart.value.x, y: e.clientY - dragStart.value.y } }
const handleMouseUp = () => { isDragging.value = false }
const resetSvgView = () => { svgScale.value = 1.0; svgPosition.value = { x: 0, y: 0 } }

function handleResize () {
  const containers = document.querySelectorAll('.echarts-container')
  containers.forEach(container => { const chart = echarts.getInstanceByDom(container); if (chart) chart.resize() })
}

async function initEchartsWithRetry (maxRetries = 3, delay = 200) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      await initEcharts()
      const containers = document.querySelectorAll('.echarts-container')
      const hasCharts = Array.from(containers).some(container => echarts.getInstanceByDom(container) !== null)
      if (hasCharts || containers.length === 0) return
    } catch (e) { }
    if (i < maxRetries - 1) await new Promise(r => setTimeout(r, delay))
  }
}

async function initEcharts () {
  await new Promise(r => setTimeout(r, 50))
  const containers = document.querySelectorAll('.echarts-container')
  if (containers.length === 0) return
  containers.forEach(container => {
    try {
      if (container.hasAttribute('data-processing') || echarts.getInstanceByDom(container)) return
      container.setAttribute('data-processing', 'true')
      if (!container.style.height) container.style.height = '400px'
      if (container.offsetHeight === 0 || container.offsetWidth === 0) { container.removeAttribute('data-processing'); return }
      let chart = echarts.getInstanceByDom(container)
      if (chart) chart.dispose()
      if (!container.dataset.options) { container.removeAttribute('data-processing'); return }
      chart = echarts.init(container)
      const options = JSON.parse(decodeURIComponent(container.dataset.options))
      chart.setOption(options)
      chart.resize()
      const loadingElement = container.querySelector('.echarts-loading')
      if (loadingElement) loadingElement.remove()
      container.removeAttribute('data-processing')
      if (!container._resizeObserver) {
        const observer = new ResizeObserver(() => chart.resize())
        observer.observe(container)
        container._resizeObserver = observer
      }
    } catch (error) {
      container.innerHTML = `
        <div class=\"echarts-loading\" style=\"opacity: 0.5;\">
          <div class=\"loading-text\">图表渲染失败</div>
        </div>`
    }
  })
}

function observeDOM () {
  observer.value = new MutationObserver((mutations) => {
    let shouldUpdateCharts = false
    for (const m of mutations) {
      if (m.addedNodes.length > 0) {
        const hasEchartsContainer = Array.from(m.addedNodes).some(node => node.querySelector && node.querySelector('.echarts-container'))
        if (hasEchartsContainer) { shouldUpdateCharts = true; break }
      }
    }
    if (shouldUpdateCharts) initEchartsWithRetry()
  })
  const config = { childList: true, subtree: true }
  const target = markdownEditorRef.value?.querySelector('.preview-container')
  if (target) observer.value.observe(target, config)
}

onMounted(async () => {
  initMarkdownIt()
  setTimeout(async () => {
    await initEchartsWithRetry()
    await renderMermaidCharts()
    observeDOM()
  }, 200)

  nextTick(() => {
    const el = markdownEditorRef.value?.querySelector('.preview-container')
    if (el) {
      previewScrollElement = el
      previewScrollElement.addEventListener('scroll', updateShouldAutoScroll)
      updateShouldAutoScroll()
    }
  })

  window.addEventListener('resize', handleResize)

  const handleSvgClick = (event) => {
    if (event.target.classList.contains('svg-preview') || event.target.closest('.svg-preview')) {
      const svgElement = event.target.classList.contains('svg-preview') ? event.target : event.target.closest('.svg-preview')
      if (svgElement) showSvgPreviewModal(svgElement.outerHTML)
    }
  }
  if (!window._svgClickHandler) { document.addEventListener('click', handleSvgClick); window._svgClickHandler = handleSvgClick }
})

onBeforeUnmount(() => {
  const containers = document.querySelectorAll('.echarts-container')
  containers.forEach(container => {
    const chart = echarts.getInstanceByDom(container)
    if (chart) chart.dispose()
    if (container._resizeObserver) { container._resizeObserver.disconnect(); delete container._resizeObserver }
  })
  window.removeEventListener('resize', handleResize)
  if (observer.value) observer.value.disconnect()
  if (window._svgClickHandler) { document.removeEventListener('click', window._svgClickHandler); delete window._svgClickHandler }
  if (previewScrollElement) { previewScrollElement.removeEventListener('scroll', updateShouldAutoScroll); previewScrollElement = null }
  if (codeEnhanceTimer) { clearTimeout(codeEnhanceTimer); codeEnhanceTimer = null }
  if (mermaidCleanupInterval.value) { clearInterval(mermaidCleanupInterval.value); mermaidCleanupInterval.value = null }
  if (renderTimeout.value) { clearTimeout(renderTimeout.value); renderTimeout.value = null }
  const tempContainer = document.getElementById('mermaid-temp-container')
  if (tempContainer) tempContainer.remove()
})

// Expose methods to parent components
defineExpose({ downLoadWord, scrollToBottom })

</script>

<style lang="scss" scoped>
.markdown-body {
  background-color: transparent !important;
  color: #333 !important;
}

:deep(.markdown-body .language-markdown) {
  list-style: auto !important;
  color: rgb(51, 51, 51) !important;
}

:deep(.markdown-body ol) {
  color: #333 !important;
}

:deep(.markdown-body ul) {
  list-style: auto !important;
}

:deep(.markdown-body li) {
  list-style: auto !important;
  line-height: 1.6 !important;
}

.markdown-editor {
  display: flex;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

:deep(.preview-container svg) {
  max-width: 100%;
}

.editor-container,
.preview-container {
  flex: 1;
  height: 100%;
  position: relative;
  padding: 2px 0;
}

.preview-container {
  overflow-y: auto;
  overflow-x: hidden;
}

.preview-container.full-width {
  flex: 1;
  max-width: 100%;
}

.editor {
  width: 100%;
  height: 100%;
  border: none;
  outline: none;
  resize: none;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', 'Consolas', 'source-code-pro', monospace;
  font-size: 14px;
  line-height: 1.6;
  background-color: #f5f5f5;
}

:deep(.markdown-body) {
  font-family: -apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif;
  font-size: var(--predeb-font-size, 14px);
  line-height: 1.3;
  word-wrap: break-word;
  height: auto;
  min-height: 100%;
  box-sizing: border-box;
  background-color: transparent;
}

:deep(.markdown-body h1) {
  font-size: 1.75em;
  margin-top: 1em;
}

:deep(.markdown-body h2) {
  font-size: 1.5em;
  margin-top: 1em;
}

:deep(.markdown-body h3) {
  font-size: 1.25em;
}

:deep(.markdown-body h4) {
  font-size: 1.1em;
}

:deep(.markdown-body h5) {
  font-size: 1em;
}

:deep(.markdown-body h6) {
  font-size: 0.9em;
}

:deep(.markdown-body code) {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', 'Consolas', 'source-code-pro', monospace;
  font-size: 90%;
  background-color: rgba(175, 184, 193, .2);
  border-radius: 6px;
  padding: 0.2em 0.4em;
}

:deep(.html-code-wrapper) {
  position: relative;
  display: inline-block;
  width: 100%;
}

:deep(.html-preview-icon-container) {
  position: absolute;
  top: 8px;
  right: 58px;
  z-index: 10;
  pointer-events: auto;
}

:deep(.html-preview-icon) {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, .1);
  border-radius: 4px;
  cursor: pointer;
  transition: all .2s ease;
  color: #fff;
}

:deep(.html-preview-icon:hover) {
  background-color: rgba(255, 255, 255, .2);
  transform: scale(1.1);
}

:deep(.html-preview-icon svg) {
  width: 16px;
  height: 16px;
  color: #fff;
}

:deep(.copy-code-icon-container) {
  position: absolute;
  top: 8px;
  right: 28px;
  z-index: 10;
  pointer-events: auto;
}

:deep(.copy-code-icon) {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, .1);
  border-radius: 4px;
  cursor: pointer;
  transition: all .2s ease;
  color: #fff;
}

:deep(.copy-code-icon:hover) {
  background-color: rgba(255, 255, 255, .2);
  transform: scale(1.1);
}

:deep(.copy-code-icon svg) {
  width: 16px;
  height: 16px;
}

:deep(.markdown-body pre code) {
  font-size: var(--predeb-font-size, 13px);
  background-color: transparent;
  padding: 0;
}

:deep(.markdown-body table) {
  display: block;
  width: 100%;
  overflow: auto;
  border-spacing: 0;
  border-collapse: collapse;
}

:deep(.markdown-body table tr) {
  background-color: #fff;
  border-top: 1px solid #d0d7de;
}

:deep(.markdown-body table tr:nth-child(2n)) {
  background-color: #f6f8fa;
}

:deep(.markdown-body table th, .markdown-body table td) {
  padding: 6px 13px;
  border: 1px solid #d0d7de;
}

:deep(.markdown-body table th) {
  font-weight: 600;
}

:deep(.mermaid) {
  margin: 1em 0;
}

:deep(.info) {
  padding: 1em;
  margin: 1em 0;
  border-left: 4px solid #2196f3;
  background-color: #e3f2fd;
}

:deep(.warning) {
  padding: 1em;
  margin: 1em 0;
  border-left: 4px solid #ff9800;
  background-color: #fff3e0;
}

:deep(.danger) {
  padding: 1em;
  margin: 1em 0;
  border-left: 4px solid #f44336;
  background-color: #ffebee;
}

:deep(.echarts-container) {
  width: 100%;
  min-height: 400px;
  margin: 1em 0;
  border: 1px solid #eee;
  border-radius: 4px;
}

:deep(.error) {
  color: #f44336;
  padding: 1em;
  margin: 1em 0;
  background-color: #ffebee;
  border-radius: 4px;
}

:deep(.markdown-body .task-list-item) {
  list-style-type: none;
}

:deep(.markdown-body .task-list-item input[type="checkbox"]) {
  margin: 0 0.2em 0.25em -1.6em;
  vertical-align: middle;
}

:deep(.markdown-body .task-list-item + .task-list-item) {
  margin-top: 3px;
}

:deep(.markdown-body .task-list-item.enabled label) {
  cursor: pointer;
}

:deep(.markdown-body ul.contains-task-list) {
  padding-left: 30px;
}

:deep(.md-grid) {
  display: grid;
  gap: 1rem;
}

:deep(.md-col) {
  min-width: 0;
}

:deep(.md-grid > p:empty),
:deep(.md-col > p:empty) {
  display: none;
}

:deep(.md-col > *) {
  max-width: 100%;
}

:deep(.md-col .echarts-container),
:deep(.md-col .mermaid) {
  width: 100%;
  margin: 0;
}

.editor,
.preview-container {
  scrollbar-width: thin;
  scrollbar-color: #909399 #f4f4f5;
}

.editor::-webkit-scrollbar,
.preview-container::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.editor::-webkit-scrollbar-track,
.preview-container::-webkit-scrollbar-track {
  background: #f4f4f5;
}

.editor::-webkit-scrollbar-thumb,
.preview-container::-webkit-scrollbar-thumb {
  background: #909399;
  border-radius: 3px;
}

.editor::-webkit-scrollbar-thumb:hover,
.preview-container::-webkit-scrollbar-thumb:hover {
  background: #606266;
}

:deep(.svg-preview) {
  transition: transform .2s ease;
}

:deep(.svg-preview:hover) {
  transform: scale(1.02);
  box-shadow: 0 4px 12px rgba(0, 0, 0, .15);
}

.svg-preview-dialog :deep(.el-dialog__body) {
  padding: 20px !important;
  display: flex !important;
  justify-content: center !important;
  align-items: center !important;
  min-height: 800px !important;
  max-height: 90vh !important;
  height: 800px !important;
}

.svg-preview-dialog :deep(.el-dialog) {
  height: 90vh !important;
  max-height: 90vh !important;
}

.svg-preview-container {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.svg-preview-content {
  width: 100%;
  max-height: 50vh;
  height: 50vh;
  overflow: auto;
  position: relative;
  user-select: none;
  display: flex;
  justify-content: center;
  align-items: center;
}

.svg-preview-content svg {
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  display: block;
  margin: 0 auto;
  transform-origin: center center;
  transition: transform .1s ease;
  object-fit: contain;
}

.svg-draggable {
  display: inline-block;
  transform-origin: center center;
  transition: transform .1s ease;
}

.svg-draggable:hover {
  cursor: grab;
}

.svg-draggable:active {
  cursor: grabbing;
}

:deep(table th) {
  white-space: nowrap;
}

:deep(table td) {
  white-space: nowrap;
}

.html-preview-content {
  width: 100%;
  height: 100%;
  padding: 0;
  overflow: hidden;
  background-color: #f5f5f5;
  position: relative;
  display: flex;
  flex-direction: column;
}

.html-preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #fff;
  border-bottom: 1px solid #e5e5e5;
  height: 40px;
}

.html-preview-header .html-preview-tabs {
  flex: 1;
}

.html-preview-header :deep(.el-tabs__header) {
  margin: 0;
  border-bottom: none;
}

.html-preview-header :deep(.el-tabs__nav-wrap) {
  padding: 0 20px;
}

.html-preview-header :deep(.el-tabs__content) {
  display: none;
}

.html-preview-header .header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-right: 20px;
}

.html-preview-header .header-action-btn {
  padding: 4px 8px;
}

.html-preview-header .header-action-btn.close-btn {
  margin-left: 4px;
}

.html-preview-body {
  flex: 1;
  overflow: hidden;
}

.code-editor-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #1e1e1e;
}

/* 代码 Tab：高亮预览 + 文本编辑覆盖层 */
.hl-editor {
  position: relative;
  flex: 1;
}

.hl-editor .hl-preview {
  position: absolute;
  inset: 0;
  margin: 0;
  padding: 16px;
  overflow: auto;
  white-space: pre;
  background: transparent;
}

.html-code-editor.overlay {
  position: absolute;
  inset: 0;
  background: transparent;
  color: transparent;
  caret-color: #d4d4d4;
  border: none;
  outline: none;
  resize: none;
  padding: 16px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', 'Consolas', 'source-code-pro', monospace;
  font-size: 14px;
  line-height: 1.6;
}

.code-editor-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  background-color: #252526;
  border-bottom: 1px solid #3e3e42;
}

.code-editor-header .file-name {
  color: #cccccc;
  font-size: 14px;
  font-weight: 500;
}

.code-editor-header .header-actions {
  display: flex;
  gap: 8px;
}

.html-code-editor {
  flex: 1;
  width: 100%;
  padding: 16px;
  background-color: #1e1e1e;
  color: #d4d4d4;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', 'Consolas', 'source-code-pro', monospace;
  font-size: 14px;
  line-height: 1.6;
  border: none;
  outline: none;
  resize: none;
  overflow: auto;
  white-space: pre;
  tab-size: 2;
}

.html-code-editor::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}

.html-code-editor::-webkit-scrollbar-track {
  background: #1e1e1e;
}

.html-code-editor::-webkit-scrollbar-thumb {
  background: #424242;
  border-radius: 5px;
}

.html-code-editor::-webkit-scrollbar-thumb:hover {
  background: #4e4e4e;
}
:deep(.markdown-body pre) {
  border-radius: 6px;
  padding: 16px;
  max-height: 400px;
  overflow: auto;
  position: relative;
  background: #000;
  color: #fff
}
.preview-container-wrapper {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background-color: #fff;
}

.html-preview-iframe {
  width: 100%;
  height: 100%;
  border: none;
  background-color: #fff;
  display: block;
}

.html-preview-content :deep(.sk-tab-pane) {
  height: 100%
}
</style>
