import type {
  AIToolType,
  ApplicationStatus,
  CampaignCategory,
  SocialLinks,
  SocialPlatform,
  UserRole,
} from '../types/cre8ta';

const rawApiUrl = (import.meta.env.VITE_API_URL ?? '').trim();

export const API_BASE = (rawApiUrl || '/api').replace(/\/+$/, '');
export const isRemoteApiConfigured = rawApiUrl.length > 0;

// Keep authentication tokens strictly in JS memory (never localStorage or sessionStorage).
let memoryAccessToken: string | null = null;
let memoryRefreshToken: string | null = null;

export function setAuthTokens(accessToken: string | null, refreshToken?: string | null): void {
  memoryAccessToken = accessToken;
  if (refreshToken !== undefined) {
    memoryRefreshToken = refreshToken;
  }
}

export function getAccessToken(): string | null {
  return memoryAccessToken;
}

export function getRefreshToken(): string | null {
  return memoryRefreshToken;
}

export function clearAuthTokens(): void {
  memoryAccessToken = null;
  memoryRefreshToken = null;
}

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

interface ApiFetchOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  skipAuth?: boolean;
}

export async function apiFetch<T = unknown>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  const { body, headers: customHeaders, skipAuth = false, ...rest } = options;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE}${normalizedPath}`;

  const headers = new Headers(customHeaders);
  if (body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (!skipAuth && memoryAccessToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${memoryAccessToken}`);
  }

  const response = await fetch(url, {
    ...rest,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let payload: Record<string, unknown> = {};
  if (text) {
    try {
      payload = JSON.parse(text) as Record<string, unknown>;
    } catch {
      payload = { error: text };
    }
  }

  if (!response.ok) {
    const message =
      (typeof payload.error === 'string' && payload.error) ||
      (typeof payload.message === 'string' && payload.message) ||
      `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, payload.details);
  }

  return payload as T;
}

export interface AuthResponse {
  accessToken?: string;
  refreshToken?: string;
  token?: string;
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
    bio?: string | null;
    location?: string | null;
    avatar?: string | null;
    emailVerified?: boolean;
  };
}

export const authApi = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const data = await apiFetch<AuthResponse>('/auth/login', {
      method: 'POST',
      body: { email, password },
      skipAuth: true,
    });
    const token = data.accessToken ?? data.token ?? null;
    if (token) setAuthTokens(token, data.refreshToken ?? null);
    return data;
  },

  async register(input: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    companyName?: string;
  }): Promise<AuthResponse> {
    const data = await apiFetch<AuthResponse>('/auth/register', {
      method: 'POST',
      body: input,
      skipAuth: true,
    });
    const token = data.accessToken ?? data.token ?? null;
    if (token) setAuthTokens(token, data.refreshToken ?? null);
    return data;
  },

  async forgotPassword(email: string): Promise<{ message?: string }> {
    return apiFetch('/auth/forgot-password', {
      method: 'POST',
      body: { email },
      skipAuth: true,
    });
  },

  async logout(): Promise<void> {
    try {
      if (memoryAccessToken) {
        await apiFetch('/auth/logout', { method: 'POST' });
      }
    } finally {
      clearAuthTokens();
    }
  },
};

export const usersApi = {
  listCreators(params?: { search?: string; category?: string }) {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.category) qs.set('category', params.category);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiFetch<{ creators?: Record<string, unknown>[] }>(`/users/creators${suffix}`, {
      skipAuth: true,
    });
  },

  updateProfile(input: {
    name: string;
    bio: string;
    location: string;
    website?: string;
    companyName?: string;
    niches?: CampaignCategory[];
    socialLinks?: SocialLinks;
  }) {
    return apiFetch<{ user?: Record<string, unknown> }>('/users/profile', {
      method: 'PUT',
      body: {
        name: input.name,
        bio: input.bio,
        location: input.location,
        website: input.website,
        companyName: input.companyName,
        categories: input.niches,
        socialLinks: input.socialLinks,
      },
    });
  },
};

export const campaignsApi = {
  list() {
    return apiFetch<{ campaigns?: Record<string, unknown>[] }>('/campaigns', {
      skipAuth: true,
    });
  },

  create(input: {
    title: string;
    description: string;
    budget: number;
    category: CampaignCategory;
    platform: SocialPlatform;
    deliverables: number;
    deadline: string;
    requirements: string[];
    status?: 'active' | 'draft';
  }) {
    return apiFetch<{ campaign?: { id: string } }>('/campaigns', {
      method: 'POST',
      body: input,
    });
  },

  publish(campaignId: string) {
    return apiFetch(`/campaigns/${encodeURIComponent(campaignId)}/publish`, {
      method: 'POST',
    });
  },

  close(campaignId: string) {
    return apiFetch(`/campaigns/${encodeURIComponent(campaignId)}/close`, {
      method: 'POST',
    });
  },

  remove(campaignId: string) {
    return apiFetch(`/campaigns/${encodeURIComponent(campaignId)}`, {
      method: 'DELETE',
    });
  },
};

export const applicationsApi = {
  apply(campaignId: string, proposal: string, proposedRate?: number) {
    return apiFetch<{ application?: { id: string } }>(
      `/applications/${encodeURIComponent(campaignId)}/apply`,
      {
        method: 'POST',
        body: { proposal, proposedRate },
      }
    );
  },

  updateStatus(applicationId: string, status: ApplicationStatus) {
    return apiFetch(`/applications/${encodeURIComponent(applicationId)}/status`, {
      method: 'PUT',
      body: { status },
    });
  },
};

export const paymentsApi = {
  getEarnings() {
    return apiFetch('/payments/earnings');
  },

  withdraw() {
    return apiFetch<{ amount?: number; count?: number }>('/payments/withdraw', {
      method: 'POST',
    });
  },
};

export const aiApi = {
  generate(input: {
    toolType: AIToolType;
    prompt: string;
    platform: SocialPlatform;
    tone: string;
  }) {
    return apiFetch<{ result: string; model?: string }>('/ai/generate', {
      method: 'POST',
      body: input,
    });
  },
};
