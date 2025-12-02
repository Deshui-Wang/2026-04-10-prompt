<template>
  <div class="tab-section">
    <!-- Tab 切换 -->
    <el-tabs v-model="activeTab">
      <el-tab-pane label="按框架" name="framework">
        <div class="framework-content">
          <!-- 框架子标签 -->
          <el-tabs
            v-model="activeFrameworkTab"
            type="card"
            class="framework-sub-tabs"
          >
            <el-tab-pane label="基础框架" name="basic">
              <div class="framework-list">
                <el-card
                  v-for="framework in basicFrameworks"
                  :key="framework.id"
                  class="framework-card"
                  shadow="hover"
                  @click="handleSelectFramework(framework)"
                >
                  <div class="framework-card-content">
                    <div class="framework-header-row">
                      <div
                        class="framework-icon"
                        :style="{ backgroundColor: framework.iconColor }"
                      >
                        <span class="icon-text">{{
                          framework.abbreviation
                        }}</span>
                      </div>
                      <h4 class="framework-name">{{ framework.name }}</h4>
                      <el-tag
                        :type="getDifficultyType(framework.difficulty)"
                        size="small"
                        class="difficulty-tag"
                      >
                        {{ framework.difficulty }}
                      </el-tag>
                    </div>
                    <p
                      class="framework-description"
                      :title="framework.description"
                    >
                      {{ framework.description }}
                    </p>
                    <div class="framework-footer">
                      <el-tag
                        :type="getCategoryType(framework.category)"
                        size="small"
                        effect="plain"
                        class="category-tag"
                        :style="{
                          borderColor: getCategoryBorderColor(
                            framework.category
                          ),
                        }"
                      >
                        {{ framework.category }}
                      </el-tag>
                    </div>
                  </div>
                </el-card>
              </div>
            </el-tab-pane>
            <el-tab-pane label="高级框架" name="advanced">
              <div class="template-list">
                <el-card
                  v-for="template in advancedTemplates"
                  :key="template.id"
                  class="template-card"
                  shadow="hover"
                >
                  <div class="template-header">
                    <h4 class="template-title">{{ template.title }}</h4>
                    <span class="variable-count"
                      >{{ template.variableCount }}个变量</span
                    >
                  </div>
                  <div class="template-content">
                    <div class="template-prompt">
                      <pre>{{ template.prompt }}</pre>
                    </div>
                    <div class="template-variables">
                      <el-tag
                        v-for="variable in template.variables"
                        :key="variable"
                        class="variable-tag"
                        size="small"
                        effect="plain"
                      >
                        {{ variable }}
                      </el-tag>
                    </div>
                  </div>
                  <div class="template-footer">
                    <el-button
                      type="primary"
                      class="apply-button"
                      @click="handleApplyTemplate(template)"
                    >
                      应用模板
                    </el-button>
                  </div>
                </el-card>
              </div>
            </el-tab-pane>

          </el-tabs>
        </div>
      </el-tab-pane>
      <el-tab-pane label="按示例" name="example">
        <div class="framework-content">
          <el-tabs
            v-model="activeExampleTab"
            type="card"
            class="framework-sub-tabs"
          >
            <el-tab-pane label="Zero-Shot" name="zeroshot">
              <div class="examples-section">
                <div class="example-types-container">
                  <el-card class="example-type-card zero-shot-card" shadow="hover">
                    <div class="example-type-header">
                      <el-tag class="example-type-tag zero-shot-tag" size="large"
                        >zero-shot</el-tag
                      >
                    </div>
                    <div class="example-type-content">
                      <div class="example-io-section">
                        <div class="example-io-label">输入 (INPUT)</div>
                        <div class="example-io-content">
                          {{ zeroShotExample.input }}
                        </div>
                      </div>
                      <div class="example-io-section">
                        <div class="example-io-label">输出 (OUTPUT)</div>
                        <div class="example-io-content">
                          {{ zeroShotExample.output }}
                        </div>
                      </div>
                      <div class="example-description">
                        <div class="description-label">说明</div>
                        <div class="description-content">
                          Zero-Shot示例: 不需要提供任何参考示例,直接执行任务
                        </div>
                      </div>
                    </div>
                  </el-card>
                </div>
              </div>
            </el-tab-pane>
            <el-tab-pane label="One-Shot" name="oneshot">
              <div class="examples-section">
                <div class="example-types-container">
                  <el-card class="example-type-card one-shot-card" shadow="hover">
                    <div class="example-type-header">
                      <el-tag
                        class="example-type-tag one-shot-tag"
                        size="large"
                        type="warning"
                        >one-shot</el-tag
                      >
                    </div>
                    <div class="example-type-content">
                      <div class="example-io-section">
                        <div class="example-io-label">输入 (INPUT)</div>
                        <div class="example-io-content">
                          <div class="example-reference">
                            示例: 输入: {{ oneShotExample.reference.input }} 输出:
                            {{ oneShotExample.reference.output }}
                          </div>
                          <div class="example-task">
                            现在请翻译: {{ oneShotExample.task }}
                          </div>
                        </div>
                      </div>
                      <div class="example-io-section">
                        <div class="example-io-label">输出 (OUTPUT)</div>
                        <div class="example-io-content">
                          {{ oneShotExample.output }}
                        </div>
                      </div>
                      <div class="example-description">
                        <div class="description-label">说明</div>
                        <div class="description-content">
                          One-Shot示例: 提供一个参考示例来指导AI理解任务格式
                        </div>
                      </div>
                    </div>
                  </el-card>
                </div>
              </div>
            </el-tab-pane>
            <el-tab-pane label="Few-Shot" name="fewshot">
              <div class="fewshot-content">
                <!-- 类型选择下拉菜单 -->
                <div class="fewshot-header">
                  <el-select
                    v-model="selectedFewShotType"
                    placeholder="请选择类型"
                    class="fewshot-type-select"
                    @change="handleFewShotTypeChange"
                  >
                    <el-option
                      v-for="type in fewShotTypes"
                      :key="type.value"
                      :label="type.label"
                      :value="type.value"
                    />
                  </el-select>
                  <h3 class="fewshot-title">
                    {{ currentFewShotTypeLabel }} - 示例
                  </h3>
                  <p class="fewshot-description">
                    选择示例后,将自动生成Few-Shot格式的提示词
                  </p>
                </div>

                <!-- 示例列表 -->
                <div class="fewshot-examples">
                  <el-card
                    v-for="(example, index) in currentFewShotExamples"
                    :key="index"
                    class="fewshot-example-card"
                    :class="{ 'is-selected': selectedExamples.includes(index) }"
                    shadow="hover"
                    @click="toggleExample(index)"
                  >
                    <div class="example-number">{{ index + 1 }}</div>
                    <div class="example-content-wrapper">
                      <div class="example-input">
                        <span class="example-label">输入:</span>
                        <div class="example-text">{{ example.input }}</div>
                      </div>
                      <div class="example-output">
                        <span class="example-label">输出:</span>
                        <div
                          class="example-text"
                          :class="getOutputClass(selectedFewShotType)"
                        >
                          <pre
                            v-if="
                              selectedFewShotType === 'code-generation' ||
                              selectedFewShotType === 'data-extraction'
                            "
                            >{{ example.output }}</pre
                          >
                          <el-tag
                            v-else-if="
                              selectedFewShotType === 'text-generation'
                            "
                            type="info"
                            effect="dark"
                          >
                            {{ example.output }}
                          </el-tag>
                          <span v-else>{{ example.output }}</span>
                        </div>
                      </div>
                    </div>
                    <el-icon
                      v-if="selectedExamples.includes(index)"
                      class="check-icon"
                    >
                      <Check />
                    </el-icon>
                  </el-card>
                </div>

                <!-- 底部操作按钮 -->
                <div class="fewshot-footer">
                  <el-button class="clear-button" @click="clearSelection">
                    清空
                  </el-button>
                  <el-button
                    type="primary"
                    class="insert-button"
                    @click="handleInsertFewShot"
                  >
                    <el-icon><DocumentCopy /></el-icon>
                    插入({{ selectedExamples.length }}个)
                  </el-button>
                </div>
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { ElMessage } from "element-plus";
import { basicFrameworks, advancedTemplates, fewShotExamples } from "@/constants/template";

const emit = defineEmits(["select-framework"]);

// Tab 状态
const activeTab = ref("framework");
const activeFrameworkTab = ref("basic");
const activeExampleTab = ref("zeroshot");

// 示例相关状态

// 示例数据（简化为复用原文件中的数据）
const zeroShotExample = ref({
  input: "请将以下句子翻译成英文: 今天天气很好。",
  output: "The weather is very nice today.",
});
const oneShotExample = ref({
  reference: { input: "苹果 (Apple)", output: "Apple" },
  task: "香蕉",
  output: "Banana",
});

// Few-Shot 相关状态
const selectedFewShotType = ref("code-generation");
const selectedExamples = ref([]);

// Few-Shot 类型选项
const fewShotTypes = ref([
  { label: "代码生成", value: "code-generation" },
  { label: "文本生成", value: "text-generation" },
  { label: "问答系统", value: "qa-system" },
  { label: "文本翻译", value: "text-translation" },
  { label: "数据抓取", value: "data-extraction" },
]);

const currentFewShotTypeLabel = computed(() => {
  const type = fewShotTypes.value.find(
    (t) => t.value === selectedFewShotType.value
  );
  return type ? type.label : "";
});

const currentFewShotExamples = computed(() => {
  return fewShotExamples[selectedFewShotType.value] || [];
});

// 选择框架
const handleSelectFramework = (framework) => {
  emit("select-framework", framework);
};

// 应用模板
const handleApplyTemplate = (template) => {
  emit("select-framework", {
    id: template.id,
    name: template.title,
    type: "template",
    prompt: template.prompt,
    variables: template.variables,
  });
};

const getDifficultyType = (difficulty) => {
  const typeMap = { 简单: "success", 中等: "warning", 困难: "danger" };
  return typeMap[difficulty] || "info";
};
const getCategoryType = (category) => {
  const typeMap = { 结构化: "primary", 推理: "success", 角色扮演: "warning" };
  return typeMap[category] || "info";
};
const getCategoryBorderColor = (category) => {
  const colorMap = { 结构化: "#409eff", 推理: "#67c23a", 角色扮演: "#e6a23c" };
  return colorMap[category] || "#909399";
};

// 切换 Few-Shot 类型
const handleFewShotTypeChange = () => {
  selectedExamples.value = [];
};
// 切换示例选择状态
const toggleExample = (index) => {
  const idx = selectedExamples.value.indexOf(index);
  if (idx > -1) selectedExamples.value.splice(idx, 1);
  else selectedExamples.value.push(index);
};

// 清空
const clearSelection = () => {
  selectedExamples.value = [];
};
// 插入示例
const handleInsertFewShot = () => {
  if (selectedExamples.value.length === 0) {
    ElMessage.warning("请至少选择一个示例");
    return;
  }
  const selectedData = selectedExamples.value.map(
    (idx) => currentFewShotExamples.value[idx]
  );
  emit("select-framework", {
    id: `fewshot-${selectedFewShotType.value}`,
    name: `${currentFewShotTypeLabel.value} - Few-Shot`,
    type: "fewshot",
    examples: selectedData,
    count: selectedExamples.value.length,
  });
};

const getOutputClass = (type) => {
  if (type === "code-generation" || type === "data-extraction")
    return "code-output";
  return "";
};
</script>

<style scoped>
/* Tab 区域 */
.tab-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.tab-section :deep(.el-tabs) {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.tab-section :deep(.el-tabs__content) {
  flex: 1;
  min-height: 0;
  height: 100%;
  overflow: hidden;
}

.tab-section :deep(.el-tab-pane) {
  height: 100%;
  overflow: hidden;
}

.tab-section :deep(.el-tabs__header) {
  margin: 0 16px 12px;
  flex-shrink: 0;
}

.tab-section :deep(.el-tabs__item) {
  font-size: 15px;
  font-weight: 500;
  padding: 0 20px;
}

/* 框架内容区域 */
.framework-content {
  margin-top: 8px;
  height: 100%;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.framework-sub-tabs {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}

.framework-sub-tabs :deep(.el-tabs__content) {
  flex: 1;
  min-height: 0;
}

.framework-sub-tabs :deep(.el-tab-pane) {
  flex: 1;
  height: 100%;
  overflow: auto;
  display: flex;
  flex-direction: column;
  padding: 16px;
  min-height: 0;
}

.framework-sub-tabs :deep(.el-tabs__header) {
  margin-bottom: 0;
  flex-shrink: 0;
}

.framework-sub-tabs :deep(.el-tabs__item) {
  font-size: 14px;
  padding: 0 16px;
}

/* 框架列表 */
.framework-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.framework-card.el-card {
  cursor: pointer;
  transition: all 0.3s;
  border-radius: 12px;
  border: 1px solid #ebeef5;
  overflow: initial;
}

.framework-card.el-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  border-color: #409eff;
}

.framework-card.el-card :deep(.el-card__body) {
  padding: 16px;
}

.framework-card.el-card-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.framework-header-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.framework-icon {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.framework-icon .icon-text {
  font-size: 14px;
  font-weight: 700;
  color: #ffffff;
  line-height: 1;
}

.framework-name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0;
  flex: 1;
}

.difficulty-tag {
  flex-shrink: 0;
}

.framework-description {
  font-size: 12px;
  color: #606266;
  line-height: 1.6;
  margin: 4px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.framework-footer {
  display: flex;
  align-items: center;
  gap: 8px;
}

.category-tag {
  border: 1px solid;
}

/* 空状态 */
.framework-empty {
  text-align: center;
  padding: 60px 20px;
  color: #909399;
  font-size: 14px;
}

/* 模板列表 */
.template-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  align-content: flex-start;
}

.template-card.el-card {
  border-radius: 12px;
  border: 1px solid #ebeef5;
  transition: all 0.3s;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.template-card.el-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  border-color: #409eff;
}

.template-card.el-card :deep(.el-card__body) {
  padding: 16px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.template-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  gap: 12px;
}

.template-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0;
  flex: 1;
}

.variable-count {
  font-size: 13px;
  color: #909399;
  flex-shrink: 0;
}

.template-content {
  margin-bottom: 16px;
}

.template-prompt {
  background: #f5f7fa;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
  border: 1px solid #e4e7ed;
}

.template-prompt pre {
  margin: 0;
  font-size: 14px;
  color: #606266;
  line-height: 1.8;
  white-space: pre-wrap;
  word-wrap: break-word;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    "Helvetica Neue", Arial, sans-serif;
}

.template-variables {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.variable-tag {
  border: 1px solid #dcdfe6;
  background: #ffffff;
  color: #606266;
  font-family: "Monaco", "Menlo", "Ubuntu Mono", monospace;
  font-size: 12px;
}

.template-footer {
  display: flex;
  justify-content: flex-end;
  padding-top: 12px;
  border-top: 1px solid #ebeef5;
}

.apply-button {
  width: 100%;
  font-weight: 500;
}

/* 示例卡片区域 */
.examples-section {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: auto;
  padding: 0 16px 16px;
}

/* 顶部操作栏 */
.examples-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  gap: 12px;
  flex-shrink: 0;
}

.example-filter-select {
  width: 150px;
}

/* 说明文字 */
.examples-intro {
  margin-bottom: 16px;
  padding: 12px 16px;
  background: #f5f7fa;
  border-radius: 8px;
  border-left: 3px solid #409eff;
  flex-shrink: 0;
}

.examples-intro p {
  margin: 0;
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
}

/* 示例类型容器 */
.example-types-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 示例类型卡片 */
.example-type-card.el-card {
  border-radius: 12px;
  border: 1px solid #ebeef5;
  transition: all 0.3s;
}

.example-type-card.el-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.example-type-card.el-card :deep(.el-card__body) {
  padding: 16px;
}

.example-type-header {
  margin-bottom: 16px;
}

.example-type-tag {
  font-weight: 600;
  font-size: 13px;
  padding: 6px 12px;
  border-radius: 6px;
}

.zero-shot-tag {
  background-color: #f5f7fa;
  color: #909399;
  border: 1px solid #dcdfe6;
}

.one-shot-tag {
  background-color: #fdf6ec;
  color: #e6a23c;
  border: 1px solid #f5dab1;
}

.few-shot-tag {
  background-color: #f0f9ff;
  color: #67c23a;
  border: 1px solid #b3e19d;
}

.example-type-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 输入输出部分 */
.example-io-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.example-io-label {
  font-size: 13px;
  font-weight: 600;
  color: #606266;
}

.example-io-content {
  padding: 12px 16px;
  background: #fafafa;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  font-size: 14px;
  color: #303133;
  line-height: 1.6;
  min-height: 40px;
}

.example-reference {
  margin-bottom: 8px;
  padding: 8px 12px;
  background: #f5f7fa;
  border-radius: 6px;
  font-size: 13px;
  color: #606266;
  border-left: 3px solid #409eff;
}

.example-reference:last-of-type {
  margin-bottom: 12px;
}

.example-task {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed #dcdfe6;
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

/* 说明部分 */
.example-description {
  margin-top: 8px;
  padding: 12px 16px;
  background: #f0f9ff;
  border: 1px solid #b3d8ff;
  border-radius: 8px;
}

.description-label {
  font-size: 13px;
  font-weight: 600;
  color: #409eff;
  margin-bottom: 6px;
}

.description-content {
  font-size: 13px;
  color: #606266;
  line-height: 1.6;
}

/* Few-Shot 内容区域 */
.fewshot-content {
  display: flex;
  flex-direction: column;
}

.fewshot-header {
  margin-bottom: 16px;
  flex-shrink: 0;
}

.fewshot-type-select {
  width: 100%;
  margin-bottom: 16px;
}

.fewshot-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.fewshot-description {
  font-size: 13px;
  color: #909399;
  margin: 0;
  line-height: 1.5;
}

.fewshot-examples {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 0;
}

.fewshot-example-card.el-card {
  position: relative;
  cursor: pointer;
  transition: all 0.3s;
  border-radius: 12px;
  border: 1px solid #ebeef5;
  padding-left: 36px;
  overflow: initial;
}

.fewshot-example-card.el-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  border-color: #409eff;
}

.fewshot-example-card.el-card.is-selected {
  border-color: #9c27b0;
  background: #f9f5ff;
  box-shadow: 0 4px 12px rgba(156, 39, 176, 0.15);
}

.fewshot-example-card.el-card :deep(.el-card__body) {
  padding: 16px;
}

.example-number {
  position: absolute;
  left: 8px;
  top: 16px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #9c27b0;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
}

.example-content-wrapper {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.example-input,
.example-output {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.example-label {
  font-size: 13px;
  color: #909399;
  font-weight: 500;
}

.example-text {
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
  word-break: break-word;
}

.example-text.code-output {
  background: #f5f7fa;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  padding: 8px;
  font-family: "Monaco", "Menlo", "Ubuntu Mono", monospace;
  font-size: 13px;
  overflow-x: auto;
}

.example-text.code-output pre {
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.check-icon {
  position: absolute;
  right: 16px;
  top: 16px;
  color: #9c27b0;
  font-size: 20px;
}

.fewshot-footer {
  display: flex;
  justify-content: space-between;
  border-top: 1px solid #ebeef5;
  flex-shrink: 0;
  padding: 12px 0 0;
}

.clear-button {
  flex: 1;
  border-color: #dcdfe6;
  color: #606266;
}

.insert-button {
  flex: 2;
  font-weight: 500;
}

.insert-button .el-icon {
  margin-right: 4px;
}

/* 自定义滚动条样式 */
.framework-list::-webkit-scrollbar,
.template-list::-webkit-scrollbar,
.fewshot-examples::-webkit-scrollbar,
.examples-section::-webkit-scrollbar,
.example-types-container::-webkit-scrollbar {
  width: 6px;
}

.framework-list::-webkit-scrollbar-track,
.template-list::-webkit-scrollbar-track,
.fewshot-examples::-webkit-scrollbar-track,
.examples-section::-webkit-scrollbar-track,
.example-types-container::-webkit-scrollbar-track {
  background: #f5f7fa;
  border-radius: 3px;
}

.framework-list::-webkit-scrollbar-thumb,
.template-list::-webkit-scrollbar-thumb,
.fewshot-examples::-webkit-scrollbar-thumb,
.examples-section::-webkit-scrollbar-thumb,
.example-types-container::-webkit-scrollbar-thumb {
  background: #dcdfe6;
  border-radius: 3px;
}

.framework-list::-webkit-scrollbar-thumb:hover,
.template-list::-webkit-scrollbar-thumb:hover,
.fewshot-examples::-webkit-scrollbar-thumb:hover,
.examples-section::-webkit-scrollbar-thumb:hover,
.example-types-container::-webkit-scrollbar-thumb:hover {
  background: #c0c4cc;
}

/* 添加示例弹层样式 */
.add-example-dialog :deep(.el-dialog) {
  border-radius: 12px;
  overflow: hidden;
}

.add-example-dialog :deep(.el-dialog__header) {
  padding: 20px 24px;
  background: linear-gradient(135deg, #f0f7ff 0%, #fafcff 100%);
  border-bottom: 1px solid #ebeef5;
}

.add-example-dialog :deep(.el-dialog__title) {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.add-example-dialog :deep(.el-dialog__headerbtn) {
  top: 20px;
  right: 24px;
}

.add-example-dialog :deep(.el-dialog__headerbtn .el-dialog__close) {
  color: #909399;
  font-size: 18px;
}

.add-example-dialog :deep(.el-dialog__headerbtn .el-dialog__close:hover) {
  color: #303133;
}

.add-example-dialog :deep(.el-dialog__body) {
  padding: 24px;
  background: #ffffff;
}

.add-example-dialog :deep(.el-dialog__footer) {
  padding: 16px 24px;
  border-top: 1px solid #ebeef5;
  background: #fafafa;
}

.add-example-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.type-radio-group {
  display: flex;
  gap: 24px;
}

.type-radio-group :deep(.el-radio) {
  margin-right: 0;
}

.type-radio-group :deep(.el-radio__label) {
  font-size: 14px;
  color: #606266;
  padding-left: 8px;
}

.type-radio-group :deep(.el-radio__input.is-checked .el-radio__inner) {
  background-color: #409eff;
  border-color: #409eff;
}

.type-radio-group :deep(.el-radio__input.is-checked + .el-radio__label) {
  color: #409eff;
  font-weight: 500;
}

.form-textarea :deep(.el-textarea__inner) {
  border-radius: 6px;
  border: 1px solid #dcdfe6;
  font-size: 14px;
  color: #303133;
  background-color: #ffffff;
  transition: all 0.3s;
}

.form-textarea :deep(.el-textarea__inner:hover) {
  border-color: #c0c4cc;
}

.form-textarea :deep(.el-textarea__inner:focus) {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

.form-textarea :deep(.el-textarea__inner::placeholder) {
  color: #c0c4cc;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.dialog-footer .el-button {
  padding: 10px 20px;
  font-size: 14px;
  border-radius: 6px;
}

.dialog-footer .el-button--default {
  background-color: #ffffff;
  border-color: #dcdfe6;
  color: #606266;
}

.dialog-footer .el-button--default:hover {
  background-color: #f5f7fa;
  border-color: #c0c4cc;
  color: #303133;
}

.dialog-footer .el-button--primary {
  background-color: #409eff;
  border-color: #409eff;
  color: #ffffff;
}

.dialog-footer .el-button--primary:hover {
  background-color: #66b1ff;
  border-color: #66b1ff;
}
</style>
