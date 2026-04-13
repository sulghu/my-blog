import { http } from "./client";
import type { PageResult, PostDTO, PostVO } from "@/types";

export const postApi = {
  list(params?: { page?: number; size?: number; status?: string }) {
    return http.get<PageResult<PostVO>>("/admin/posts", params as Record<string, unknown>);
  },

  getById(id: number) {
    return http.get<PostVO>(`/admin/posts/${id}`);
  },

  create(data: PostDTO) {
    return http.post<number>("/admin/posts", data);
  },

  update(id: number, data: PostDTO) {
    return http.put<void>(`/admin/posts/${id}`, data);
  },

  delete(id: number) {
    return http.delete<void>(`/admin/posts/${id}`);
  },
};
