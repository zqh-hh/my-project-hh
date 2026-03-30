<template>
  <div class="admin-login-page">
    <div class="admin-login-card">
      <div class="brand">
        <div class="brand-mark">后台</div>
        <div class="brand-name">考研信息共享平台</div>
      </div>

      <h1 class="title">管理员登录</h1>
      <p class="subtitle">请输入管理员账号与密码</p>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        class="login-form"
      >
        <el-form-item prop="account" label="账号">
          <el-input
            v-model="form.account"
            placeholder="用户名 / 邮箱 / 手机号"
            autocomplete="username"
            clearable
            size="large"
          />
        </el-form-item>
        <el-form-item prop="password" label="密码">
          <el-input
            v-model="form.password"
            type="password"
            show-password
            placeholder="请输入密码"
            autocomplete="current-password"
            clearable
            size="large"
          />
        </el-form-item>
        <el-form-item class="actions">
          <el-button type="primary" :loading="loading" class="submit-btn" size="large" @click="handleSubmit">
            登录
          </el-button>
        </el-form-item>
      </el-form>

      <div class="extra-row">
        <span class="tip-text">仅限管理员使用</span>
        <el-link type="primary" @click="goFrontend">返回前台</el-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage } from 'element-plus';
import { useRoute, useRouter } from 'vue-router';
import { useUserStore } from '@/stores/user';
import { adminLogin } from '@/api/admin';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

const formRef = ref<FormInstance>();
const loading = ref(false);

const form = reactive({
  account: '',
  password: '',
});

const rules: FormRules = {
  account: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
};

function goFrontend() {
  router.push('/');
}

function validate(): Promise<boolean> {
  return new Promise((resolve) => {
    if (!formRef.value) {
      resolve(false);
      return;
    }
    formRef.value.validate((valid) => {
      resolve(valid);
    });
  });
}

async function handleSubmit() {
  const ok = await validate();
  if (!ok) return;
  try {
    loading.value = true;
    const resp = await adminLogin(form.account.trim(), form.password);
    userStore.setAuth(resp);
    if (!resp.user.isAdmin && resp.user.role !== 0) {
      ElMessage.error('仅管理员账号可以登录后台');
      return;
    }
    ElMessage.success('登录成功');
    const redirect = (route.query.redirect as string) || '/admin';
    router.push(redirect);
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '登录失败');
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.admin-login-page {
  min-height: 100vh;
  width: 100vw;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 12px;
  background: url('/images/img/bg2.png') no-repeat center center;
}

.admin-login-card {
  width: 520px;
  max-width: 100%;
  padding: 40px 44px 32px;
  background: #ffffff;
  border-radius: 16px;
  box-shadow:
    0 24px 70px rgba(15, 23, 42, 0.18),
    0 6px 20px rgba(15, 23, 42, 0.08);
}

.brand {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-bottom: 14px;
}

.brand-mark {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 1px;
  color: #1d4ed8;
  background: rgba(29, 78, 216, 0.08);
  border: 1px solid rgba(29, 78, 216, 0.18);
  padding: 4px 8px;
  border-radius: 999px;
}

.brand-name {
  font-size: 14px;
  font-weight: 600;
  color: #374151;
}

.title {
  margin: 0 0 6px;
  font-size: 26px;
  font-weight: 800;
  text-align: center;
  color: #0f172a;
  letter-spacing: 0.5px;
}

.subtitle {
  margin: 0 0 18px;
  font-size: 13px;
  color: #6b7280;
  text-align: center;
}

.login-form :deep(.el-form-item__label) {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 8px;
  padding: 0;
}

.login-form :deep(.el-form-item) {
  margin-bottom: 18px;
}

.actions {
  margin-top: 8px;
  margin-bottom: 0;
}

.submit-btn {
  width: 100%;
  height: 46px;
  border-radius: 10px;
  font-weight: 700;
}

.extra-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: #9ca3af;
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid #eef2f7;
}

.tip-text {
  white-space: nowrap;
}

@media (max-width: 768px) {
  .admin-login-card {
    width: 420px;
    padding: 32px 24px 24px;
  }
}
</style>
