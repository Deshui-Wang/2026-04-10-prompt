import { createPinia } from "pinia"
// 引入pinia持久化存储插件
// import persistedState from 'pinia-plugin-persistedstate'; // 引入插件
import { createPersistedState } from 'pinia-plugin-persistedstate';

const pinia = createPinia()
// pinia.use(persistedState)
pinia.use(createPersistedState({
  storage: sessionStorage  // sessionStorage或localStorage
}));
export default pinia
