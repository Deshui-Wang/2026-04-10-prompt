import request from "@/utils/axios";

// ycyc账号登录
export const ycytAccountToken = (params) => {
  return request(
    "/api-oauth/oauth/token",
    params,
    {
      method: "post",
    },
    {
      'Authorization': 'Basic ' + window.btoa("webApp:webApp"),
      'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'
    }
  );
};
// 获取ycyc登录人信息
export const getYcytUserInfo = () => {
  return request(
    "/api-sys/sysuser/users/current",
    {},
    {
      method: "get",
    }
  );
}
// ycyc登出
export const ycytLogout = (params) => {
  return request(
    "/api-oauth/v1/oauth/oauth2/logout",
    params,
    {
      method: "post",
    }
  );
};

// 团队列表
export const getTeamListApi = (params) => {
  return request(
    "/api-ai/ai/agentTeamSpaces/list",
    params,
    {
      method: "post",
    },
  );
};
