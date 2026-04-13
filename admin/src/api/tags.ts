import { http } from "./client";
import type { TagDTO, TagVO } from "@/types";

export const tagApi = {
  list() {
    return http.get<TagVO[]>("/admin/tags");
  },

  getById(id: number) {
    return http.get<TagVO>(`/admin/tags/${id}`);
  },

  create(data: TagDTO) {
    return http.post<number>("/admin/tags", data);
  },

  update(id: number, data: TagDTO) {
    return http.put<void>(`/admin/tags/${id}`, data);
  },

  delete(id: number) {
    return http.delete<void>(`/admin/tags/${id}`);
  },
};
