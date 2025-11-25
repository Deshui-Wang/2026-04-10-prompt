# 浅蓝色主题配置指南

## 🎨 主题概览

本项目采用统一的**浅蓝色主题**，旨在提供清新、专业、舒适的视觉体验。

## 📐 色彩系统

### 主色系
```css
--primary-color: #4A90E2         /* 主色 - 清新蓝 */
--primary-light: #6BA5E7         /* 浅主色 */
--primary-lighter: #A8C7E7       /* 更浅主色 */
--primary-lightest: #E8F2FC      /* 最浅主色 */
--primary-dark: #357ABD          /* 深主色 */
```

### 背景色系
```css
--bg-primary: #F0F7FF            /* 主背景 - 浅蓝白 */
--bg-secondary: #FAFCFF          /* 次背景 - 极浅蓝 */
--bg-tertiary: #FFFFFF           /* 三级背景 - 纯白 */
--bg-hover: #E8F4FF              /* 悬停背景 */
--bg-active: #D6EDFF             /* 激活背景 */
```

### 文字色系
```css
--text-primary: #1A1A1A          /* 主文字 */
--text-secondary: #595959        /* 次文字 */
--text-tertiary: #8C8C8C         /* 三级文字 */
--text-placeholder: #BFBFBF      /* 占位文字 */
--text-inverse: #FFFFFF          /* 反色文字 */
```

### 边框色系
```css
--border-light: #E3F0FF          /* 浅边框 */
--border-base: #B8DBFF           /* 基础边框 */
--border-dark: #91C7FF           /* 深边框 */
```

## 🌈 辅助色

```css
--success-color: #52C41A         /* 成功 - 绿色 */
--warning-color: #FAAD14         /* 警告 - 橙色 */
--error-color: #F5222D           /* 错误 - 红色 */
--info-color: #1890FF            /* 信息 - 蓝色 */
```

## 📏 设计规范

### 阴影
```css
--shadow-sm: 0 2px 8px rgba(74, 144, 226, 0.08)
--shadow-md: 0 4px 16px rgba(74, 144, 226, 0.12)
--shadow-lg: 0 8px 24px rgba(74, 144, 226, 0.16)
```

### 圆角
```css
--radius-sm: 4px                 /* 小圆角 */
--radius-md: 8px                 /* 中圆角 */
--radius-lg: 12px                /* 大圆角 */
--radius-xl: 16px                /* 超大圆角 */
```

### 间距
```css
--spacing-xs: 4px                /* 超小间距 */
--spacing-sm: 8px                /* 小间距 */
--spacing-md: 16px               /* 中间距 */
--spacing-lg: 24px               /* 大间距 */
--spacing-xl: 32px               /* 超大间距 */
```

## 🧩 组件样式

### 按钮
- **主按钮**：浅蓝色背景，白色文字
- **悬停效果**：颜色变浅
- **激活效果**：颜色变深

### 卡片
- **背景**：白色到浅蓝色渐变
- **边框**：浅蓝色边框
- **悬停**：边框加深，阴影增强
- **头部**：浅蓝色渐变背景

### 输入框
- **边框**：浅蓝色
- **聚焦**：主色边框，浅蓝色光晕
- **悬停**：边框颜色加深

### 标签页
- **默认**：灰色文字
- **悬停**：主色文字
- **激活**：主色文字，主色下划线

## 🎯 使用指南

### 1. 使用CSS变量
```css
.my-component {
  background: var(--bg-primary);
  color: var(--text-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  padding: var(--spacing-md);
  box-shadow: var(--shadow-sm);
}
```

### 2. 渐变效果
```css
.gradient-bg {
  background: linear-gradient(135deg, 
    var(--primary-lightest) 0%, 
    var(--bg-tertiary) 100%);
}
```

### 3. 卡片样式
```css
.custom-card {
  background: var(--bg-tertiary);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-light);
  box-shadow: var(--shadow-sm);
  transition: all 0.3s ease;
}

.custom-card:hover {
  box-shadow: var(--shadow-md);
  border-color: var(--border-base);
}
```

### 4. 状态徽章
```html
<span class="status-badge success">成功</span>
<span class="status-badge warning">警告</span>
<span class="status-badge error">错误</span>
```

## 📱 响应式设计

主题支持响应式设计，在不同设备上保持一致的视觉效果：

- **桌面端**：完整显示所有元素
- **平板端**：适当调整间距和字体大小
- **移动端**：简化布局，优化触摸体验

## 🔧 自定义主题

### 修改主色
如需修改主色系，编辑 `global.css` 中的颜色变量：

```css
:root {
  --primary-color: #YOUR_COLOR;      /* 修改为你的颜色 */
  --primary-light: #YOUR_LIGHT;      /* 相应调整 */
  --primary-lighter: #YOUR_LIGHTER;  /* 相应调整 */
  /* ... */
}
```

### 添加自定义变量
```css
:root {
  --custom-color: #YOUR_COLOR;
  --custom-spacing: 20px;
}
```

## 📦 文件结构

```
src/styles/
├── global.css      # 全局样式和CSS变量
└── theme.css       # 主题增强样式
```

## 🎨 设计原则

1. **一致性**：所有组件使用统一的色彩和间距
2. **清晰性**：信息层级分明，重要内容突出
3. **舒适性**：柔和的色彩，适当的留白
4. **专业性**：简洁现代的设计风格
5. **可访问性**：良好的对比度，适合长时间使用

## 🚀 最佳实践

### ✅ 推荐
- 使用CSS变量而非硬编码颜色
- 使用预定义的间距和圆角
- 保持组件间一致的视觉风格
- 利用过渡动画提升用户体验

### ❌ 避免
- 不要使用过于鲜艳的颜色
- 不要过度使用阴影效果
- 不要忽略响应式设计
- 不要硬编码样式值

## 📚 参考资源

- Element Plus 官方文档：https://element-plus.org/
- 色彩搭配工具：https://coolors.co/
- CSS变量指南：https://developer.mozilla.org/zh-CN/docs/Web/CSS/Using_CSS_custom_properties

## 💡 提示

- 所有颜色变量均支持暗色模式扩展
- 可以通过修改`:root`变量实现主题切换
- 建议使用设计工具（如Figma）预览配色方案

---

**最后更新**: 2025-11-20
**主题版本**: 1.0.0
**设计师**: AI助手
