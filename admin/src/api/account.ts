import { http } from "./client";
import type { UserVO } from "@/types";

export interface UpdateProfileDTO {
  username?: string;
  nickname?: string;
  avatar?: string;
}

export interface ChangePasswordDTO {
  oldPassword: string;
  newPassword: string;
}

export const accountApi = {
  getProfile() {
    return http.get<UserVO>("/admin/account/profile");
  },
  updateProfile(data: UpdateProfileDTO) {
    return http.put<UserVO>("/admin/account/profile", data);
  },
  changePassword(data: ChangePasswordDTO) {
    return http.put<void>("/admin/account/password", data);
  },
};
