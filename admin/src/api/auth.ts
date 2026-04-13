import { http } from "./client";
import type { LoginDTO, LoginVO } from "@/types";

export const authApi = {
  login(data: LoginDTO) {
    return http.post<LoginVO>("/auth/login", data);
  },
};
