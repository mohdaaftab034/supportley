"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { api, setTokens, clearTokens, AuthUser, LoginResponse, RegisterResponse } from "@/lib/api";

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const router = useRouter();

  const fetchProfile = React.useCallback(async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
    if (!token) {
      setUser(null);
      clearTokens();
      setIsLoading(false);
      return;
    }
    const cached = typeof window !== "undefined" ? localStorage.getItem("userProfile") : null;
    if (cached) {
      try { setUser(JSON.parse(cached)); } catch {}
    }
    const res = await api.get<AuthUser>("/auth/me");
    if (res.success && res.data) {
      setUser(res.data);
      localStorage.setItem("userProfile", JSON.stringify(res.data));
    } else {
      setUser(null);
      clearTokens();
    }
    setIsLoading(false);
  }, []);

  React.useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  React.useEffect(() => {
    if (isLoading) return;
    if (user) return;
    const path = window.location.pathname;
    const isAuthPage = path === "/login" || path === "/signup" || path === "/forgot-password" || path.startsWith("/reset-password");
    if (!isAuthPage) {
      router.push("/login");
    }
  }, [isLoading, user, router]);

  const login = React.useCallback(async (email: string, password: string) => {
    const res = await api.post<LoginResponse>("/auth/login", { email, password }, { skipAuth: true });
    if (!res.success || !res.data) {
      return { success: false, error: res.error || "Login failed" };
    }
    setTokens(res.data.accessToken, res.data.refreshToken);
    setUser(res.data.user as unknown as AuthUser);
    const profile = await api.get<AuthUser>("/auth/me");
    if (profile.success && profile.data) {
      setUser(profile.data);
    }
    return { success: true };
  }, []);

  const register = React.useCallback(async (name: string, email: string, password: string) => {
    const res = await api.post<RegisterResponse>("/auth/register", { name, email, password }, { skipAuth: true });
    if (!res.success || !res.data) {
      return { success: false, error: res.error || "Registration failed" };
    }
    setTokens(res.data.accessToken, res.data.refreshToken);
    setUser(res.data.user as unknown as AuthUser);
    const profile = await api.get<AuthUser>("/auth/me");
    if (profile.success && profile.data) {
      setUser(profile.data);
    }
    return { success: true };
  }, []);

  const logout = React.useCallback(async () => {
    const refreshToken = typeof window !== "undefined" ? localStorage.getItem("refreshToken") : null;
    await api.post("/auth/logout", { refreshToken }).catch(() => {});
    clearTokens();
    setUser(null);
    router.push("/login");
  }, [router]);

  const refreshProfile = React.useCallback(async () => {
    await fetchProfile();
  }, [fetchProfile]);

  return (
    <AuthContext.Provider value={{ user, isLoading, isAuthenticated: !!user, login, register, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
