import { defineStore } from 'pinia';
import { authApi } from '@/api';
import router from '@/router';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: null,
    user: null,
    loading: false,
    userInfo: null,
    isHideUser: false,
    isLoginDialogVisible: false,
  }),
  getters: {
    isAuthenticated: (state) => Boolean(state.token)
  },
  actions: {
    // 获取用户信息
    async getUserInfo (jumpObj) {
      const result = await authApi.getYcytUserInfo();
      this.userInfo = result.data;
      this.isLoginDialogVisible = false;
      console.log('用户信息', jumpObj);
      
      // 携带url跳转--取url之后的所有参数
      const fullUrl = window.location.href;

      // 没有携带url参数，则跳转首页
      if (!jumpObj.url){
        router.push({ path: '/home' });
        return;
      }

      let url = jumpObj.url;

      // 获取url参数在原始URL中的位置
      const urlParamIndex = fullUrl.indexOf('url=');
      if (urlParamIndex === -1) return false;

      // 提取url参数之后的部分
      const afterUrl = fullUrl.slice(urlParamIndex);
      const paramsStart = afterUrl.indexOf('&') + 1;

      // 解析url后的所有参数
      let queryObj = {};
      if (paramsStart > 0) {
        const paramsStr = afterUrl.slice(paramsStart);
        const params = new URLSearchParams(paramsStr);
        for (const [key, value] of params) {
          queryObj[key] = value;
        }
      }

      // 权限菜单内正常跳转
      router.push({
        path: url,
        query: queryObj
      });
    },
    async setToken(query) {
      this.loading = true;
      try {
        this.token = query.token || null;
        if(query.isHideUser) {
          this.isHideUser = true;
        }else{
          this.isHideUser = false;
        }
        console.log('登录状态', query);
        this.getUserInfo(query);
      } finally {
        this.loading = false;
      }
    },
    logout() {
      this.token = null;
      this.user = null;
    },
    setLoginDialogVisible(visible) {
      this.isLoginDialogVisible = visible;
    }
  }
});
