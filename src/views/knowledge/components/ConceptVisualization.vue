<template>
  <PageSection
    title="概念可视化图谱"
    description="通过交互式语义节点理解 Prompt / Context / Response / Instruction 的协同关系，并直观查看它们在标准 Prompt 中的落位。"
   :tinted="true"
  >
    <div class="concept-section">
      <div class="concept-map">
        <div
          v-for="node in conceptNodes"
          :key="node.id"
          class="concept-node"
          :class="[{ active: node.id === activeConceptId }, `layer-${node.layer}`]"
          :style="{ '--node-color': node.color }"
          @click="setActiveConcept(node.id)"
        >
          <span class="node-label">{{ node.label }}</span>
          <small>{{ node.alias }}</small>
        </div>
      </div>
      <div class="concept-detail" v-if="activeConcept">
        <h3>{{ activeConcept.icon }} {{ activeConcept.label }}</h3>
        <p class="concept-definition">{{ activeConcept.definition }}</p>
        <el-alert type="info" :closable="false" class="concept-example">
          <template #title>
            示例 · {{ activeConcept.alias }}
          </template>
          <p>{{ activeConcept.example }}</p>
        </el-alert>
        <div class="prompt-preview">
          <p class="prompt-title">Prompt 结构视图</p>
          <div class="prompt-lines">
            <span
              v-for="segment in promptSegments"
              :key="segment.id"
              class="prompt-line"
              :class="{ highlight: segment.id === activeConcept.link }"
            >
              <strong>{{ segment.prefix }}</strong>
              {{ segment.text }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </PageSection>
</template>

<script setup>
import { computed, ref } from 'vue';
import PageSection from '@/components/layout/PageSection.vue';

const conceptNodes = [
  {
    id: 'prompt',
    label: 'Prompt',
    alias: '指令合集',
    definition: '构成模型输入的整体提示，包含角色、指令、上下文和输出约束等多个组件。',
    example: '你是一位资深 AI 培训师，请结合以下课堂素材编写互动问答。',
    link: 'instruction',
    icon: '🧠',
    layer: 1,
    color: '#5a67d8'
  },
  {
    id: 'instruction',
    label: 'Instruction',
    alias: '指令',
    definition: '定义模型身份与目标的核心语句，通常包含明确的动词与交付目标。',
    example: '请扮演采购分析师，输出对比表格并给出建议。',
    link: 'instruction',
    icon: '🎯',
    layer: 2,
    color: '#ed8936'
  },
  {
    id: 'context',
    label: 'Context',
    alias: '上下文',
    definition: '为模型提供背景与输入材料，帮助其理解任务场景。',
    example: '在下方附上三轮用户问答与产品手册摘要供分析。',
    link: 'context',
    icon: '🧩',
    layer: 2,
    color: '#38b2ac'
  },
  {
    id: 'response',
    label: 'Response',
    alias: '输出',
    definition: '模型需要交付的内容形态，包括格式、层级和评价指标。',
    example: '以 Markdown 表格展示对比，最后输出 3 条行动建议。',
    link: 'output',
    icon: '📝',
    layer: 2,
    color: '#805ad5'
  },
  {
    id: 'guardrail',
    label: 'Instruction (Guardrails)',
    alias: '约束指令',
    definition: '用于限制模型行为、语气或引用来源，确保结果可控。',
    example: '禁止虚构数据，若资料不足请返回“需补充信息”。',
    link: 'guardrail',
    icon: '🛡️',
    layer: 2,
    color: '#f56565'
  }
];

const promptSegments = [
  {
    id: 'instruction',
    prefix: '角色 & 使命：',
    text: '你是一名 B2B 解决方案顾问，需要评估 SaaS 投标方案。'
  },
  {
    id: 'context',
    prefix: '背景：',
    text: '客户提供三份供应商资料（附在 <<材料>> 中），重点关注数据安全与交付周期。'
  },
  {
    id: 'guardrail',
    prefix: '约束：',
    text: '仅引用材料中的事实；若信息缺失，请标注“需补充信息”。'
  },
  {
    id: 'output',
    prefix: '输出格式：',
    text: '以表格列出比较要点，并补充 3 条决策建议。'
  }
];

const activeConceptId = ref('instruction');
const activeConcept = computed(() => conceptNodes.find((node) => node.id === activeConceptId.value));

const setActiveConcept = (id) => {
  activeConceptId.value = id;
};
</script>

<style scoped>
.concept-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.concept-map {
  display: grid;
  grid-template-columns: repeat(5, minmax(90px, 1fr));
  gap: 16px;
  padding-right: 16px;
  border-right: 1px dashed var(--border-light);
}

.concept-node {
  padding: 16px;
  border-radius: 16px;
  border: 1px solid rgba(92, 107, 192, 0.2);
  cursor: pointer;
  transition: all 0.2s ease;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 14px rgba(82, 95, 127, 0.08);
}

.concept-node.active {
  border-color: var(--node-color);
  box-shadow: 0 6px 18px rgba(82, 95, 127, 0.2);
  transform: translateY(-2px);
}

.concept-node small {
  display: block;
  margin-top: 4px;
  color: #8792a2;
  font-size: 12px;
}

.concept-detail {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.concept-definition {
  margin: 0;
  color: #4a5568;
}

.concept-example p {
  margin: 8px 0 0;
}

.prompt-preview {
  border: 1px solid var(--border-light);
  border-radius: 16px;
  padding: 16px;
  background: #f8fafc;
}

.prompt-title {
  margin: 0 0 12px;
  font-weight: 600;
  color: #475569;
}

.prompt-lines {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.prompt-line {
  font-family: 'JetBrains Mono', 'Menlo', monospace;
  font-size: 13px;
  line-height: 1.6;
  padding: 8px 12px;
  border-radius: 8px;
  background: #fff;
  border: 1px solid transparent;
}

.prompt-line.highlight {
  border-color: #6366f1;
  background: rgba(99, 102, 241, 0.08);
}

@media (max-width: 1024px) {
  .concept-section {
    grid-template-columns: 1fr;
  }

  .concept-map {
    border-right: none;
    border-bottom: 1px dashed var(--border-light);
    padding-bottom: 16px;
  }
}
</style>

