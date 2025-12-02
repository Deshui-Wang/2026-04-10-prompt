import axios from "axios";
import { ElMessage } from "element-plus";
import router from "@/router";
import qs from 'qs';
import { useAuthStore } from '@/stores/auth';

const list = [
  'api-sys/oauth/token',
  'api-oauth/v1/oauth/v2/oauth/token',
  'api-oauth/oauth/token'
] // 不需要token的接口

let request = (url, params = {}, opts = {}, header = {}, http) => {
  let headers = {
    ...header
  };
  let lang = sessionStorage.getItem("language");
  let language = lang && (lang == "en-US" || lang == "en_US") ? "en-US" : "zh-CN";
  const token = sessionStorage.getItem("Authorization");
  if (token && !list.includes(url) && !http && !String(url).startsWith("http")) {
    headers = { ...headers, authorization: "bearer " + token, language };
  }

  let BASE_API = import.meta.env.VITE_APP_YCYT_API
  let request_path = String(url).startsWith("http") ? url : (http ? http + url : BASE_API + url)

  let param = {
    url: request_path,
    method: opts.method || "get",
    responseType: opts.responseType || "json",
    headers: headers,
    params: {}
  };
  if(opts.contentType === 'getQs') {
    // 参数需要qs处理的get请求
    param = Object.assign(param,{paramsSerializer: params => {
      return qs.stringify(params, { indices: false })
    }})
  }
  if (param.method.toLowerCase() === "post" && opts.contentType) {
    param.headers["Content-Type"] = opts.contentType;
    param.data = params;
  } else if (
    (param.method.toLowerCase() === "post" && !opts.contentType) ||
    param.method.toLowerCase() === "put"
  ) {
    param.data = params;
  } else if(param.method.toLowerCase() === "delete" && opts.contentType) {
    param.data = params;
  } else {
    param.params = Object.assign(param.params, params);
  }

  return axios.request(param)
    .then((res) => {
      let needStatus = true
      if(url.includes('documents/status_counts')){
        needStatus = false
      }
      if (res && res.data ) {
        if(needStatus && res.status === 200){
          return Promise.resolve(res.data);
        }else if(!needStatus){
          return Promise.resolve(res);
        }
        
      }
    })
    .catch((e) => {
      console.error(e)
    });
};

// 响应拦截器
axios.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      switch (error.response.status) {
        case 400:
          if (error.response?.data?.msg) {
            ElMessage.error(error.response.data.msg)
            break
          }
          ElMessage.error("请求错误(400)");
          break;
        case 401:
          window.parent.postMessage({ type: 'tokenExpired' }, '*');
          const authStore = useAuthStore();
          authStore.setLoginDialogVisible(true);
          authStore.token = null;
          authStore.userInfo = null;
          sessionStorage.removeItem('Authorization')
          router.push('/promptSquare').catch(() => { window.location.reload(); });
          // localStorage.clear();
          // sessionStorage.clear();
          ElMessage.error({
            showClose: true,
            grouping: true,
            message: "登录已过期，请重新登录",
          });
          break;
        case 403:
          ElMessage.error({ showClose: true, message: "拒绝访问(403)" });
          break;
        case 404:
          ElMessage.error({ showClose: true, message: "请求出错(404)" });
          break;
        case 408:
          ElMessage.error({ showClose: true, message: "请求超时(408)" });
          break;
        case 500:
          ElMessage.error({ showClose: true, message: "服务器错误(500)" });
          break;
        case 501:
          ElMessage.error({ showClose: true, message: "服务未实现(501)" });
          break;
        case 502:
          ElMessage.error({ showClose: true, message: "网络错误(502)" });
          break;
        case 503:
          ElMessage.error({ showClose: true, message: "服务不可用(503)" });
          break;
        case 504:
          ElMessage.error({ showClose: true, message: "网络超时(504)" });
          break;
        case 505:
          ElMessage.error({ showClose: true, message: "HTTP版本不受支持(505)" });
          break;
        default:
          ElMessage.error({ showClose: true, message: `连接出错(${error.response.status})!` });
      }
    }
    return Promise.reject(error);
  }
);

export default request;