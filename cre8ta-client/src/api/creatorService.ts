import { apiClient } from "./client";
import type { User } from "../types";

export interface UpdateProfilePayload {
  name: string;
  bio: string;
  location: string;
  website?: string;
  niches?: string[];
  socialLinks?: {
    instagram?: string;
    tiktok?: string;
    youtube?: string;
    twitter?: string;
  };
}

type RawUser = User & { avatarUrl?: string };

const normalizeUser = (raw: RawUser): User => ({
  ...raw,
  avatar: raw.avatar || raw.avatarUrl,
});

export const creatorService = {
  getCreators: async (): Promise<User[]> => {
    const res = await apiClient<{ creators?: RawUser[] } | RawUser[]>("/users/creators");
    const list = Array.isArray(res) ? res : Array.isArray(res?.creators) ? res.creators : [];
    return list.map(normalizeUser);
  },

  getCreatorById: async (creatorId: string | number): Promise<User> => {
    const res = await apiClient<{ user?: RawUser } & RawUser>(`/users/creators/${creatorId}`);
    return normalizeUser(res?.user || res);
  },

  updateFullProfile: async (role: User["role"], payload: UpdateProfilePayload): Promise<User> => {
    const basePromise = apiClient("/users/profile", {
      method: "PUT",
      body: {
        name: payload.name,
        bio: payload.bio,
        location: payload.location,
      },
    });

    const roleEndpoint =
      role === "creator" ? "/users/profile/creator" : "/users/profile/brand";

    const roleBody =
      role === "creator"
        ? { niches: payload.niches ?? [], socialLinks: payload.socialLinks ?? {} }
        : { website: payload.website ?? "" };

    const rolePromise = apiClient(roleEndpoint, {
      method: "PUT",
      body: roleBody,
    });

    await Promise.all([basePromise, rolePromise]);

    const refreshed = await apiClient<{ user?: RawUser } & RawUser>("/users/profile");
    return normalizeUser(refreshed?.user || refreshed);
  },
};