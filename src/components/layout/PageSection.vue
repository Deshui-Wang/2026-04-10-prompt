<template>
  <section
    class="page-section"
    :class="[
      `align-${align}`,
      `spacing-${spacing}`,
      { 'is-compact': compact, 'is-tinted': tinted }
    ]"
  >
    <div class="section-header">
      <div class="section-heading">
        <p v-if="eyebrow" class="section-eyebrow">{{ eyebrow }}</p>
        <div class="title-row">
          <h2 class="section-title">{{ title }}</h2>
          <span v-if="status" class="status-pill" :class="`status-${status}`">
            <slot name="status">{{ statusMap[status] || status }}</slot>
          </span>
        </div>
        <p v-if="description" class="section-description">{{ description }}</p>
      </div>
      <div class="section-actions">
        <slot name="actions" />
      </div>
    </div>

    <div class="section-body">
      <slot />
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  eyebrow: {
    type: String,
    default: ''
  },
  align: {
    type: String,
    default: 'left'
  },
  spacing: {
    type: String,
    default: 'lg'
  },
  compact: {
    type: Boolean,
    default: false
  },
  tinted: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    default: ''
  }
});

const statusMap = {
  success: '已就绪',
  warning: '进行中',
  info: '预览',
  beta: 'Beta'
};

const align = computed(() => (['left', 'center', 'right'].includes(props.align) ? props.align : 'left'));
const spacing = computed(() => (['sm', 'md', 'lg'].includes(props.spacing) ? props.spacing : 'lg'));
const compact = computed(() => props.compact);
const tinted = computed(() => props.tinted);
</script>

<style scoped>
.page-section {
  background: var(--bg-tertiary);
  border-radius: var(--radius-xl);
  padding: 32px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  position: relative;
}

.page-section.is-tinted {
  background: linear-gradient(135deg, rgba(74, 144, 226, 0.04), rgba(118, 75, 162, 0.02));
}

.page-section.is-compact {
  padding: 24px;
  gap: 16px;
}

.section-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 16px;
}

.align-center .section-header {
  text-align: center;
  justify-content: center;
}

.align-right .section-header {
  text-align: right;
  justify-content: flex-end;
}

.section-heading {
  flex: 1;
  min-width: 240px;
}

.section-eyebrow {
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  font-weight: 600;
  color: var(--text-tertiary);
  margin: 0 0 8px;
}

.title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.section-title {
  margin: 0;
  font-size: 24px;
  color: var(--text-primary);
}

.section-description {
  margin: 12px 0 0;
  color: #909399;
  line-height: 1.6;
}

.section-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.section-body {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.spacing-md {
  gap: 20px;
}

.spacing-sm {
  gap: 12px;
}

.status-pill {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  border: 1px solid var(--border-base);
  color: var(--text-secondary);
  background: rgba(74, 144, 226, 0.08);
}

.status-pill.status-success {
  border-color: rgba(82, 196, 26, 0.3);
  color: #1f7a1f;
  background: rgba(82, 196, 26, 0.12);
}

.status-pill.status-warning {
  border-color: rgba(250, 173, 20, 0.3);
  color: #8a5700;
  background: rgba(250, 173, 20, 0.12);
}

.status-pill.status-info,
.status-pill.status-beta {
  border-color: rgba(74, 144, 226, 0.3);
  color: var(--primary-dark);
}

@media (max-width: 768px) {
  .page-section {
    padding: 20px;
  }

  .section-title {
    font-size: 20px;
  }

  .section-header {
    flex-direction: column;
  }

  .section-actions {
    width: 100%;
    justify-content: flex-start;
  }
}
</style>

