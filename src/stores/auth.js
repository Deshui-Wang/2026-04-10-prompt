import { defineStore } from 'pinia';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: null,
    user: null,
    loading: false
  }),
  getters: {
    isAuthenticated: (state) => Boolean(state.token)
  },
  actions: {
    async login(payload) {
      this.loading = true;
      try {
        // TODO: replace with real API
        this.token = 'mock-token';
        this.user = {
          id: 'u_001',
          name: payload.username,
          roles: ['student']
        };
      } finally {
        this.loading = false;
      }
    },
    logout() {
      this.token = null;
      this.user = null;
    }
  }
});
