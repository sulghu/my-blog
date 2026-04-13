import client from "./client"
import type { ApiResponse } from "@/types"

export const settingsApi = {
  /** 获取所有站点设置 */
  async getAll(): Promise<Record<string, string>> {
    const res = await client.get<ApiResponse<Record<string, string>>>("/admin/site-settings")
    return res.data.data
  },

  /** 批量更新站点设置 */
  async batchUpdate(settings: Record<string, string>): Promise<void> {
    await client.put<ApiResponse<null>>("/admin/site-settings", settings)
  },
}
