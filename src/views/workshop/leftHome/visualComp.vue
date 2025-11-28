<template>
  <div class="tab-section">
    <!-- Tab 切换 -->
    <el-tabs v-model="activeTab">     
        <div class="framework-content">
          <el-collapse v-model="activeCollapse" accordion>
            <el-collapse-item
              v-for="category in visualCategories"
              :key="category.id"
              :name="category.id"
            >
              <template #title>
                <div class="category-title">
                  <el-icon class="category-icon" :style="{ color: category.color }">
                    <component :is="category.icon" />
                  </el-icon>
                  <span>{{ category.name }}</span>
                </div>
              </template>
              <div class="category-content">
                <div
                  v-for="(item, index) in category.items"
                  :key="index"
                  class="prompt-item"
                  @click="handleSelectPrompt(item)"
                >
                  <p class="prompt-text">{{ item.text }}</p>
                  <el-icon class="arrow-icon"><ArrowRight /></el-icon>
                </div>
              </div>
            </el-collapse-item>
          </el-collapse>
        </div>    
    </el-tabs>
  </div>
</template>

<script setup>
import { ref } from "vue";
import {
  Picture,
  VideoCamera,
  MagicStick,
  Cpu,
  Connection,
  ArrowRight,
  Camera,
  VideoPlay
} from "@element-plus/icons-vue";

const emit = defineEmits(["select-framework"]);

// Tab 状态
const activeTab = ref("framework");
const activeCollapse = ref("");

// 视觉理解分类数据
const visualCategories = [
  {
    id: "text-to-image",
    name: "文生图 (Text-to-Image)",
    icon: Picture,
    color: "#409eff",
    items: [
      { text: "生成一张赛博朋克风格的未来城市夜景，参考 {{style_ref}} 的配色，霓虹灯闪烁，飞行汽车穿梭其中。" },
      { text: "绘制一幅水墨画风格的中国山水，包含高山、流水和一叶扁舟。" },
      { text: "创建一个3D渲染的可爱卡通角色，皮克斯风格，大眼睛，毛茸茸的质感。" }
    ]
  },
  {
    id: "image-to-text",
    name: "图生文 (Image-to-Text)",
    icon: Camera,
    color: "#67c23a",
    items: [
      { text: "详细描述 {{image}} 中的主要物体、背景以及它们之间的空间关系。" },
      { text: "为这张图片写一段引人入胜的社交媒体配文，风格幽默风趣。" },
      { text: "分析这张图表中的数据趋势，并总结出关键结论。" }
    ]
  },
  {
    id: "image-to-image",
    name: "图生图 (Image-to-Image)",
    icon: MagicStick,
    color: "#e6a23c",
    items: [
      { text: "将 {{sketch}} 转换成写实风格的照片。" },
      { text: "保持构图不变，将画面风格改为梵高星空风格。" },
      { text: "根据这张室内设计图，生成不同配色方案的效果图。" }
    ]
  },
  {
    id: "image-processing",
    name: "图像处理 (Image Processing)",
    icon: Cpu,
    color: "#f56c6c",
    items: [
      { text: "移除 {{target_image}} 的背景，保留主体人物。" },
      { text: "提高这张低分辨率图片的清晰度，进行超分辨率重建。" },
      { text: "修复这张老照片中的划痕和污渍，并进行上色。" }
    ]
  },
  {
    id: "multimodal-cot",
    name: "多模态思维链 (Multimodal CoT)",
    icon: Connection,
    color: "#9c27b0",
    items: [
      { text: "逐步分析 {{math_problem}} 的解题思路，并给出最终答案。" },
      { text: "观察这张由于故障导致的机器图片，推理工可能的故障原因和排查步骤。" },
      { text: "根据这张漫画，推测接下来的故事情节发展。" }
    ]
  },
  {
    id: "text-to-video",
    name: "文生视频 (Text-to-Video)",
    icon: VideoCamera,
    color: "#00bcd4",
    items: [
      { text: "生成一段延时摄影视频，展示一朵玫瑰花从含苞待放到盛开的过程。" },
      { text: "制作一段宇航员在月球表面行走的视频，电影质感。" },
      { text: "创建一个由无人机拍摄的海岸线航拍视频，海浪拍打礁石。" }
    ]
  },
  {
    id: "video-extension",
    name: "视频扩展 (Video Extension)",
    icon: VideoPlay,
    color: "#ff9800",
    items: [
      { text: "将 {{video_clip}} 向后延长5秒，保持动作和场景的连贯性。" },
      { text: "根据视频的最后一帧，预测并生成后续的剧情发展。" },
      { text: "在视频开头添加一段平滑的引入镜头。" }
    ]
  }
];

const handleSelectPrompt = (item) => {
  emit("select-framework", {
    name: "视觉提示词",
    description: item.text,
    type: "visual-prompt"
  });
};
</script>

<style scoped>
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

.framework-content {
  height: 100%;
  overflow-y: auto;
  padding: 0 16px 16px;
}

.category-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.category-icon {
  font-size: 18px;
}

.category-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 8px 0;
}

.prompt-item {
  padding: 12px;
  background: #f5f7fa;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: all 0.2s;
}

.prompt-item:hover {
  background: #ecf5ff;
  color: #409eff;
}

.prompt-text {
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: inherit;
  flex: 1;
  margin-right: 12px;
}

.arrow-icon {
  font-size: 14px;
  color: #c0c4cc;
}

.prompt-item:hover .arrow-icon {
  color: #409eff;
}

/* 滚动条样式 */
.framework-content::-webkit-scrollbar {
  width: 6px;
}

.framework-content::-webkit-scrollbar-track {
  background: #f5f7fa;
  border-radius: 3px;
}

.framework-content::-webkit-scrollbar-thumb {
  background: #dcdfe6;
  border-radius: 3px;
}

.framework-content::-webkit-scrollbar-thumb:hover {
  background: #c0c4cc;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
  color: #909399;
  gap: 16px;
}

.empty-state p {
  margin: 0;
  font-size: 14px;
}
</style>
