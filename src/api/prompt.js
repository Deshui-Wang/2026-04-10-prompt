
import request from "@/utils/axios";

// 新增or更新
export const aiPromptTrainSave = () => {
  return request(
    "/api-ai/aiPromptTrain/save",
    {},
    {
      method: "post",
    }
  );
}







export const renameHistorySessionsApi = (params, agentId, agentCode = '') => {
  return request(`api-ai/v1/conversations/${params.id}/name`, params, {
    method: "post",
  }, {
    agentId: agentId,
    agentCode: agentCode
  });
};

export const historicalDialogueApiV2 = (agentCode, sessionId, pageNum, pageSize, params) => {
  return request(`api-ai/aiBot/listByAgentCode/${agentCode}/${sessionId}/${pageNum}/${pageSize}`, params, {
    method: "get",
  });
};

export const agentChatApi = (params) => {
  return request(`${difyUrl}/v1/chat-messages`, params, {
    method: "post",
    headers: {
      "Authorization": import.meta.env.VITE_DIFY_CHATMESSAGE,
      "Content-Type": "application/json"
    }
  });
};
