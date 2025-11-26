<!-- 登录窗口 -->
<template>
  <div class="login_wrap w-full h-full" v-loading="loading"></div>
</template>
<script setup>
import { reactive, toRefs, onMounted } from "vue";
import { useAuthStore } from "@/stores/auth";
import { useRoute, useRouter } from "vue-router";

const authStore = useAuthStore();
const route = useRoute();

const data = reactive({
  loading: true,
});

const {
  loading,
} = toRefs(data);

onMounted(async () => {
  window.parent.postMessage({ type: "ready" }, "*");
  if(route.query.token){
    sessionStorage.setItem("Authorization", route.query.token);
    await authStore.setToken(route.query);
    window.parent.postMessage({ loading: false, type: "loaded" }, "*");
  }
});
</script>
<style lang="scss" scoped>
  .login_wrap {
    overflow: hidden;
    background: #F9FBFE;
  }
</style>