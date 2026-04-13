import client from "./client"
import type { ApiResponse } from "@/types"

/** 作者个人资料（与站点设置解耦） */
export interface AuthorProfileData {
  id?: number
  avatarUrl: string
  authorName: string
  authorTitle: string
  bio: string
  techStack: string
  email: string
  location: string
  githubUrl: string
}

export const authorProfileApi = {
  /** 获取作者资料 */
  async getProfile(): Promise<AuthorProfileData> {
    const res = await client.get<ApiResponse<AuthorProfileData>>("/admin/author-profile")
    return res.data.data
  },

  /** 更新作者资料（增量更新，只更新非 null 字段） */
  async updateProfile(profile: Partial<AuthorProfileData>): Promise<AuthorProfileData> {
    const res = await client.put<ApiResponse<AuthorProfileData>>("/admin/author-profile", profile)
    return res.data.data
  },
}
