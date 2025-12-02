
import request from "@/utils/axios";


// 广场 -- 获取分类
export const queryCategories = (params) => {
  return request(
    "/api-ai/ai-prompt-square/query-prompt-classification",
    params,
    {
      method: "get",
    }
  );
}

// 广场 -- 获取模板
export const queryTemplates = (params) => {
  return request(
    "/api-ai/ai-prompt-square/query-prompt-page",
    params,
    {
      method: "post",
    }
  );
}

// 工作台 -- 新增or更新
export const aiPromptAssetSave = (params) => {
  return request(
    "/api-ai/aiPromptAsset/save",
    params,
    {
      method: "post",
    }
  );
}

// 工作台 -- 获取历史版本
export const aiPromptAssetqueryHistory = (params) => {
  return request(
    "/api-ai/aiPromptAsset/queryHistory",
    params,
    {
      method: "post",
    }
  );
}

// 资产库 -- 列表
export const aiPromptAssetList = (params) => {
  return request(
    "/api-ai/aiPromptAsset/list",
    params,
    {
      method: "post",
    }
  );
}

// 资产库 -- 保存到资产库
export const aiPromptAssetSaveAsset = (params) => {
  return request(
    "/api-ai/aiPromptAsset/saveAsset",
    params,
    {
      method: "post",
    }
  );
}

// 资产库 -- 删除
export const aiPromptAssetDel = (params) => {
  return request(
    "/api-ai/aiPromptAsset/delete",
    params,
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
