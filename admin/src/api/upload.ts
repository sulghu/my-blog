import client from "./client"
import type { ApiResponse } from "@/types"

export const uploadApi = {
  /** 上传图片，返回 { url, filename } */
  async uploadImage(file: File): Promise<{ url: string; filename: string }> {
    const formData = new FormData()
    formData.append("file", file)
    // Content-Type 设为 undefined 移除默认的 application/json，
    // 让 axios 检测到 FormData 后自动设置 multipart/form-data + boundary
    const res = await client.post<ApiResponse<{ url: string; filename: string }>>(
      "/admin/upload/image",
      formData,
      { headers: { "Content-Type": undefined } }
    )
    return res.data.data
  },
}
