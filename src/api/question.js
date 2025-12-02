
import request from "@/utils/axios";


// 题库 -- 新建试题
export const aiPromptQuestionSave = (params) => {
  return request(
    "/api-ai/aiPromptQuestion/save",
    params,
    {
      method: "post",
    }
  );
}

// 题库 -- 试题列表
export const aiPromptQuestionList = (params) => {
  return request(
    "/api-ai/aiPromptQuestion/list",
    params,
    {
      method: "post",
    }
  );
}

// 题库 -- 删除试题
export const aiPromptQuestionDel = (params) => {
  return request(
    "/api-ai/aiPromptQuestion/delete",
    params,
    {
      method: "post",
    }
  );
}

// 题库 -- 随机获取试题
export const getRandomQuestion = (params) => {
  return request(
    "/api-ai/aiPromptQuestion/getRandomQuestion",
    params,
    {
      method: "post",
    }
  );
}

// 题库 -- 根据ID获取试题
export const aiPromptQuestionById = (id) => {
  return request(
    `/api-ai/aiPromptQuestion/${id}`,
    {},
    {
      method: "get",
    }
  );
}

// 训练 -- 获取平均分
export const aiPromptTrainGetAvgScore = (params) => {
  return request(
    "/api-ai/aiPromptTrain/getAvgScore",
    params,
    {
      method: "post",
    }
  );
}

// 训练 -- 获取平均分
export const aiPromptTrainPromptTrainList = (params) => {
  return request(
    "/api-ai/aiPromptTrain/promptTrainList",
    params,
    {
      method: "post",
    }
  );
}

// 训练 -- 保存训练结果
export const aiPromptTrainSave = (params) => {
  return request(
    "/api-ai/aiPromptTrain/save",
    params,
    {
      method: "post",
    }
  );
}








