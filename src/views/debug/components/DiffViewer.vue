<template>
  <div class="diff-viewer">
    <div class="diff-content">
      <div
        v-for="(line, index) in diffLines"
        :key="index"
        :class="['diff-line', `diff-${line.type}`]"
      >
        <span class="line-number">{{ line.lineNum }}</span>
        <span class="line-content">{{ line.content }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  original: {
    type: String,
    default: ''
  },
  modified: {
    type: String,
    default: ''
  }
});

// 简单的行差异对比算法
const diffLines = computed(() => {
  const originalLines = props.original.split('\n');
  const modifiedLines = props.modified.split('\n');
  const result = [];
  
  let originalIndex = 0;
  let modifiedIndex = 0;
  let lineNum = 1;
  
  while (originalIndex < originalLines.length || modifiedIndex < modifiedLines.length) {
    const originalLine = originalLines[originalIndex];
    const modifiedLine = modifiedLines[modifiedIndex];
    
    if (originalIndex >= originalLines.length) {
      // 只剩下新增的行
      result.push({
        type: 'added',
        lineNum: lineNum++,
        content: modifiedLine
      });
      modifiedIndex++;
    } else if (modifiedIndex >= modifiedLines.length) {
      // 只剩下删除的行
      result.push({
        type: 'removed',
        lineNum: lineNum++,
        content: originalLine
      });
      originalIndex++;
    } else if (originalLine === modifiedLine) {
      // 相同的行
      result.push({
        type: 'unchanged',
        lineNum: lineNum++,
        content: originalLine
      });
      originalIndex++;
      modifiedIndex++;
    } else {
      // 检查是否是修改
      const nextOriginal = originalLines[originalIndex + 1];
      const nextModified = modifiedLines[modifiedIndex + 1];
      
      if (nextOriginal === modifiedLine) {
        // 原始行被删除
        result.push({
          type: 'removed',
          lineNum: lineNum++,
          content: originalLine
        });
        originalIndex++;
      } else if (nextModified === originalLine) {
        // 新增了一行
        result.push({
          type: 'added',
          lineNum: lineNum++,
          content: modifiedLine
        });
        modifiedIndex++;
      } else {
        // 行被修改
        result.push({
          type: 'removed',
          lineNum: lineNum++,
          content: originalLine
        });
        result.push({
          type: 'added',
          lineNum: lineNum++,
          content: modifiedLine
        });
        originalIndex++;
        modifiedIndex++;
      }
    }
  }
  
  return result;
});
</script>

<style scoped>
.diff-viewer {
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.6;
}

.diff-content {
  background: #fff;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  overflow: hidden;
}

.diff-line {
  display: flex;
  padding: 2px 8px;
  border-bottom: 1px solid #f6f8fa;
}

.diff-line:last-child {
  border-bottom: none;
}

.line-number {
  display: inline-block;
  width: 50px;
  color: #999;
  text-align: right;
  padding-right: 12px;
  user-select: none;
  flex-shrink: 0;
}

.line-content {
  flex: 1;
  white-space: pre-wrap;
  word-break: break-all;
}

.diff-unchanged {
  background: #fff;
}

.diff-added {
  background: #e6ffec;
  color: #24292e;
}

.diff-added .line-content::before {
  content: '+ ';
  color: #22863a;
  font-weight: bold;
}

.diff-removed {
  background: #ffebe9;
  color: #24292e;
}

.diff-removed .line-content::before {
  content: '- ';
  color: #cb2431;
  font-weight: bold;
}

.diff-removed .line-content {
  text-decoration: line-through;
  opacity: 0.7;
}
</style>
