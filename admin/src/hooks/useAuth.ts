import { useState, useCallback, useEffect } from "react";
import type { UserVO } from "@/types";
import { authApi } from "@/api";

export function useAuth() {
  const [user, setUser] = useState<UserVO | null>(() => {
    try {
      const saved = localStorage.getItem("user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);

  const login = useCallback(async (username: string, password: string) => {
    setLoading(true);
    try {
      const res = await authApi.login({ username, password });
      localStorage.setItem("token", res.token);
      localStorage.setItem("user", JSON.stringify(res.user));
      setUser(res.user);
      return res;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }, []);

  // 验证 token 是否存在
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token && user) {
      setUser(null);
    }
  }, [user]);

  return {
    user,
    loading,
    login,
    logout,
    updateUser: setUser,
    isAuthenticated: !!user && !!localStorage.getItem("token"),
  };
}
