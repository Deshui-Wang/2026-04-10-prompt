<template>
  <PageSection
    title="提示词体检医生 (Prompt Doctor)"
    description="自动检测模糊词、Token 负载、缺少约束等常见误区，并给出修复建议。"
  >
    <div class="doctor">
      <div class="doctor-input">
        <el-input
          v-model="doctorPrompt"
          type="textarea"
          :rows="8"
          placeholder="粘贴需要诊断的 Prompt..."
        />
        <div class="doctor-actions">
          <el-button type="primary" @click="analyzePrompt">开始体检</el-button>
          <el-button text @click="applyDoctorTemplate">插入说明性模板</el-button>
        </div>
      </div>
      <div class="doctor-result">
        <el-result
          :icon="doctorFindings.length ? 'warning' : 'success'"
          :title="doctorFindings.length ? '发现潜在问题' : '未检测到明显风险'"
          :sub-title="doctorFindings.length ? '请根据提示调整 Prompt' : '已符合三大黄金原则'"
        />
        <el-alert
          v-for="finding in doctorFindings"
          :key="finding.title"
          :title="finding.title"
          :type="finding.type"
          :closable="false"
        >
          <ul>
            <li v-for="tip in finding.suggestions" :key="tip">{{ tip }}</li>
          </ul>
        </el-alert>
      </div>
    </div>
  </PageSection>
</template>

<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import PageSection from '@/components/layout/PageSection.vue';

const doctorPrompt = ref('');
const doctorFindings = ref([]);

const analyzePrompt = () => {
  if (!doctorPrompt.value.trim()) {
    ElMessage.warning('请先输入 Prompt');
    return;
  }

  const findings = [];

  if (/好文章|写点东西|帮我写/i.test(doctorPrompt.value)) {
    findings.push({
      title: '检测到模糊指令',
      type: 'warning',
      suggestions: ['补充角色或受众', '说明任务目的与衡量标准']
    });
  }

  if (doctorPrompt.value.length > 1500) {
    findings.push({
      title: 'Token 负载过高',
      type: 'danger',
      suggestions: ['尝试使用摘要工具压缩资料', '对长文本分块处理']
    });
  }

  if (!/(表格|JSON|列表|Markdown)/i.test(doctorPrompt.value)) {
    findings.push({
      title: '缺少输出格式约束',
      type: 'info',
      suggestions: ['指明输出格式与字段', '必要时提供示例']
    });
  }

  doctorFindings.value = findings;
};

const applyDoctorTemplate = () => {
  doctorPrompt.value = [
    '你是一名 B2B 解决方案顾问，',
    'Task：比较三家 SaaS 厂商的交付方案，输出优势/风险/建议。',
    'Context：已附上采购评分表与历史售后记录。',
    'Format：使用 Markdown 表格，并附 3 条行动建议。',
    'Guardrail：不得杜撰数据，信息不足请说明。'
  ].join('\n');
};
</script>

<style scoped>
.doctor {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 24px;
}

.doctor-input,
.doctor-result {
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 20px;
  padding: 20px;
  background: #fff;
}

.doctor-actions {
  margin-top: 12px;
  display: flex;
  gap: 16px;
}

@media (max-width: 768px) {
  .doctor-actions {
    flex-direction: column;
  }
}
</style>

