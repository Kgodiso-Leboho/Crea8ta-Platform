import { apiClient } from "./client";
import type { User, UserRole } from "../types";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  companyName?: string;
}

type RawUser = User & { avatarUrl?: string };

interface UnwrappedAuthResponse {
  token?: string;
  accessToken?: string;
  user?: RawUser;
}

const normalizeUser = (raw: RawUser): User => ({
  ...raw,
  avatar: raw.avatar || raw.avatarUrl,
});

export const authService = {
  login: async (credentials: LoginCredentials) => {
    const res = await apiClient<UnwrappedAuthResponse>("/auth/login", {
      method: "POST",
      body: credentials,
    });
    const token = res?.accessToken || res?.token || "";
    const rawUser = res?.user;
    return {
      token,
      accessToken: token,
      user: rawUser ? normalizeUser(rawUser) : null,
    };
  },

  register: async (payload: RegisterPayload) => {
    const res = await apiClient<UnwrappedAuthResponse>("/auth/register", {
      method: "POST",
      body: payload,
    });
    const token = res?.accessToken || res?.token || "";
    const rawUser = res?.user;
    return {
      token,
      accessToken: token,
      user: rawUser ? normalizeUser(rawUser) : null,
    };
  },

  getCurrentUser: async (): Promise<User> => {
    const res = await apiClient<{ user?: RawUser } & RawUser>("/users/profile");
    const raw = res?.user || res;
    return normalizeUser(raw);
  },

  forgotPassword: (email: string) =>
    apiClient<{ success?: boolean; message?: string }>("/auth/forgot-password", {
      method: "POST",
      body: { email },
    }),

  resetPassword: (token: string, password: string, confirmPassword = password) =>
    apiClient<{ success?: boolean; message?: string }>("/auth/reset-password", {
      method: "POST",
      body: { token, password, confirmPassword },
    }),

  updatePassword: (currentPassword: string, newPassword: string) =>
    apiClient<{ success?: boolean; message?: string }>("/auth/update-password", {
      method: "PUT",
      body: { currentPassword, newPassword },
    }),

  verifyEmail: (token: string) =>
    apiClient<{ success?: boolean; message?: string }>(
      `/auth/verify-email/${encodeURIComponent(token)}`
    ),
};