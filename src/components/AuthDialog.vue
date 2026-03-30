<!-- src/components/AuthDialog.vue -->
<template>
  <el-dialog
    v-model="visible"
    width="420px"
    :close-on-click-modal="false"
    :show-close="true"
    center
  >
    <template #title>
      <span>登录 / 注册</span>
    </template>

    <el-tabs v-model="activeTab" class="auth-tabs">
      <!-- 登录 Tab -->
      <el-tab-pane label="登录" name="login">
        <el-tabs v-model="loginMode" type="card" class="inner-tabs">
          <el-tab-pane label="验证码登录" name="sms">
            <el-form
              :model="loginSmsForm"
              :rules="rulesLoginSms"
              ref="loginSmsFormRef"
              label-width="0"
            >
              <el-form-item prop="phone">
                <el-input v-model="loginSmsForm.phone" placeholder="请输入手机号" />
              </el-form-item>
              <el-form-item prop="code">
                <el-row :gutter="8" style="width: 100%">
                  <el-col :span="16">
                    <el-input v-model="loginSmsForm.code" placeholder="请输入验证码" />
                  </el-col>
                  <el-col :span="8">
                    <el-button
                      :disabled="smsCountdown > 0 || sendingSms"
                      @click="handleSendSms('LOGIN')"
                      style="width: 100%"
                    >
                      {{ smsCountdown > 0 ? smsCountdown + 's' : '获取验证码' }}
                    </el-button>
                  </el-col>
                </el-row>
              </el-form-item>
              <el-form-item>
                <el-button
                  type="primary"
                  :loading="loading"
                  style="width: 100%"
                  @click="handleLoginSms"
                >
                  登录
                </el-button>
              </el-form-item>
              <div class="auth-footer">
                <el-link type="primary" @click="activeTab = 'reset'">忘记密码？</el-link>
              </div>
            </el-form>
          </el-tab-pane>

          <el-tab-pane label="密码登录" name="password">
            <el-form
              :model="loginPwdForm"
              :rules="rulesLoginPwd"
              ref="loginPwdFormRef"
              label-width="0"
            >
              <el-form-item prop="phone">
                <el-input v-model="loginPwdForm.phone" placeholder="请输入手机号" />
              </el-form-item>
              <el-form-item prop="password">
                <el-input
                  v-model="loginPwdForm.password"
                  placeholder="请输入密码"
                  show-password
                />
              </el-form-item>
              <el-form-item>
                <el-button
                  type="primary"
                  :loading="loading"
                  style="width: 100%"
                  @click="handleLoginPwd"
                >
                  登录
                </el-button>
              </el-form-item>
              <div class="auth-footer">
                <el-link type="primary" @click="activeTab = 'reset'">忘记密码？</el-link>
              </div>
            </el-form>
          </el-tab-pane>
        </el-tabs>

        <div class="third-login">
          <span class="third-login-label">第三方登录：</span>
          <el-button text @click="handleWechatLogin">微信</el-button>
          <el-button text @click="handleQqLogin">QQ</el-button>
        </div>
      </el-tab-pane>

      <!-- 注册 Tab -->
      <el-tab-pane label="注册" name="register">
        <el-form
          :model="registerForm"
          :rules="rulesRegister"
          ref="registerFormRef"
          label-width="0"
        >
          <el-form-item prop="phone">
            <el-input v-model="registerForm.phone" placeholder="请输入手机号" />
          </el-form-item>
          <el-form-item prop="nickname">
            <el-input v-model="registerForm.nickname" placeholder="请输入昵称" />
          </el-form-item>
          <el-form-item prop="password">
            <el-input
              v-model="registerForm.password"
              placeholder="请输入密码"
              show-password
            />
          </el-form-item>
          <el-form-item prop="code">
            <el-row :gutter="8" style="width: 100%">
              <el-col :span="16">
                <el-input v-model="registerForm.code" placeholder="请输入验证码" />
              </el-col>
              <el-col :span="8">
                <el-button
                  :disabled="smsCountdown > 0 || sendingSms"
                  @click="handleSendSms('REGISTER')"
                  style="width: 100%"
                >
                  {{ smsCountdown > 0 ? smsCountdown + 's' : '获取验证码' }}
                </el-button>
              </el-col>
            </el-row>
          </el-form-item>
          <el-form-item>
            <el-button
              type="primary"
              :loading="loading"
              style="width: 100%"
              @click="handleRegister"
            >
              注册并登录
            </el-button>
          </el-form-item>
        </el-form>
      </el-tab-pane>

      <!-- 忘记密码 Tab -->
      <el-tab-pane label="忘记密码" name="reset">
        <el-form
          :model="resetForm"
          :rules="rulesReset"
          ref="resetFormRef"
          label-width="0"
        >
          <el-form-item prop="phone">
            <el-input v-model="resetForm.phone" placeholder="请输入手机号" />
          </el-form-item>
          <el-form-item prop="code">
            <el-row :gutter="8" style="width: 100%">
              <el-col :span="16">
                <el-input v-model="resetForm.code" placeholder="请输入验证码" />
              </el-col>
              <el-col :span="8">
                <el-button
                  :disabled="smsCountdown > 0 || sendingSms"
                  @click="handleSendSms('RESET_PWD')"
                  style="width: 100%"
                >
                  {{ smsCountdown > 0 ? smsCountdown + 's' : '获取验证码' }}
                </el-button>
              </el-col>
            </el-row>
          </el-form-item>
          <el-form-item prop="newPassword">
            <el-input
              v-model="resetForm.newPassword"
              placeholder="请输入新密码"
              show-password
            />
          </el-form-item>
          <el-form-item>
            <el-button
              type="primary"
              :loading="loading"
              style="width: 100%"
              @click="handleResetPassword"
            >
              重置密码
            </el-button>
          </el-form-item>
        </el-form>
      </el-tab-pane>
    </el-tabs>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue';
import { ElMessage } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import { useUserStore } from '@/stores/user';

const props = defineProps<{
  modelValue: boolean;
}>();

const emits = defineEmits<{
  (e: 'update:modelValue', v: boolean): void;
  (e: 'login-success'): void;
}>();

const visible = ref(props.modelValue);
watch(
  () => props.modelValue,
  (v) => (visible.value = v)
);
watch(visible, (v) => emits('update:modelValue', v));

const activeTab = ref<'login' | 'register' | 'reset'>('login');
const loginMode = ref<'sms' | 'password'>('sms');

const userStore = useUserStore();

const loading = ref(false);
const sendingSms = ref(false);
const smsCountdown = ref(0);
let smsTimer: number | null = null;

const startCountdown = () => {
  smsCountdown.value = 60;
  if (smsTimer) window.clearInterval(smsTimer);
  smsTimer = window.setInterval(() => {
    smsCountdown.value--;
    if (smsCountdown.value <= 0 && smsTimer) {
      window.clearInterval(smsTimer);
      smsTimer = null;
    }
  }, 1000);
};

onBeforeUnmount(() => {
  if (smsTimer) window.clearInterval(smsTimer);
});

// 表单数据
const loginSmsForm = ref({
  phone: '',
  code: '',
});
const loginPwdForm = ref({
  phone: '',
  password: '',
});
const registerForm = ref({
  phone: '',
  nickname: '',
  password: '',
  code: '',
});
const resetForm = ref({
  phone: '',
  code: '',
  newPassword: '',
});

// 表单引用
const loginSmsFormRef = ref<FormInstance>();
const loginPwdFormRef = ref<FormInstance>();
const registerFormRef = ref<FormInstance>();
const resetFormRef = ref<FormInstance>();

// 校验规则（简单示例，可按需加强）
const phoneValidator = (
  _: unknown,
  value: string,
  callback: (error?: Error) => void
) => {
  const reg = /^1\d{10}$/;
  if (!value) callback(new Error('请输入手机号'));
  else if (!reg.test(value)) callback(new Error('手机号格式不正确'));
  else callback();
};

const rulesLoginSms: FormRules = {
  phone: [{ validator: phoneValidator, trigger: 'blur' }],
  code: [{ required: true, message: '请输入验证码', trigger: 'blur' }],
};

const rulesLoginPwd: FormRules = {
  phone: [{ validator: phoneValidator, trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
};

const rulesRegister: FormRules = {
  phone: [{ validator: phoneValidator, trigger: 'blur' }],
  nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  code: [{ required: true, message: '请输入验证码', trigger: 'blur' }],
};

const rulesReset: FormRules = {
  phone: [{ validator: phoneValidator, trigger: 'blur' }],
  code: [{ required: true, message: '请输入验证码', trigger: 'blur' }],
  newPassword: [{ required: true, message: '请输入新密码', trigger: 'blur' }],
};

// 发送验证码（根据场景：登录 / 注册 / 重置密码）
const handleSendSms = async (scene: 'LOGIN' | 'REGISTER' | 'RESET_PWD') => {
  let phone = '';
  if (scene === 'LOGIN') phone = loginSmsForm.value.phone || loginPwdForm.value.phone;
  if (scene === 'REGISTER') phone = registerForm.value.phone;
  if (scene === 'RESET_PWD') phone = resetForm.value.phone;

  if (!phone) {
    ElMessage.warning('请先输入手机号');
    return;
  }

  try {
    sendingSms.value = true;
    await userStore.sendSms(phone, scene);
    ElMessage.success('验证码已发送');
    startCountdown();
  } catch (e: unknown) {
    ElMessage.error((e as Error)?.message || '发送验证码失败');
  } finally {
    sendingSms.value = false;
  }
};

// 登录 - 短信
const handleLoginSms = () => {
  loginSmsFormRef.value?.validate(async (valid) => {
    if (!valid) return;
    try {
      loading.value = true;
      await userStore.loginBySms(loginSmsForm.value.phone, loginSmsForm.value.code);
      ElMessage.success('登录成功');
      visible.value = false;
      emits('login-success');
    } catch (e: unknown) {
      ElMessage.error((e as Error)?.message || '登录失败');
    } finally {
      loading.value = false;
    }
  });
};

// 登录 - 密码
const handleLoginPwd = () => {
  loginPwdFormRef.value?.validate(async (valid) => {
    if (!valid) return;
    try {
      loading.value = true;
      await userStore.loginByPassword(
        loginPwdForm.value.phone,
        loginPwdForm.value.password
      );
      ElMessage.success('登录成功');
      visible.value = false;
      emits('login-success');
    } catch (e: unknown) {
      ElMessage.error((e as Error)?.message || '登录失败');
    } finally {
      loading.value = false;
    }
  });
};

// 注册（手机号+验证码注册，成功后密码登录）
const handleRegister = () => {
  registerFormRef.value?.validate(async (valid) => {
    if (!valid) return;
    try {
      loading.value = true;
      await userStore.registerByPhoneCode({
        phone: registerForm.value.phone,
        code: registerForm.value.code,
        password: registerForm.value.password,
        username: registerForm.value.nickname,
      });
      await userStore.login(registerForm.value.phone, registerForm.value.password);
      ElMessage.success('注册并登录成功');
      visible.value = false;
      emits('login-success');
    } catch (e: unknown) {
      ElMessage.error((e as Error)?.message || '注册失败');
    } finally {
      loading.value = false;
    }
  });
};

// 重置密码
const handleResetPassword = () => {
  resetFormRef.value?.validate(async (valid) => {
    if (!valid) return;
    try {
      loading.value = true;
      await userStore.resetPassword({
        phone: resetForm.value.phone,
        code: resetForm.value.code,
        newPassword: resetForm.value.newPassword,
      });
      ElMessage.success('密码重置成功，请使用新密码登录');
      activeTab.value = 'login';
      loginMode.value = 'password';
    } catch (e: unknown) {
      ElMessage.error((e as Error)?.message || '重置密码失败');
    } finally {
      loading.value = false;
    }
  });
};

// 第三方登录（跳转后端 OAuth2.0 授权地址）
const handleWechatLogin = () => {
  window.location.href = '/api/auth/oauth/wechat/login';
};

const handleQqLogin = () => {
  window.location.href = '/api/auth/oauth/qq/login';
};
</script>

<style scoped>
.auth-tabs {
  margin-top: -12px;
}
.inner-tabs {
  margin-bottom: 8px;
}
.auth-footer {
  display: flex;
  justify-content: flex-end;
}
.third-login {
  margin-top: 12px;
  text-align: center;
}
.third-login-label {
  margin-right: 8px;
  color: #999;
}
</style>