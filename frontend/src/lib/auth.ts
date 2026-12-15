import { apiRequest, clearAuthToken, getAuthToken, setAuthToken } from "./api";
import type { Admin, LoginResult } from "../types";

export function isAuthenticated(): boolean {
  return getAuthToken() !== null;
}

export async function login(email: string, password: string): Promise<Admin> {
  const result = await apiRequest<LoginResult>("/api/auth/login", {
    method: "POST",
    body: { email, password },
    auth: false,
  });
  setAuthToken(result.access_token);
  return result.admin;
}

export async function logout(): Promise<void> {
  try {
    if (getAuthToken()) {
      await apiRequest<{ message: string }>("/api/auth/logout", { method: "POST" });
    }
  } finally {
    clearAuthToken();
  }
}

export async function fetchCurrentAdmin(): Promise<Admin> {
  return apiRequest<Admin>("/api/auth/me");
}
