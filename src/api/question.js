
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

