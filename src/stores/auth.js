import { defineStore } from 'pinia';
import { authApi } from '@/api';
import router from '@/router';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: null,
    loading: false,
    userInfo: null,
    spaceid: null,
    isHideUser: false,
    isLoginDialogVisible: false,
    iframeMessage: null,
  }),
  getters: {
    isAuthenticated: (state) => Boolean(state.token)
  },
  actions: {
    // 获取团队列表
    async getTeamList () {
      const result = await authApi.getTeamListApi({ sourceId: '' })
      const teamList = result?.data || []
      if (teamList.length) {
        //默认取第一个团队
        this.spaceid = teamList[0].id
      } else {
        console.error('用户无团队')
      }
      return result
    },
    // 获取用户信息
    async getUserInfo (jumpObj) {
      const result = await authApi.getYcytUserInfo();
      this.userInfo = result.data;
      this.isLoginDialogVisible = false;
      console.log('用户信息', jumpObj);
      this.getTeamList();

      if(this.iframeMessage){
        return;
      }
      
      // 携带url跳转--取url之后的所有参数
      const fullUrl = window.location.href;

      // 没有携带url参数，则跳转首页
      if (!jumpObj.url) {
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
    // 存token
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
    // 退出登录
    async logout () {
      await authApi.ycytLogout().then(() => {
        sessionStorage.removeItem('Authorization')
        this.token = null;
        this.userInfo = null;
        this.spaceid = null;
        this.isLoginDialogVisible = true;
        // 跳转到登录页或刷新
        router.push('/').catch(() => { window.location.reload(); });
      }).catch(() => {});
    },
    // 设置登录弹窗显示隐藏
    setLoginDialogVisible(visible) {
      this.isLoginDialogVisible = visible;
    },
    // 处理来自父窗口的消息
    setTframeMeessage(data) {
      this.iframeMessage = data;
    }
  },
  persist: true
});
