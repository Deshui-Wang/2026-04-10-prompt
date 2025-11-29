<template>
  <div class="markdownEditor_wrap" v-loading="loading" ref="container">
    <markdown-editor class="markdown_wrap" :content="content" />
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue';
import markdownEditor from '@/components/markdown/markdownEditor.vue';

const props = defineProps({
  content: { type: String, default: '' },
  loading: { type: Boolean, default: false }
});

const container = ref(null);

const scrollToBottom = async () => {
  try {
    await nextTick();
    await nextTick();
    const el = container.value;
    if (el) el.scrollTop = el.scrollHeight;
  } catch (e) {
    // noop
  }
};

watch(() => props.content, (v, o) => {
  // when new content arrives, scroll to bottom
  scrollToBottom();
});

</script>

<style scoped lang="scss">
.markdownEditor_wrap {
  flex: 1;
  min-height: 0;
  padding: 12px;
  border: 1px solid #E3F0FF;
  box-shadow: 0 0 0 1px #dcdfe6 inset;
  border-radius: 8px;
  font-size: 14px;
  color: #303133;
  overflow: auto;
  background: rgba(182,178,255,0.1);
}

.markdown_wrap {
  height: auto;
  overflow: initial;
}
</style>
