<template>
  <div class="dialogue-content">
    <div class="scenarios-grid">
      <div
        v-for="(scenario, index) in dialogueScenarios"
        :key="index"
        class="scenario-card"
        @click="handleSelectScenario(scenario)"
      >
        <div class="scenario-header">
          <div class="scenario-number">{{ index + 1 }}</div>
          <h4 class="scenario-title">{{ scenario.title }}</h4>
        </div>
        <p class="scenario-description">{{ scenario.description }}</p>
        <div class="scenario-example">
          <p class="example-label">{{ scenario.exampleTitle }}</p>
          <div class="dialogue-rounds">
            <div
              v-for="(round, rIndex) in scenario.rounds"
              :key="rIndex"
              class="dialogue-round"
            >
              <div class="round-label user-round">{{ round.user.label }}</div>
              <p class="round-content">{{ round.user.content }}</p>
              <div class="round-label ai-round">{{ round.ai.label }}</div>
              <p class="round-content">{{ round.ai.content }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";

const emit = defineEmits(["select-scenario"]);

const dialogueScenarios = [
  {
    title: "信息补充与澄清",
    description: "这是最基本也是最常见的情况。当用户的初始请求信息不足或模糊时，AI会主动提问，以获得更精确的信息，从而提供更好的答案。",
    exampleTitle: "举例：计划旅行",
    rounds: [
      { user: { label: "用户第一轮：", content: '"我想去北京玩。"' }, ai: { label: "AI第一轮：", content: '"很棒的选择！北京有很多可玩的地方。为了给您更合适的建议，能告诉我您的旅行预算大概是多少吗？"' } },
      { user: { label: "用户第二轮：", content: '"预算中等，大概5000元。"' }, ai: { label: "AI第二轮：", content: '"好的。那您的旅行时间是几天呢？这样我可以帮您规划路线。"' } },
      { user: { label: "用户第三轮：", content: '"三天左右。"' }, ai: { label: "AI第三轮：", content: '"收到。基于您的中等预算和三天时间，我为您推荐一个涵盖故宫、天坛和颐和园的经典路线..."' } }
    ]
  },
  {
    title: "逐步深入与细化",
    description: "用户在一个大主题下，不断提出更具体、更深入的问题，AI需要根据之前的对话上下文来理解当前问题的焦点。",
    exampleTitle: "举例：学习一个复杂概念",
    rounds: [
      { user: { label: "用户第一轮：", content: '"请解释一下什么是\'机器学习\'。"' }, ai: { label: "AI第一轮：", content: "（给出机器学习的定义、基本概念和主要分类）" } },
      { user: { label: "用户第二轮：", content: '"你刚才提到了\'监督学习\'，能再详细讲讲它和\'无监督学习\'的主要区别吗？"' }, ai: { label: "AI第二轮：", content: "（基于第一轮已建立的基础，直接对比两者，无需重复定义机器学习本身）" } },
      { user: { label: "用户第三轮：", content: '"很好。那么，在监督学习中，常用的算法有哪些？请举例说明。"' }, ai: { label: "AI第三轮：", content: "（列举线性回归、决策树等算法，并给出简单例子）" } }
    ]
  },
  {
    title: "任务导向与状态跟踪",
    description: "在这种对话中，AI需要完成一个具体任务（如订餐、订票），并时刻记住用户提供的各项参数，形成一个对话状态。",
    exampleTitle: "举例：预订餐厅",
    rounds: [
      { user: { label: "用户第一轮：", content: '"我要预订一家餐厅。"' }, ai: { label: "AI第一轮：", content: '"好的。请问预订日期是哪天？"' } },
      { user: { label: "用户第二轮：", content: '"本周五晚上。"' }, ai: { label: "AI第二轮：", content: '"好的，本周五晚上。用餐人数是几位？"' } },
      { user: { label: "用户第三轮：", content: '"5个人。"' }, ai: { label: "AI第三轮：", content: '"5位。对菜系有偏好吗？比如中餐、西餐或日料？"' } },
      { user: { label: "用户第四轮：", content: '"意大利菜吧。"' }, ai: { label: "AI第四轮：", content: '"为您找到几家本周五晚有位置的意大利餐厅，分别是A、B、C，您看需要我为您详细介绍哪一家？"' } }
    ]
  },
  {
    title: "上下文指代与省略",
    description: "用户在使用代词（它、这个、那里）或省略句时，AI能正确理解所指代的对象。",
    exampleTitle: "举例：讨论一部电影",
    rounds: [
      { user: { label: "用户第一轮：", content: '"你看过《星际穿越》吗？"' }, ai: { label: "AI第一轮：", content: '"是的，我看过。这是一部关于太空探索和亲情的科幻电影。"' } },
      { user: { label: "用户第二轮：", content: '"它的导演是谁？"（这里的"它"指代《星际穿越》）' }, ai: { label: "AI第二轮：", content: '"这部电影的导演是克里斯托弗·诺兰。"' } },
      { user: { label: "用户第三轮：", content: '"他还导过什么？"（这里的"他"指代上句中的诺兰）' }, ai: { label: "AI第三轮：", content: '"克里斯托弗·诺兰还执导了《盗梦空间》、《信条》、《蝙蝠侠：黑暗骑士》三部曲等。"' } }
    ]
  },
  {
    title: "话题的切换与回归",
    description: "对话可以自然地从一个话题跳转到另一个话题，有时还会再跳回来。",
    exampleTitle: "举例：闲聊",
    rounds: [
      { user: { label: "用户第一轮：", content: '"今天天气真好。"' }, ai: { label: "AI第一轮：", content: '"是啊，适合出去散步或者运动一下。"' } },
      { user: { label: "用户第二轮：", content: '"说到运动，你觉得跑步和游泳哪个更好？"（话题切换：从天气切换到运动比较）' }, ai: { label: "AI第二轮：", content: "（比较跑步和游泳的优劣）" } },
      { user: { label: "用户第三轮：", content: '"不过话说回来，这么好的天气，如果不去公园野餐就太可惜了。"（话题回归：部分回归到第一轮好天气的背景下，但提出了新活动野餐）' }, ai: { label: "AI第三轮：", content: '"好主意！野餐确实很适合今天这样的天气。您需要我推荐一些野餐食谱吗？"' } }
    ]
  },
  {
    title: "自我修正与迭代",
    description: "用户或AI可以在后续对话中纠正之前提到的错误信息或更新需求。",
    exampleTitle: "举例：写一首诗",
    rounds: [
      { user: { label: "用户第一轮：", content: '"帮我写一首关于月亮的诗，要悲伤一点的。"' }, ai: { label: "AI第一轮：", content: "（生成一首悲伤的关于月亮的诗）" } },
      { user: { label: "用户第二轮：", content: '"写得不错，但我不想要悲伤的了，改成欢快的吧，并且加入兔子的意象。"' }, ai: { label: "AI第二轮：", content: "（理解用户修正了情感要求，并新增了兔子意象，生成一首新的欢快的、包含兔子的月亮诗）" } }
    ]
  }
];

const handleSelectScenario = (scenario) => {
  emit("select-scenario", scenario);
};
</script>

<style scoped>
.dialogue-content {
  height: 100%;
  overflow-y: auto;
  padding: 16px;
}

.scenarios-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
}

.scenario-card {
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s;
}

.scenario-card:hover {
  border-color: #409eff;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.15);
  transform: translateY(-2px);
}

.scenario-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.scenario-number {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 600;
  flex-shrink: 0;
}

.scenario-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.scenario-description {
  margin: 0 0 16px;
  font-size: 13px;
  line-height: 1.6;
  color: #606266;
}

.scenario-example {
  background: #f9fbff;
  border-radius: 8px;
  padding: 12px;
  border: 1px solid #e4e7ed;
}

.example-label {
  margin: 0 0 12px;
  font-size: 13px;
  font-weight: 600;
  color: #409eff;
}

.dialogue-rounds {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.dialogue-round {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.round-label {
  font-size: 12px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 4px;
  display: inline-block;
  width: fit-content;
}

.user-round {
  background: #e7f4ff;
  color: #1890ff;
}

.ai-round {
  background: #f0f5ff;
  color: #5c7cfa;
}

.round-content {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  color: #303133;
  padding-left: 8px;
}

/* 滚动条样式 */
.dialogue-content::-webkit-scrollbar {
  width: 6px;
}

.dialogue-content::-webkit-scrollbar-track {
  background: #f5f7fa;
  border-radius: 3px;
}

.dialogue-content::-webkit-scrollbar-thumb {
  background: #dcdfe6;
  border-radius: 3px;
}

.dialogue-content::-webkit-scrollbar-thumb:hover {
  background: #c0c4cc;
}
</style>
