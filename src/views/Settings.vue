<template>
  <div class="page-container">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card>
          <el-menu :default-active="activeTab" @select="handleTabChange">
            <el-menu-item index="profile">
              <el-icon><User /></el-icon>
              <span>个人信息</span>
            </el-menu-item>
            <el-menu-item index="account">
              <el-icon><Lock /></el-icon>
              <span>账号安全</span>
            </el-menu-item>
            <el-menu-item index="api">
              <el-icon><Key /></el-icon>
              <span>API配置</span>
            </el-menu-item>
            <el-menu-item index="notification">
              <el-icon><Bell /></el-icon>
              <span>通知设置</span>
            </el-menu-item>
          </el-menu>
        </el-card>
      </el-col>

      <el-col :span="18">
        <!-- 个人信息 -->
        <el-card v-show="activeTab === 'profile'">
          <template #header>
            <span>个人信息</span>
          </template>
          <el-form :model="profileForm" label-width="100px" style="max-width: 600px">
            <el-form-item label="头像">
              <el-avatar :size="80" :src="profileForm.avatar" />
            </el-form-item>
            <el-form-item label="用户名">
              <el-input v-model="profileForm.username" disabled />
            </el-form-item>
            <el-form-item label="昵称">
              <el-input v-model="profileForm.nickname" />
            </el-form-item>
            <el-form-item label="邮箱">
              <el-input v-model="profileForm.email" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSaveProfile">保存修改</el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <!-- 账号安全 -->
        <el-card v-show="activeTab === 'account'">
          <template #header>
            <span>账号安全</span>
          </template>
          <el-form label-width="120px" style="max-width: 600px">
            <el-form-item label="修改密码">
              <el-button type="primary">修改密码</el-button>
            </el-form-item>
            <el-form-item label="两步验证">
              <el-switch v-model="securitySettings.twoFactor" />
            </el-form-item>
          </el-form>
        </el-card>

        <!-- API配置 -->
        <el-card v-show="activeTab === 'api'">
          <template #header>
            <span>API配置</span>
          </template>
          <el-table :data="apiKeys" style="width: 100%">
            <el-table-column prop="name" label="名称" />
            <el-table-column prop="provider" label="服务商" />
            <el-table-column prop="createTime" label="创建时间" />
          </el-table>
        </el-card>

        <!-- 通知设置 -->
        <el-card v-show="activeTab === 'notification'">
          <template #header>
            <span>通知设置</span>
          </template>
          <el-form label-width="150px" style="max-width: 600px">
            <el-form-item label="邮件通知">
              <el-switch v-model="notificationSettings.email" />
            </el-form-item>
            <el-form-item label="系统消息">
              <el-switch v-model="notificationSettings.system" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSaveNotification">保存设置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

const activeTab = ref('profile')

const profileForm = ref({
  username: 'admin',
  nickname: '管理员',
  email: 'admin@promptstudio.com',
  avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png'
})

const securitySettings = ref({
  twoFactor: false,
  loginNotify: true
})

const apiKeys = ref([
  { id: 1, name: 'OpenAI', provider: 'OpenAI', createTime: '2024-01-15' }
])

const notificationSettings = ref({
  email: true,
  system: true
})

const handleTabChange = (index) => {
  activeTab.value = index
}

const handleSaveProfile = () => {
  ElMessage.success('保存成功')
}

const handleSaveNotification = () => {
  ElMessage.success('保存成功')
}
</script>

<style scoped lang="scss">
.avatar-uploader {
  cursor: pointer;
}
</style>
