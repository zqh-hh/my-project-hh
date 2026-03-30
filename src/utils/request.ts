import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
} from 'axios';
import { useUserStore } from '@/stores/user';

// 后端 server.servlet.context-path: /api，端口 8080，故 baseURL 必须带 /api，请求路径不含 /api 前缀
// 例如 POST /user/sendEmailCode → 完整地址 http://localhost:8080/api/user/sendEmailCode
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const instance = axios.create({
  // baseURL: 'http://localhost:8080/api', // 后端API基础URL
  baseURL: API_BASE_URL,
  // 大模型生成等长耗时接口可能需要较长时间，这里放宽到 120 秒
  timeout: 120000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截：附带 JWT Token（如果已登录）
instance.interceptors.request.use((config) => {
  try {
    const userStore = useUserStore();
    if (userStore.accessToken) {
      config.headers = config.headers || {};
      (config.headers as Record<string, string>).Authorization = `Bearer ${userStore.accessToken}`;
    }
  } catch {
    // 在 Pinia 尚未初始化的早期阶段调用时，直接跳过附加 token
  }
  return config;
});

// 统一响应格式接口
interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
  timestamp: number;
}

// 响应拦截：返回 data 作为结果（与 TypedAxiosInstance 约定一致）
instance.interceptors.response.use(
  <T>(res: AxiosResponse<ApiResponse<T>>) => {
    const response = res.data;
    // 后端约定：code 为 0 或 200 视为成功
    if (response.code !== 0 && response.code !== 200) {
      return Promise.reject(new Error(response.message || '请求失败'));
    }
    return response.data;
  },
  (error) => {
    // 处理 HTTP 错误
    if (error.response) {
      const status = error.response.status;
      const response = error.response.data as ApiResponse<unknown> | undefined;

      if (status === 401) {
        const userStore = useUserStore();
        userStore.logout();
        return Promise.reject(new Error('登录已过期，请重新登录'));
      }

      // 处理 500 等服务器错误
      if (status >= 500) {
        const errorMsg = response?.message || error.response.statusText || `服务器错误 (${status})`;
        console.error('后端服务器错误：', {
          status,
          url: error.config?.url,
          data: error.response.data,
        });
        return Promise.reject(new Error(`服务器错误：${errorMsg}`));
      }

      // 其他 HTTP 错误
      const errorMsg = response?.message || `请求失败 (${status})`;
      return Promise.reject(new Error(errorMsg));
    }

    // 网络错误或超时（包括 LLM 等长耗时接口）
    if (error.request) {
      console.error('网络请求失败：', error.config?.url);
      if (error.code === 'ECONNABORTED') {
        return Promise.reject(
          new Error('请求超时，AI 生成可能较慢，请稍后重试或稍微缩短提示内容')
        );
      }
      return Promise.reject(new Error('网络错误，请检查网络连接或后端服务是否启动'));
    }

    // 其他错误
    return Promise.reject(new Error(error.message || '请求失败'));
  }
);

// 对 axios 实例做一层类型封装，让 post/get 返回的就是 data 本身
interface TypedAxiosInstance extends AxiosInstance {
  get<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T>;
  post<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  put<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  delete<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T>;
}

const http = instance as TypedAxiosInstance;

export default http;

