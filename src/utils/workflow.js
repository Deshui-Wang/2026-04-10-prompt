import { fetchEventSource } from "@microsoft/fetch-event-source";
import { useAuthStore } from "@/stores/auth";

const userStore = useAuthStore();

// 使用示例（在 Vue 组件中）:
// import { ref } from 'vue'
// import { fetchSSE } from '@/utils/workflow'
// const btnLoading = ref(false)
// const { stop } = await fetchSSE('/api-ai/bot/sse/botSSEWorkflows', {
//   prompt: 'hello',
//   onStart: () => { console.log('started') },
//   onChunk: (chunk) => { console.log('chunk', chunk) },
//   onFinish: () => { console.log('finished') },
//   onError: (e) => { console.error(e) }
// }, btnLoading)
// // 中止调用
// stop()

/**
 * 发送 SSE 请求的通用方法
 * @param {string} url - 请求路径（不包含 base api）
 * @param {object} params - 请求体对象，可包含自定义回调：onMessage/onChunk/onStart/onFinish/onError
 * @param {Ref<boolean>} btnLoading - 传入组件的按钮 loading ref，会在请求开始/结束切换
 * @returns {{controller: AbortController, stop: Function}} 返回 control 用于中止
 */
export const fetchSSE = async (url, params = {}, btnLoading) => {
  if (btnLoading) btnLoading.value = true;
  const controller = new AbortController();
  const token = userStore?.token;
  const {
    onMessage, // 原始 onmessage 回调，接收 parsed event
    onChunk, // 接收数据片段 string
    onStart,
    onFinish,
    onError,
    ...bodyParams
  } = params || {};

  try {
    await fetchEventSource(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token ? `bearer ${token}` : undefined,
        Accept: "*/*",
      },
      body: JSON.stringify(bodyParams),
      openWhenHidden: true,
      signal: controller.signal,
      onopen(res) {
        if (res.ok && onStart) onStart(res);
      },
      onmessage(ev) {
        try {
          const parsed = ev?.data ? JSON.parse(ev.data) : null;
          if (onMessage) onMessage(parsed);

          const chunk = parsed?.data?.text;
          if (chunk && onChunk) onChunk(chunk, parsed);
        } catch (e) {
          if (onError) onError(e);
        }
      },
      onclose() {
        if (btnLoading) btnLoading.value = false;
        if (onFinish) onFinish();
        controller.abort();
      },
      onerror(err) {
        if (btnLoading) btnLoading.value = false;
        if (onError) onError(err);
        if (err && err.message === "Client error") {
          controller.abort();
        } else {
          throw err;
        }
      },
    });
  } catch (error) {
    if (btnLoading) btnLoading.value = false;
    controller.abort();
    if (onError) onError(error);
    else console.error(error);
  }

  return {
    controller,
    stop() {
      try {
        controller.abort();
      } catch (e) {
        // noop
      }
      if (btnLoading) btnLoading.value = false;
    },
  };
};