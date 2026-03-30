import { defineStore } from 'pinia';
import request from '@/utils/request';

// 后端用户信息接口（GET /api/user/info）
export interface UserInfo {
  id: number;
  username: string;
  email?: string;
  phone?: string;
  avatar?: string | null;
  signature?: string;
  role?: number;
  status?: number;
  points?: number;
  isAdmin?: boolean;
  createTime?: string;
  lastLoginTime?: string;
  /** 学校 */
  school?: string;
  collectedResourceIds?: number[];
  likedResourceIds?: number[];
  uploadTotalCount?: number;
  uploadPendingCount?: number;
  uploadApprovedCount?: number;
  uploadRejectedCount?: number;
  /** 积分等级数值 */
  level?: number;
  /** 积分等级名称，如 "Lv.3" */
  levelName?: string;
}

// 后端登录响应接口
interface LoginResp {
  token: string;
  user: UserInfo;
}

export const useUserStore = defineStore('user', {
  state: () => ({
    accessToken: '' as string,
    userInfo: null as UserInfo | null,
  }),
  getters: {
    isLogin: (state) => !!state.accessToken,
  },
  actions: {
    setAuth(data: LoginResp) {
      this.accessToken = data.token;
      this.userInfo = data.user;
      // 本地持久化
      localStorage.setItem('accessToken', this.accessToken);
      localStorage.setItem('userInfo', JSON.stringify(this.userInfo));
    },
    loadFromLocal() {
      const at = localStorage.getItem('accessToken');
      const ui = localStorage.getItem('userInfo');
      if (at) this.accessToken = at;
      if (ui) this.userInfo = JSON.parse(ui);
    },
    logout() {
      this.accessToken = '';
      this.userInfo = null;
      localStorage.removeItem('accessToken');
      localStorage.removeItem('userInfo');
    },

    // 账号 + 密码 登录（支持用户名/邮箱/手机号）
    async login(account: string, password: string) {
      const resp = await request.post<LoginResp>('/user/login', {
        account,
        password,
      });
      this.setAuth(resp);
      return resp;
    },

    // 手机号 + 验证码 登录
    async loginBySms(phone: string, code: string) {
      const resp = await request.post<LoginResp>('/user/loginBySms', { phone, code });
      this.setAuth(resp);
      return resp;
    },

    // 密码登录别名（与 login 相同）
    async loginByPassword(account: string, password: string) {
      return this.login(account, password);
    },

    // 发送短信验证码（scene: LOGIN | REGISTER | RESET_PWD，后端若需要可传）
    async sendSms(phone: string, _scene?: string) {
      await request.post('/user/sendPhoneCode', { phone });
    },

    // 忘记密码：手机号+验证码重置
    async resetPassword(data: { phone: string; code: string; newPassword: string }) {
      await request.post('/user/resetPassword', data);
    },

    // 注册（原有账号密码注册，若后端保留）
    async register(data: {
      username: string;
      password: string;
      email: string;
      phone: string;
      avatar?: string;
    }) {
      const resp = await request.post<UserInfo>('/user/register', data);
      return resp;
    },

    // 发送邮箱验证码（无需登录）
    async sendEmailCode(email: string) {
      await request.post('/user/sendEmailCode', { email });
    },

    // 发送手机验证码（无需登录）
    async sendPhoneCode(phone: string) {
      await request.post('/user/sendPhoneCode', { phone });
    },

    // 邮箱验证码注册（成功后不自动登录，前端切回登录 tab）
    async registerByEmailCode(data: { email: string; code: string; password: string; username?: string }) {
      await request.post('/user/registerByEmailCode', data);
    },

    // 手机验证码注册（成功后不自动登录，前端切回登录 tab）
    async registerByPhoneCode(data: { phone: string; code: string; password: string; username?: string }) {
      await request.post('/user/registerByPhoneCode', data);
    },

    // 获取当前用户信息
    async getUserInfo() {
      const resp = await request.get<UserInfo>('/user/info');
      this.userInfo = resp;
      localStorage.setItem('userInfo', JSON.stringify(resp));
      return resp;
    },

    // 修改个人资料（只传需修改的字段，包含邮箱）
    async updateProfile(
      data: Partial<
        Pick<
          UserInfo,
          'email' | 'phone' | 'signature' | 'school'
        >
      >
    ) {
      const resp = await request.put<UserInfo>('/user/profile', data);
      this.userInfo = resp;
      localStorage.setItem('userInfo', JSON.stringify(resp));
      return resp;
    },

    // 修改密码
    async updatePassword(oldPassword: string, newPassword: string) {
      await request.put('/user/password', { oldPassword, newPassword });
    },

    // 上传/更新头像，返回新头像 URL
    async uploadAvatar(file: File): Promise<string> {
      const formData = new FormData();
      formData.append('file', file);
      const res = await request.post<string | { url?: string }>('/user/avatar', formData, {
        headers: { 'Content-Type': undefined },
        timeout: 15000,
      });
      const url = typeof res === 'string' ? res : res?.url ?? '';
      if (this.userInfo) {
        this.userInfo = { ...this.userInfo, avatar: url };
        localStorage.setItem('userInfo', JSON.stringify(this.userInfo));
      }
      return url;
    },
  },
});