<template>
  <PageSection
    title="代码生成沙盒 (Code Sandbox)"
    description="读取订单数据 → 生成 Python 代码 → 一键运行校验，验证是否输出正确报表。"
    status="success"
  >
    <div class="sandbox">
      <div class="sandbox-config">
        <el-form label-position="top">
          <el-form-item label="业务需求描述">
            <el-input
              v-model="orderPrompt"
              type="textarea"
              :rows="4"
              placeholder="例如：统计各渠道 GMV，输出同比趋势并导出 Excel"
            />
          </el-form-item>
          <div class="sandbox-actions">
            <el-button type="primary" @click="generateSandboxCode">
              <el-icon><MagicStick /></el-icon>
              生成 Python 代码
            </el-button>
            <el-button type="success" :disabled="!generatedCode" @click="runSandboxCode">
              <el-icon><VideoPlay /></el-icon>
              运行并校验
            </el-button>
          </div>
        </el-form>
        <div class="dataset-preview">
          <div class="dataset-header">
            <h4>订单数据集 · orders.csv</h4>
            <el-tag type="info">样本 {{ orderDataset.rows.length }} 条</el-tag>
          </div>
          <el-table :data="orderDataset.rows" size="small" border>
            <el-table-column
              v-for="column in orderDataset.columns"
              :key="column"
              :prop="column"
              :label="column"
            />
          </el-table>
        </div>
      </div>
      <div class="sandbox-output">
        <el-card shadow="never">
          <template #header>
            <span>生成的 Python 代码</span>
          </template>
          <pre class="code-block">{{ generatedCode || '⬅️ 左侧输入需求后自动生成代码' }}</pre>
        </el-card>
        <el-card shadow="never">
          <template #header>
            <span>运行日志 · {{ sandboxStatusLabel }}</span>
            <el-tag v-if="sandboxResult" :type="sandboxResult.status === 'success' ? 'success' : 'danger'">
              {{ sandboxResult.status === 'success' ? '验证通过' : '校验失败' }}
            </el-tag>
          </template>
          <ul class="log-list">
            <li v-for="(log, index) in sandboxLogs" :key="index">{{ log }}</li>
          </ul>
        </el-card>
      </div>
    </div>
  </PageSection>
</template>

<script setup>
import { computed, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { MagicStick, VideoPlay } from '@element-plus/icons-vue';
import PageSection from '@/components/layout/PageSection.vue';

const orderDataset = {
  columns: ['order_id', 'channel', 'province', 'gmv'],
  rows: [
    { order_id: 'A001', channel: '小程序', province: '上海', gmv: 1280 },
    { order_id: 'A002', channel: '抖音', province: '浙江', gmv: 1960 },
    { order_id: 'A003', channel: '天猫', province: '广东', gmv: 2360 }
  ]
};

const orderPrompt = ref('读取订单 CSV，按渠道计算 GMV，并生成环比表格。');
const generatedCode = ref('');
const sandboxLogs = ref([]);
const sandboxResult = ref(null);
const sandboxStatus = ref('idle');

const sandboxStatusLabel = computed(() => {
  if (sandboxStatus.value === 'running') return '执行中';
  if (sandboxStatus.value === 'success') return '已完成';
  if (sandboxStatus.value === 'failed') return '执行失败';
  return '待运行';
});

const appendSandboxLog = (message) => {
  sandboxLogs.value.push(`${new Date().toLocaleTimeString()} · ${message}`);
};

const generateSandboxCode = () => {
  generatedCode.value = [
    "import pandas as pd",
    "df = pd.read_csv('orders.csv')",
    "summary = df.groupby('channel')['gmv'].agg(['sum', 'mean']).reset_index()",
    "summary['mom'] = summary['sum'].pct_change().fillna(0)",
    "summary.to_excel('channel_gmv.xlsx', index=False)",
    "print('导出完成，渠道 GMV：')",
    "print(summary)"
  ].join('\n');
  sandboxLogs.value = [];
  sandboxResult.value = null;
  sandboxStatus.value = 'idle';
  appendSandboxLog('已根据需求生成代码，可继续运行验证。');
};

const runSandboxCode = () => {
  if (!generatedCode.value) {
    ElMessage.warning('请先生成代码');
    return;
  }
  sandboxStatus.value = 'running';
  sandboxLogs.value = [];
  appendSandboxLog('开始执行脚本...');
  setTimeout(() => {
    sandboxStatus.value = 'success';
    sandboxResult.value = { status: 'success', output: '成功导出 channel_gmv.xlsx，查验通过 ✅' };
    appendSandboxLog('读取 3 条示例订单');
    appendSandboxLog('计算完成，文件已写入 /sandbox/channel_gmv.xlsx');
  }, 1200);
};
</script>

<style scoped>
.sandbox {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 24px;
}

.sandbox-config,
.sandbox-output {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.dataset-preview {
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 16px;
  padding: 16px;
  background: #f9fafb;
}

.dataset-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.sandbox-actions {
  display: flex;
  gap: 12px;
}

.code-block {
  margin: 0;
  font-family: 'JetBrains Mono', monospace;
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
}

.log-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13px;
  color: #475569;
}

@media (max-width: 768px) {
  .sandbox-actions {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>

