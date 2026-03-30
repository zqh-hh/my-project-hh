<template>
  <div class="auth-page">
    <div class="auth-card">
      <h1 class="auth-hero">{{ activeTab === 'login' ? '登录账号' : '创建账号' }}</h1>
      <p class="auth-tip">
        {{ activeTab === 'login' ? '输入账号和密码进入平台' : '填写信息完成注册' }}
      </p>

      <div class="auth-switch" role="tablist" aria-label="登录注册切换">
        <button
          class="switch-btn"
          :class="{ active: activeTab === 'login' }"
          type="button"
          @click="activeTab = 'login'"
        >
          登录
        </button>
        <button
          class="switch-btn"
          :class="{ active: activeTab === 'register' }"
          type="button"
          @click="activeTab = 'register'"
        >
          注册
        </button>
      </div>

      <transition name="fade-slide" mode="out-in">
        <el-form
          v-if="activeTab === 'login'"
          key="login"
          ref="loginFormRef"
          :model="loginForm"
          :rules="loginRules"
          label-position="top"
          class="auth-form"
        >
          <el-form-item prop="account" label="账号">
            <el-input
              v-model="loginForm.account"
              placeholder="用户名 / 邮箱 / 手机号"
              clearable
              size="large"
            />
          </el-form-item>
          <el-form-item prop="password" label="密码">
            <el-input
              v-model="loginForm.password"
              placeholder="请输入密码"
              show-password
              clearable
              size="large"
            />
          </el-form-item>
          <el-form-item class="auth-actions">
            <el-button
              type="primary"
              class="auth-btn"
              size="large"
              :loading="loading"
              @click="onLogin"
            >
              登录
            </el-button>
          </el-form-item>
        </el-form>

        <el-form
          v-else
          key="register"
          ref="registerFormRef"
          :model="registerForm"
          :rules="registerRules as FormRules"
          label-position="top"
          class="auth-form"
        >
          <div class="register-method-switch">
            <button
              type="button"
              class="method-btn"
              :class="{ active: registerMethod === 'email' }"
              @click="registerMethod = 'email'"
            >
              邮箱验证码
            </button>
            <button
              type="button"
              class="method-btn"
              :class="{ active: registerMethod === 'phone' }"
              @click="registerMethod = 'phone'"
            >
              手机验证码
            </button>
          </div>

          <template v-if="registerMethod === 'email'">
            <el-form-item prop="email" label="邮箱">
              <el-input
                v-model="registerForm.email"
                placeholder="请输入邮箱"
                clearable
                size="large"
              />
            </el-form-item>
            <el-form-item prop="code" label="验证码">
              <div class="code-row">
                <el-input
                  v-model="registerForm.code"
                  placeholder="请输入 6 位验证码"
                  maxlength="6"
                  clearable
                  size="large"
                  class="code-input"
                />
                <el-button
                  type="primary"
                  size="large"
                  :disabled="emailCodeCountdown > 0"
                  @click="onSendEmailCode"
                >
                  {{ emailCodeCountdown > 0 ? `${emailCodeCountdown}s 后重发` : '获取验证码' }}
                </el-button>
              </div>
            </el-form-item>
          </template>
          <template v-else>
            <el-form-item prop="phone" label="手机号">
              <el-input
                v-model="registerForm.phone"
                placeholder="请输入手机号"
                clearable
                size="large"
              />
            </el-form-item>
            <el-form-item prop="code" label="验证码">
              <div class="code-row">
                <el-input
                  v-model="registerForm.code"
                  placeholder="请输入 6 位验证码"
                  maxlength="6"
                  clearable
                  size="large"
                  class="code-input"
                />
                <el-button
                  type="primary"
                  size="large"
                  :disabled="phoneCodeCountdown > 0"
                  @click="onSendPhoneCode"
                >
                  {{ phoneCodeCountdown > 0 ? `${phoneCodeCountdown}s 后重发` : '获取验证码' }}
                </el-button>
              </div>
            </el-form-item>
          </template>

          <el-form-item prop="username" label="用户名（选填）">
            <el-input
              v-model="registerForm.username"
              :placeholder="registerMethod === 'email' ? '不填则使用邮箱前缀' : '不填则自动生成'"
              clearable
              size="large"
            />
          </el-form-item>
          <el-form-item prop="password" label="密码">
            <el-input
              v-model="registerForm.password"
              placeholder="请输入密码（至少 6 位）"
              show-password
              clearable
              size="large"
            />
          </el-form-item>
          <el-form-item prop="confirmPassword" label="确认密码">
            <el-input
              v-model="registerForm.confirmPassword"
              placeholder="请再次输入密码"
              show-password
              clearable
              size="large"
            />
          </el-form-item>
          <el-form-item class="auth-actions">
            <el-button
              type="primary"
              class="auth-btn"
              size="large"
              :loading="loading"
              @click="onRegister"
            >
              注册
            </el-button>
          </el-form-item>
        </el-form>
      </transition>

      <div class="auth-footer">
        <span class="muted">{{ activeTab === 'login' ? '还没有账号？' : '已有账号？' }}</span>
        <a class="link" @click.prevent="activeTab = activeTab === 'login' ? 'register' : 'login'">
          {{ activeTab === 'login' ? '去注册' : '去登录' }}
        </a>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import { useUserStore } from '@/stores/user';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

const activeTab = ref<'login' | 'register'>('login');
const loading = ref(false);
const registerMethod = ref<'email' | 'phone'>('email');
const emailCodeCountdown = ref(0);
const phoneCodeCountdown = ref(0);
let emailCodeTimer: ReturnType<typeof setInterval> | null = null;
let phoneCodeTimer: ReturnType<typeof setInterval> | null = null;

// 登录表单
const loginForm = ref({
  account: '',
  password: '',
});

const loginFormRef = ref<FormInstance>();

// 注册表单（邮箱/手机验证码）
const registerForm = ref({
  username: '',
  email: '',
  phone: '',
  code: '',
  password: '',
  confirmPassword: '',
});

const registerFormRef = ref<FormInstance>();

// 校验函数
const validateEmail = (_: unknown, value: string, callback: (error?: Error) => void) => {
  const reg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!value) callback(new Error('请输入邮箱'));
  else if (!reg.test(value)) callback(new Error('邮箱格式不正确'));
  else callback();
};

const validatePhone = (_: unknown, value: string, callback: (error?: Error) => void) => {
  const reg = /^1\d{10}$/;
  if (!value) callback(new Error('请输入手机号'));
  else if (!reg.test(value)) callback(new Error('手机号格式不正确'));
  else callback();
};

const validateCode = (_: unknown, value: string, callback: (error?: Error) => void) => {
  if (!value) callback(new Error('请输入验证码'));
  else if (!/^\d{6}$/.test(value)) callback(new Error('验证码为 6 位数字'));
  else callback();
};

const validateConfirmPassword = (_: unknown, value: string, callback: (error?: Error) => void) => {
  if (!value) callback(new Error('请再次输入密码'));
  else if (value !== registerForm.value.password) callback(new Error('两次输入的密码不一致'));
  else callback();
};

// 规则
const loginRules: FormRules = {
  account: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少 6 位', trigger: 'blur' },
  ],
};

// 按当前注册方式动态规则，避免未选中的邮箱/手机被校验
const registerRules = computed<FormRules>(() => ({
  ...(registerMethod.value === 'email'
    ? { email: [{ validator: validateEmail, trigger: 'blur' }] }
    : { phone: [{ validator: validatePhone, trigger: 'blur' }] }),
  code: [{ validator: validateCode, trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少 6 位', trigger: 'blur' },
  ],
  confirmPassword: [{ validator: validateConfirmPassword, trigger: 'blur' }],
}));

function startCountdown(type: 'email' | 'phone') {
  const count = 60;
  if (type === 'email') {
    emailCodeCountdown.value = count;
    if (emailCodeTimer) clearInterval(emailCodeTimer);
    emailCodeTimer = setInterval(() => {
      emailCodeCountdown.value -= 1;
      if (emailCodeCountdown.value <= 0 && emailCodeTimer) {
        clearInterval(emailCodeTimer);
        emailCodeTimer = null;
      }
    }, 1000);
  } else {
    phoneCodeCountdown.value = count;
    if (phoneCodeTimer) clearInterval(phoneCodeTimer);
    phoneCodeTimer = setInterval(() => {
      phoneCodeCountdown.value -= 1;
      if (phoneCodeCountdown.value <= 0 && phoneCodeTimer) {
        clearInterval(phoneCodeTimer);
        phoneCodeTimer = null;
      }
    }, 1000);
  }
}

onUnmounted(() => {
  if (emailCodeTimer) clearInterval(emailCodeTimer);
  if (phoneCodeTimer) clearInterval(phoneCodeTimer);
});

// 发送邮箱验证码
async function onSendEmailCode() {
  const email = registerForm.value.email?.trim();
  if (!email) {
    ElMessage.warning('请先输入邮箱');
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    ElMessage.warning('邮箱格式不正确');
    return;
  }
  try {
    await userStore.sendEmailCode(email);
    ElMessage.success('验证码已发送，请查收邮件');
    startCountdown('email');
  } catch (e) {
    const msg = e instanceof Error ? e.message : '发送失败';
    if (msg.includes('网络错误')) {
      ElMessage.error('验证码发送失败：请检查网络并确认后端服务已启动（如 http://localhost:8080）');
    } else {
      ElMessage.error(msg);
    }
  }
}

// 发送手机验证码
async function onSendPhoneCode() {
  const phone = registerForm.value.phone?.trim();
  if (!phone) {
    ElMessage.warning('请先输入手机号');
    return;
  }
  if (!/^1\d{10}$/.test(phone)) {
    ElMessage.warning('手机号格式不正确');
    return;
  }
  try {
    await userStore.sendPhoneCode(phone);
    ElMessage.success('验证码已发送，请查收短信');
    startCountdown('phone');
  } catch (e) {
    const msg = e instanceof Error ? e.message : '发送失败';
    if (msg.includes('网络错误')) {
      ElMessage.error('验证码发送失败：请检查网络并确认后端服务已启动（如 http://localhost:8080）');
    } else {
      ElMessage.error(msg);
    }
  }
}

// 登录
const onLogin = async () => {
  loginFormRef.value?.validate(async (valid) => {
    if (!valid) return;
    try {
      loading.value = true;
      await userStore.login(loginForm.value.account, loginForm.value.password);
      ElMessage.success('登录成功');
      const redirect = (route.query.redirect as string) || '/';
      router.push(redirect);
    } catch (error) {
      const msg = error instanceof Error ? error.message : '登录失败，请检查账号密码';
      ElMessage.error(msg);
    } finally {
      loading.value = false;
    }
  });
};

// 注册（邮箱或手机验证码）
const onRegister = async () => {
  registerFormRef.value?.validate(async (valid) => {
    if (!valid) return;
    try {
      loading.value = true;
      if (registerMethod.value === 'email') {
        await userStore.registerByEmailCode({
          email: registerForm.value.email!.trim(),
          code: registerForm.value.code.trim(),
          password: registerForm.value.password,
          username: registerForm.value.username?.trim() || undefined,
        });
      } else {
        await userStore.registerByPhoneCode({
          phone: registerForm.value.phone!.trim(),
          code: registerForm.value.code.trim(),
          password: registerForm.value.password,
          username: registerForm.value.username?.trim() || undefined,
        });
      }
      ElMessage.success('注册成功，请登录');
      activeTab.value = 'login';
      registerForm.value = {
        username: '',
        email: '',
        phone: '',
        code: '',
        password: '',
        confirmPassword: '',
      };
      registerFormRef.value?.resetFields();
    } catch (error) {
      const msg = error instanceof Error ? error.message : '注册失败，请重试';
      ElMessage.error(msg);
    } finally {
      loading.value = false;
    }
  });
};
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  width: 100vw;
  padding: 40px 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: url('/images/img/bg2.png') no-repeat center center;
  background-size: 100% 100%;
  background-attachment: fixed;
}

.auth-card {
  width: 520px;
  max-width: 100%;
  padding: 48px 56px 40px;
  border-radius: 16px;
  background: #ffffff;
  box-shadow: 0 22px 60px rgba(0, 0, 0, 0.22);
  display: flex;
  flex-direction: column;
}

/* 标题：最突出 */
.auth-hero {
  margin: 0 0 8px;
  text-align: center;
  font-size: 32px;
  font-weight: 800;
  letter-spacing: 2px;
  color: #1d4ed8;
  line-height: 1.2;
}

/* 提示文字：辅助信息 */
.auth-tip {
  margin: 0 0 24px;
  text-align: center;
  font-size: 14px;
  font-weight: 400;
  color: #6b7280;
  line-height: 1.5;
}

/* 切换按钮区域 */
.auth-switch {
  display: flex;
  gap: 8px;
  background: #f3f4f6;
  border-radius: 10px;
  padding: 4px;
  margin: 0 auto 32px;
  width: fit-content;
}

.switch-btn {
  border: 0;
  background: transparent;
  padding: 10px 24px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 15px;
  font-weight: 500;
  color: #6b7280;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
}

.switch-btn:hover {
  color: #374151;
}

.switch-btn.active {
  background: #ffffff;
  box-shadow: 0 2px 8px rgba(17, 24, 39, 0.15);
  color: #1d4ed8;
  font-weight: 700;
}

.register-method-switch {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
}
.method-btn {
  flex: 1;
  border: 1px solid #e5e7eb;
  background: #f9fafb;
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  color: #6b7280;
  transition: all 0.2s;
}
.method-btn:hover {
  border-color: #1d4ed8;
  color: #1d4ed8;
}
.method-btn.active {
  border-color: #1d4ed8;
  background: #eff6ff;
  color: #1d4ed8;
  font-weight: 600;
}
.code-row {
  display: flex;
  gap: 12px;
  width: 100%;
}
.code-row .code-input {
  flex: 1;
  min-width: 0;
}

/* 表单区域 */
.auth-form {
  flex: 1;
  min-height: 0;
}

/* 表单标签：次突出 */
.auth-form :deep(.el-form-item__label) {
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 8px;
  padding: 0;
}

.auth-form :deep(.el-form-item) {
  margin-bottom: 20px;
}

.auth-form :deep(.el-form-item:last-of-type) {
  margin-bottom: 0;
}

/* 按钮样式 */
.auth-btn {
  width: 100%;
  height: 48px;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  margin-top: 8px;
}

.auth-actions {
  margin-top: 8px;
  margin-bottom: 0;
}

/* 底部链接：与表单保持足够间距 */
.auth-footer {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #e5e7eb;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 400;
}

.muted {
  color: #6b7280;
}

.link {
  color: #1d4ed8;
  cursor: pointer;
  text-decoration: none;
  font-weight: 600;
  transition: color 0.2s ease;
}

.link:hover {
  color: #2563eb;
  text-decoration: underline;
}

/* 过渡动画 */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

/* 响应式：在窄屏时收紧卡片和间距 */
@media (max-width: 600px) {
  .auth-page {
    padding: 24px 12px;
  }

  .auth-card {
    padding: 36px 24px 32px;
    border-radius: 14px;
    box-shadow: 0 16px 42px rgba(0, 0, 0, 0.22);
  }

  .auth-hero {
    font-size: 26px;
    letter-spacing: 1px;
  }

  .auth-tip {
    font-size: 13px;
    margin-bottom: 20px;
  }

  .auth-switch {
    margin-bottom: 24px;
  }

  .switch-btn {
    padding: 8px 20px;
    font-size: 14px;
  }

  .auth-form :deep(.el-form-item) {
    margin-bottom: 18px;
  }

  .auth-footer {
    margin-top: 24px;
    padding-top: 20px;
  }
}
</style>
