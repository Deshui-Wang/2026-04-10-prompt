export default function markdownItEcharts(md) {
  // 保存原始的 fence 渲染器
  const defaultFenceRender = md.renderer.rules.fence || function(tokens, idx, options, env, self) {
    return self.renderToken(tokens, idx, options);
  };

  // 重写 fence 规则
  md.renderer.rules.fence = function(tokens, idx, options, env, self) {
    const token = tokens[idx];
    const code = token.content.trim();
    if (token.info.trim() === 'echarts') {
      try {
        // 验证 JSON 格式
        JSON.parse(code);
        
        return `<div class="echarts-container" data-options='${encodeURIComponent(code)}'></div>`;
      } catch (e) {
        return `<pre class="error">Invalid ECharts JSON: ${e.message}</pre>`;
      }
    }

    // 对于非 echarts 代码块，使用默认渲染
    return defaultFenceRender(tokens, idx, options, env, self);
  };
} 