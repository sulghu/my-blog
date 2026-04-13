import axios from "axios";
import type { ApiResponse } from "@/types";

const client = axios.create({
  baseURL: "/api",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// 请求拦截：自动携带 JWT
client.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截：统一错误处理
client.interceptors.response.use(
  (response) => {
    const res = response.data as ApiResponse;
    if (res.code !== 200) {
      return Promise.reject(new Error(res.message || "请求失败"));
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    const msg = error.response?.data?.message || error.message || "网络错误";
    return Promise.reject(new Error(msg));
  }
);

// 包装请求：自动解包 ApiResponse.data
async function request<T>(config: Parameters<typeof client.request>[0]): Promise<T> {
  const res = await client.request<ApiResponse<T>>(config);
  return res.data.data;
}

export const http = {
  get: <T>(url: string, params?: Record<string, unknown>) =>
    request<T>({ method: "GET", url, params }),

  post: <T>(url: string, data?: unknown) =>
    request<T>({ method: "POST", url, data }),

  put: <T>(url: string, data?: unknown) =>
    request<T>({ method: "PUT", url, data }),

  delete: <T>(url: string) =>
    request<T>({ method: "DELETE", url }),
};

export default client;
