import { nextTick } from "vue";
import { fetchEventSource } from "@microsoft/fetch-event-source";
import { useAuthStore } from "@/stores/auth";

const userStore = useAuthStore();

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
        "Authorization": token ? `bearer ${token}` : undefined,
        "Accept": "*/*",
        "spaceId": userStore.spaceid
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

          let chunk = null;
          const evType = parsed?.event;
          if (evType === 'text_chunk') {
            chunk = parsed?.data?.text;
          } else if (evType === 'message') {
            chunk = parsed?.answer;
          } else {
            chunk = parsed?.data?.text || parsed?.answer || null;
          }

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

/**
 * 在 Markdown 渲染完成后滚动对比区到底部（使用两次 nextTick 更稳健）
 */
export const scrollComparisonToBottom = async () => {
  try {
    await nextTick();
    await nextTick();
    // 尝试滚动所有对比区域，确保最新内容可见
    const els = document.querySelectorAll('.markdownEditor_wrap');
    els.forEach((el) => {
      try { el.scrollTop = el.scrollHeight; } catch (e) {}
    });
  } catch (e) {
    // noop
  }
};
