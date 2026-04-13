import type { ApiResponse, PageResult } from '@/types';

const BASE_URL = '/api';

/**
 * 通用 HTTP 请求封装
 * - 自动解析 ApiResponse
 * - code !== 200 时抛出错误
 */
async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${res.statusText}`);
  }

  const json: ApiResponse<T> = await res.json();

  if (json.code !== 200) {
    throw new Error(json.message || '请求失败');
  }

  return json.data;
}

export const http = {
  get: <T>(path: string, params?: Record<string, string | number>) => {
    const searchParams = params
      ? '?' + new URLSearchParams(
          Object.entries(params).map(([k, v]) => [k, String(v)])
        ).toString()
      : '';
    return request<T>(path + searchParams);
  },

  post: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    }),

  put: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    }),

  delete: <T>(path: string) =>
    request<T>(path, { method: 'DELETE' }),
};

/** 重新导出 PageResult 类型方便使用 */
export type { PageResult };
