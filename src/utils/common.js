// 格式化显示时间
export const formatDisplayTime = (date) => {
  const target = typeof date === "string" ? new Date(date) : date;
  return target.toLocaleString();
}

// 过滤字段显示
export const filterFields = (val, field) => {
  const mapping = {
    classification: {
      0: '文本',
      1: '视觉',
      2: '对话',
    },
    difficulty: {
      1: '简单',
      2: '中等',
      3: '困难',
    },
  };
  return mapping[field][val] || '未知';
};





