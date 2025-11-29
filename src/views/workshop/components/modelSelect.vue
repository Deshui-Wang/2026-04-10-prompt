<template>
  <div class="model_select_wrap">
    <el-popover placement="bottom" :width="400" trigger="click" v-model:visible="visible">
      <template #reference>
        <div class="model_select_box">
          <img :src="iconMap[modelValue]" alt="">
          <div class="model_info">
            <div class="name">{{ modelValue }}</div>
            <div class="desc">{{ metaMap[modelValue].desc }}</div>
          </div>
          <el-icon color="#999"><ArrowDownBold /></el-icon>
        </div>
      </template>
      <div class="model_select_list">
        <div v-for="(item, index) in moduleList" :key="`model_${index}`" class="model_item" @click="handleItemClick(item)">
          <img :src="iconMap[item]" alt="">
          <div class="model_info">
            <div class="name">{{ item }}</div>
            <div class="desc">{{ metaMap[item].desc }}</div>
          </div>
        </div>
      </div>
    </el-popover>
  </div>
</template>
<script setup>
import { ref, computed, onMounted } from "vue";
import { iconMap, metaMap } from '@/constants/model';

const props = defineProps({
  modelValue: {
    type: String,
    required: false,
    default: 'qwen-max-latest'
  }
});

const emit = defineEmits(['update:modelValue']);

const moduleList = ref(['qwen-max-latest', 'deepseek-chat', 'dubao-1.5-pro-256k', 'gpt-5', 'claude-sonnet-4.5', 'gemini-2.5-pro', 'grok-4']);
const visible = ref(false);

const handleItemClick = (item) => {
  emit('update:modelValue', item);
  visible.value = false;
}


</script>

<style lang="scss" scoped>
.model_select_wrap{
  background: rgba(195, 182, 255, 0.2);
  width: 300px;
  height: 40px;
  border-radius: 20px;
  border: 1px solid #ccc;
}
.model_select_box{
  display: flex;
  align-items: center;
  padding: 0 12px;
  cursor: pointer;
  img{
    width: 20px;
    height: 20px;
    margin-right: 8px;
  }
  .model_info{
    flex: 1;
    min-width: 0;
    .name{
      font-size: 12px;
      font-weight: 600;
      color: #333;
    }
    .desc{
      font-size: 10px;
      color: #666;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}
.model_select_list{
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
  .model_item{
    display: flex;
    align-items: center;
    height: 48px;
    padding: 0 12px;
    cursor: pointer;
    img{
      width: 20px;
      height: 20px;
      margin-right: 8px;
    }
    .model_info{
      flex: 1;
      min-width: 0;
      .name{
        font-size: 14px;
        font-weight: 600;
        color: #333;
      }
      .desc{
        font-size: 12px;
        color: #666;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
    &:hover{
      background: rgba($color: #9b67f0, $alpha: 0.2);
      border-radius: 20px;
    }
  }
}
</style>