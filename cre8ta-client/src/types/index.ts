export type UserRole = "creator" | "brand";

export type PageRoute =
  | "landing"
  | "login"
  | "register"
  | "verify-email"
  | "reset-password"
  | "creator-dashboard"
  | "brand-dashboard"
  | "marketplace"
  | "ai-tools"
  | "creator-profile";

export interface CreatorProfile {
  followers?: number;
  totalEarnings?: number;
  monthlyViews?: number;
  activeCampaigns?: number;
  engagement?: number;
  avgRate?: number;
  niches?: string[];
  socialLinks?: Record<string, string>;
}

export interface BrandMetrics {
  activeCampaigns?: number;
  totalApplications?: number;
  totalSpend?: number;
  avgEngagement?: number;
}

export interface BrandProfile {
  companyName?: string;
  industry?: string;
  website?: string;
  metrics?: BrandMetrics;
}

export interface User {
  id: string | number;
  name?: string;
  firstName?: string;
  first_name?: string;
  email: string;
  role: UserRole;
  bio?: string;
  location?: string;
  avatar?: string;
  verified?: boolean;
  emailVerified?: boolean;
  is_verified?: boolean;
  creatorProfile?: CreatorProfile;
  brandProfile?: BrandProfile;
}