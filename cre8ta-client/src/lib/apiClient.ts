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

function unwrapEnvelope<T>(payload: Record<string, unknown>): T {
  if (payload && typeof payload.data === 'object' && payload.data !== null) {
    return payload.data as T;
  }
  return payload as T;
}

export async function apiFetch<T = Record<string, unknown>>(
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

export interface RemoteUserRecord {
  id: string;
  name: string;
  email?: string;
  role: string;
  bio?: string | null;
  location?: string | null;
  avatar?: string | null;
  avatarUrl?: string | null;
  verified?: boolean;
  emailVerified?: boolean | string | null;
  creatorProfile?: {
    handle?: string | null;
    niches?: string[];
    followers?: number;
    engagementRate?: number;
    engagement?: number;
    avgRate?: number;
    monthlyViews?: number;
    completedCampaigns?: number;
    matchScore?: number;
    socialLinks?: SocialLinks | null;
  } | null;
  brandProfile?: {
    companyName?: string | null;
    industry?: string | null;
    website?: string | null;
    totalSpend?: number;
    avgEngagement?: number;
  } | null;
}

export interface AuthPayload {
  accessToken?: string;
  refreshToken?: string;
  token?: string;
  user?: RemoteUserRecord;
}

export const authApi = {
  async login(email: string, password: string): Promise<AuthPayload> {
    const raw = await apiFetch<Record<string, unknown>>('/auth/login', {
      method: 'POST',
      body: { email, password },
      skipAuth: true,
    });
    const data = unwrapEnvelope<AuthPayload>(raw);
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
  }): Promise<AuthPayload> {
    const raw = await apiFetch<Record<string, unknown>>('/auth/register', {
      method: 'POST',
      body: input,
      skipAuth: true,
    });
    const data = unwrapEnvelope<AuthPayload>(raw);
    const token = data.accessToken ?? data.token ?? null;
    if (token) setAuthTokens(token, data.refreshToken ?? null);
    return data;
  },

  async verifyEmail(token: string): Promise<{ success?: boolean; message?: string }> {
    return apiFetch(`/auth/verify/${encodeURIComponent(token.trim())}`, {
      method: 'GET',
      skipAuth: true,
    });
  },

  async resendVerification(): Promise<{ success?: boolean; message?: string }> {
    return apiFetch('/auth/resend-verification', {
      method: 'POST',
    });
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
  async getCurrentProfile(): Promise<{ user?: RemoteUserRecord }> {
    const raw = await apiFetch<Record<string, unknown>>('/users/profile');
    return unwrapEnvelope<{ user?: RemoteUserRecord }>(raw);
  },

  async listCreators(params?: { search?: string; category?: string }): Promise<{
    creators?: RemoteUserRecord[];
  }> {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.category) qs.set('niche', params.category);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    const raw = await apiFetch<Record<string, unknown>>(`/users/creators${suffix}`, {
      skipAuth: true,
    });
    return unwrapEnvelope<{ creators?: RemoteUserRecord[] }>(raw);
  },

  async updateProfile(input: { name: string; bio: string; location: string }) {
    const raw = await apiFetch<Record<string, unknown>>('/users/profile', {
      method: 'PUT',
      body: {
        name: input.name,
        bio: input.bio,
        location: input.location,
      },
    });
    return unwrapEnvelope<{ user?: RemoteUserRecord }>(raw);
  },

  async updateCreatorProfile(input: { niches?: CampaignCategory[]; socialLinks?: SocialLinks }) {
    const raw = await apiFetch<Record<string, unknown>>('/users/creator-profile', {
      method: 'PUT',
      body: {
        niches: input.niches,
        socialLinks: input.socialLinks,
      },
    });
    return unwrapEnvelope<Record<string, unknown>>(raw);
  },

  async updateBrandProfile(input: { companyName?: string; website?: string }) {
    const raw = await apiFetch<Record<string, unknown>>('/users/brand-profile', {
      method: 'PUT',
      body: {
        companyName: input.companyName,
        website: input.website || undefined,
      },
    });
    return unwrapEnvelope<Record<string, unknown>>(raw);
  },
};

export const campaignsApi = {
  async list(): Promise<{ campaigns?: Record<string, unknown>[] }> {
    const raw = await apiFetch<Record<string, unknown>>('/campaigns', {
      skipAuth: true,
    });
    return unwrapEnvelope<{ campaigns?: Record<string, unknown>[] }>(raw);
  },

  async myCampaigns(): Promise<{ campaigns?: Record<string, unknown>[] }> {
    const raw = await apiFetch<Record<string, unknown>>('/campaigns/brand/my-campaigns');
    return unwrapEnvelope<{ campaigns?: Record<string, unknown>[] }>(raw);
  },

  async create(input: {
    title: string;
    description: string;
    budget: number;
    category: CampaignCategory;
    platform: SocialPlatform;
    deliverables: number;
    deadline: string;
    requirements: string[];
    status?: 'active' | 'draft';
  }): Promise<{ campaign?: Record<string, unknown> }> {
    const raw = await apiFetch<Record<string, unknown>>('/campaigns', {
      method: 'POST',
      body: input,
    });
    return unwrapEnvelope<{ campaign?: Record<string, unknown> }>(raw);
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
  async apply(
    campaignId: string,
    proposal: string,
    proposedRate?: number
  ): Promise<{ application?: Record<string, unknown> }> {
    const raw = await apiFetch<Record<string, unknown>>(
      `/applications/${encodeURIComponent(campaignId)}/apply`,
      {
        method: 'POST',
        body: { proposal, proposedRate },
      }
    );
    return unwrapEnvelope<{ application?: Record<string, unknown> }>(raw);
  },

  async myApplications(): Promise<{ applications?: Record<string, unknown>[] }> {
    const raw = await apiFetch<Record<string, unknown>>('/applications/creator/my-applications');
    return unwrapEnvelope<{ applications?: Record<string, unknown>[] }>(raw);
  },

  updateStatus(applicationId: string, status: ApplicationStatus) {
    return apiFetch(`/applications/${encodeURIComponent(applicationId)}/status`, {
      method: 'PUT',
      body: { status },
    });
  },
};

export const paymentsApi = {
  async getEarnings(): Promise<{
    total?: number;
    summary?: { totalEarned?: number; paid?: number; pending?: number };
    transactions?: Record<string, unknown>[];
  }> {
    const raw = await apiFetch<Record<string, unknown>>('/payments/earnings');
    return unwrapEnvelope<{
      total?: number;
      summary?: { totalEarned?: number; paid?: number; pending?: number };
      transactions?: Record<string, unknown>[];
    }>(raw);
  },

  async withdraw(): Promise<{ settledAmount?: number; settledCount?: number }> {
    const raw = await apiFetch<Record<string, unknown>>('/payments/withdraw', {
      method: 'POST',
    });
    return unwrapEnvelope<{ settledAmount?: number; settledCount?: number }>(raw);
  },
};

export const analyticsApi = {
  async getCreatorDashboard(): Promise<{ analytics?: Record<string, number> }> {
    const raw = await apiFetch<Record<string, unknown>>('/analytics/creator/dashboard');
    return unwrapEnvelope<{ analytics?: Record<string, number> }>(raw);
  },

  async getBrandDashboard(): Promise<{ analytics?: Record<string, number> }> {
    const raw = await apiFetch<Record<string, unknown>>('/analytics/brand/dashboard');
    return unwrapEnvelope<{ analytics?: Record<string, number> }>(raw);
  },
};

export const aiApi = {
  async generate(input: {
    toolType: AIToolType;
    prompt: string;
    platform: SocialPlatform;
    tone: string;
  }): Promise<{ result: string; model?: string }> {
    const raw = await apiFetch<Record<string, unknown>>('/ai/generate', {
      method: 'POST',
      body: input,
    });
    const unwrapped = unwrapEnvelope<{ result?: string; model?: string }>(raw);
    return {
      result: unwrapped.result ?? (typeof raw.result === 'string' ? raw.result : ''),
      model: unwrapped.model ?? (typeof raw.model === 'string' ? raw.model : undefined),
    };
  },
};
