<template>
  <div class="model_select_wrap" :style="wrapStyle">
    <el-popover placement="bottom" :width="400" trigger="click" v-model:visible="visible" @show="onOpen">
      <template #reference>
        <div class="model_select_box">
          <img v-if="displayImg" :src="displayImg" alt="">
          <div class="model_info">
            <div class="name">{{ displayName }}</div>
            <div class="desc">{{ displayDesc }}</div>
          </div>
          <el-icon color="#999"><ArrowDownBold /></el-icon>
        </div>
      </template>

      <div class="model_select_list">
        <div
          v-for="(item, index) in moduleList"
          :key="`model_${index}`"
          :class="['model_item', { 'is-selected': isSelected(item) }]"
          @click="handleItemClick(item)"
        >
          <img :src="iconMap[item]" alt="">
          <div class="model_info">
            <div class="name">{{ item }}</div>
            <div class="desc">{{ metaMap[item].desc }}</div>
          </div>
        </div>
      </div>

      <div v-if="props.multiple" class="model_select_footer">
        <el-button size="small" @click="cancelSelection">取消</el-button>
        <el-button type="primary" size="small" @click="confirmSelection">确认（{{ selected.length }}{{ props.limit > 0 ? '/' + props.limit : '' }}）</el-button>
      </div>
    </el-popover>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { iconMap, metaMap } from '@/constants/model';
import { ArrowDownBold } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

const props = defineProps({
  // 单选时接收 string，多选时接收 array
  modelValue: {
    type: [String, Array],
    required: false,
    default: () => 'qwen-max-latest'
  },
  // 是否多选
  multiple: {
    type: Boolean,
    required: false,
    default: false
  },
  // 根容器宽度，支持数字（视为 px）或字符串（如 '320px'）
  width: {
    type: [Number, String],
    required: false,
    default: 300
  },
  // 多选时的最大可选数量，0 或不传表示不限制
  limit: {
    type: Number,
    required: false,
    default: 0
  }
});

const emit = defineEmits(['update:modelValue']);

// 可选模型列表（可按需扩展）
const moduleList = ref([
  'qwen-max-latest',
  'deepseek-chat',
  'dubao-1.5-pro-256k',
  'gpt-5',
  'claude-sonnet-4.5',
  'gemini-2.5-pro',
  'grok-4'
]);
const visible = ref(false);

// 本地选中状态：多选为数组，单选为字符串
const selected = ref(props.multiple ? (Array.isArray(props.modelValue) ? [...props.modelValue] : []) : (typeof props.modelValue === 'string' ? props.modelValue : ''));

// 初始化时同步 props
onMounted(() => {
  if (props.multiple) {
    selected.value = Array.isArray(props.modelValue) ? [...props.modelValue] : [];
  } else {
    selected.value = typeof props.modelValue === 'string' ? props.modelValue : '';
  }
});

// 当外部 modelValue 发生变化时同步本地状态
watch(() => props.modelValue, (nv) => {
  if (props.multiple) selected.value = Array.isArray(nv) ? [...nv] : [];
  else selected.value = typeof nv === 'string' ? nv : '';
});

// 判断是否已选中
const isSelected = (item) => {
  if (props.multiple) return selected.value.includes(item);
  return selected.value === item;
};

// 计算根容器样式，支持数字则添加 px
const wrapStyle = computed(() => {
  const w = props.width;
  return { width: typeof w === 'number' ? `${w}px` : (w || '') };
});

// 显示用图片/名称/描述
const displayImg = computed(() => {
  if (props.multiple) return (selected.value && selected.value.length) ? iconMap[selected.value[0]] : iconMap[props.modelValue];
  const val = typeof props.modelValue === 'string' ? props.modelValue : '';
  return iconMap[val] || '';
});

const displayName = computed(() => {
  if (props.multiple) {
    if (!selected.value || selected.value.length === 0) return '未选择模型';
    return selected.value.length > 1 ? `${selected.value[0]} 等 ${selected.value.length} 个` : selected.value[0];
  }
  const val = typeof props.modelValue === 'string' ? props.modelValue : '';
  return val || '';
});

const displayDesc = computed(() => {
  if (props.multiple) {
    if (!selected.value || selected.value.length === 0) return '请选择（可多选）';
    return metaMap[selected.value[0]]?.desc || '';
  }
  const val = typeof props.modelValue === 'string' ? props.modelValue : '';
  return metaMap[val]?.desc || '';
});

// 暂存选中项用于多选确认/取消
const tempSelected = ref([]);

// 标记是否为确认导致的关闭，避免触发取消逻辑
const confirmed = ref(false);

// 打开弹窗时同步临时选中
const onOpen = () => {
  tempSelected.value = props.multiple ? (Array.isArray(props.modelValue) ? [...props.modelValue] : []) : (typeof props.modelValue === 'string' ? props.modelValue : '');
  // 当进入多选模式时，使用 tempSelected 做临时操作
  if (props.multiple) selected.value = Array.isArray(tempSelected.value) ? [...tempSelected.value] : [];
};

// 点击项处理：多选时只切换本地临时状态，不立即 emit；单选立即 emit
const handleItemClick = (item) => {
  if (props.multiple) {
    const idx = selected.value.indexOf(item);
    if (idx === -1) {
      // 检查限制
      if (props.limit && props.limit > 0 && selected.value.length >= props.limit) {
        ElMessage.warning(`最多可选择 ${props.limit} 个模型`);
        return;
      }
      selected.value.push(item);
    } else {
      selected.value.splice(idx, 1);
    }
    // 多选模式不立即 emit，等待用户确认
  } else {
    emit('update:modelValue', item);
    selected.value = item;
    visible.value = false;
  }
};

// 确认多选，emit 给父组件
const confirmSelection = () => {
  confirmed.value = true;
  emit('update:modelValue', Array.isArray(selected.value) ? [...selected.value] : []);
  visible.value = false;
};

// 取消多选，恢复为打开前的临时值
const cancelSelection = () => {
  if (props.multiple) {
    selected.value = Array.isArray(tempSelected.value) ? [...tempSelected.value] : [];
  }
  visible.value = false;
};

// 监听弹窗显隐：弹窗关闭且非通过确认关闭时，触发取消恢复
watch(visible, (val) => {
  if (!val) {
    if (props.multiple && !confirmed.value) {
      cancelSelection();
    }
    confirmed.value = false;
  }
});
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
    &.is-selected{
      background: rgba(155,103,240,0.12);
      border-radius: 20px;
      box-shadow: inset 0 0 0 1px rgba(155,103,240,0.15);
    }
  }
}
.model_select_footer{
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 8px 12px;
  border-top: 1px solid rgba(0,0,0,0.04);
  background: #fff;
}
</style>