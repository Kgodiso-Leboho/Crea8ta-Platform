import { apiClient } from "./client";

export interface CreateCampaignPayload {
  title: string;
  description: string;
  budget: number;
  category: string;
  platform: string;
  niche?: string;
  deliverables: number;
  requirements: string[];
  deadline: string;
  startDate?: string;
  endDate?: string;
  maxCreators?: number;
}

export interface Campaign extends CreateCampaignPayload {
  id: string;
  status: "draft" | "active" | "completed" | string;
  brandId: string;
  createdAt?: string;
  applications?: { id: string; status?: string; creatorId?: string }[];
}

export interface CampaignApplication {
  id: string;
  status: string;
  campaign: Campaign;
  createdAt?: string;
}

const extractCampaigns = (res: unknown): Campaign[] => {
  const payload = res as {
    data?: { campaigns?: Campaign[] } | Campaign[];
    campaigns?: Campaign[];
  };
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.campaigns)) return payload.campaigns;
  if (Array.isArray(payload?.data)) return payload.data;
  if (payload?.data && !Array.isArray(payload.data) && Array.isArray(payload.data.campaigns)) {
    return payload.data.campaigns;
  }
  return [];
};

const extractSingleCampaign = (res: unknown): Campaign => {
  const payload = res as {
    data?: { campaign?: Campaign };
    campaign?: Campaign;
  } & Campaign;
  return payload?.data?.campaign || payload?.campaign || payload;
};

export const campaignService = {
  createCampaign: async (payload: CreateCampaignPayload): Promise<Campaign> => {
    const res = await apiClient<unknown>("/campaigns", {
      method: "POST",
      body: payload,
    });
    return extractSingleCampaign(res);
  },

  getCampaigns: async (): Promise<Campaign[]> => {
    const res = await apiClient<unknown>("/campaigns");
    return extractCampaigns(res);
  },

  getMyCampaigns: async (): Promise<Campaign[]> => {
    const res = await apiClient<unknown>("/campaigns/brand/my-campaigns");
    return extractCampaigns(res);
  },

  publishCampaign: async (id: string): Promise<Campaign> => {
    const res = await apiClient<unknown>(`/campaigns/${id}/publish`, {
      method: "POST",
    });
    return extractSingleCampaign(res);
  },

  closeCampaign: async (id: string): Promise<Campaign> => {
    const res = await apiClient<unknown>(`/campaigns/${id}/close`, {
      method: "POST",
    });
    return extractSingleCampaign(res);
  },

  deleteCampaign: (id: string) =>
    apiClient<{ success: boolean }>(`/campaigns/${id}`, {
      method: "DELETE",
    }),

  getMyApplications: async (): Promise<CampaignApplication[]> => {
    const res = await apiClient<
      CampaignApplication[] | { data?: { applications?: CampaignApplication[] }; applications?: CampaignApplication[] }
    >("/applications/creator/my-applications");
    if (Array.isArray(res)) return res;
    if (Array.isArray(res?.applications)) return res.applications;
    if (res?.data && Array.isArray(res.data.applications)) return res.data.applications;
    return [];
  },

  applyToCampaign: (campaignId: string, pitch?: string) =>
    apiClient<{ success?: boolean; message?: string }>("/applications", {
      method: "POST",
      body: { campaignId, ...(pitch ? { pitch } : {}) },
    }
  ),
};