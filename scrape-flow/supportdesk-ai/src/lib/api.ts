const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("accessToken");
}

function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("refreshToken");
}

export function setTokens(accessToken: string, refreshToken: string): void {
  localStorage.setItem("accessToken", accessToken);
  localStorage.setItem("refreshToken", refreshToken);
}

export function clearTokens(): void {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("currentWorkspaceId");
  localStorage.removeItem("userProfile");
}

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) {
      clearTokens();
      return null;
    }
    const json = await res.json();
    const newToken = json.data.accessToken;
    localStorage.setItem("accessToken", newToken);
    return newToken;
  } catch {
    clearTokens();
    return null;
  }
}

function getWorkspaceId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("currentWorkspaceId");
}

async function request<T = any>(
  method: string,
  path: string,
  body?: any,
  opts?: { skipAuth?: boolean }
): Promise<{ success: boolean; data?: T; error?: string }> {
  const headers: Record<string, string> = {};
  if (body && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (!opts?.skipAuth) {
    const token = getAccessToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  const workspaceId = getWorkspaceId();
  if (workspaceId) {
    headers["x-workspace-id"] = workspaceId;
  }

  const cacheBust = method === 'GET' ? `${path.includes('?') ? '&' : '?'}_t=${Date.now()}` : '';
  let res = await fetch(`${API_BASE}${path}${cacheBust}`, {
    method,
    headers,
    body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && !opts?.skipAuth) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      headers["Authorization"] = `Bearer ${newToken}`;
      res = await fetch(`${API_BASE}${path}`, {
        method,
        headers,
        body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
      });
    }
  }

  const json = await res.json();
  if (!res.ok) {
    return { success: false, error: json.error || json.message || "Request failed" };
  }
  return { success: true, data: json.data };
}

export const api = {
  get: <T = any>(path: string, opts?: { skipAuth?: boolean }) =>
    request<T>("GET", path, undefined, opts),
  post: <T = any>(path: string, body?: any, opts?: { skipAuth?: boolean }) =>
    request<T>("POST", path, body, opts),
  put: <T = any>(path: string, body?: any, opts?: { skipAuth?: boolean }) =>
    request<T>("PUT", path, body, opts),
  delete: <T = any>(path: string, opts?: { skipAuth?: boolean }) =>
    request<T>("DELETE", path, undefined, opts),
};

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  isEmailVerified: boolean;
  groqTrialUsed: number;
  isTrialExpired: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: { id: string; name: string; email: string };
}

export interface RegisterResponse {
  accessToken: string;
  refreshToken: string;
  user: { id: string; name: string; email: string };
  workspace: { id: string; name: string; slug: string };
  chatbot: { id: string; name: string };
}
