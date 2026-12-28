export type UserRole = 'creator' | 'brand';

export type SocialPlatform = 'Instagram' | 'TikTok' | 'YouTube' | 'X';

export type CampaignCategory =
  | 'Fashion'
  | 'Tech'
  | 'Food'
  | 'Travel'
  | 'Lifestyle'
  | 'Fitness';

export type CampaignStatus = 'active' | 'draft' | 'closed';

export type ApplicationStatus = 'pending' | 'accepted' | 'declined';

export type TransactionStatus = 'paid' | 'pending';

export type AnalyticsPeriod = 'weekly' | 'monthly' | 'yearly';

export type AIToolType = 'caption' | 'idea' | 'profile' | 'pitch';

export interface SocialLinks {
  instagram?: string;
  tiktok?: string;
  youtube?: string;
  twitter?: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  brand: string;
  platform: SocialPlatform;
  views: string;
  engagement: string;
  coverImage?: string;
}

export interface BrandReview {
  id: string;
  brandName: string;
  campaignTitle: string;
  quote: string;
  rating: number;
  date: string;
}

export interface CreatorProfile {
  handle: string;
  niches: CampaignCategory[];
  followers: number;
  engagement: number;
  avgRate: number;
  monthlyViews: number;
  completedCampaigns: number;
  matchScore: number;
  socialLinks: SocialLinks;
  portfolio: PortfolioItem[];
  reviews: BrandReview[];
}

export interface BrandProfile {
  companyName: string;
  industry: string;
  website: string;
  totalSpend: number;
  avgEngagement: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  location: string;
  bio: string;
  avatar?: string;
  emailVerified: boolean;
  creatorProfile?: CreatorProfile;
  brandProfile?: BrandProfile;
}

export interface Campaign {
  id: string;
  brandId: string;
  brandName: string;
  title: string;
  description: string;
  budget: number;
  category: CampaignCategory;
  platform: SocialPlatform;
  deliverables: number;
  deadline: string;
  status: CampaignStatus;
  requirements: string[];
  coverImage?: string;
  createdAt: string;
}

export interface Application {
  id: string;
  campaignId: string;
  creatorId: string;
  creatorName: string;
  creatorHandle: string;
  creatorAvatar?: string;
  creatorFollowers: number;
  creatorEngagement: number;
  pitch: string;
  status: ApplicationStatus;
  createdAt: string;
}

export interface Transaction {
  id: string;
  brandName: string;
  campaignTitle: string;
  amount: number;
  status: TransactionStatus;
  date: string;
  reference: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  type: 'application' | 'campaign' | 'payout' | 'invite' | 'profile';
}

export interface AnalyticsSeriesPoint {
  label: string;
  value: number;
}

export interface AnalyticsSnapshot {
  summary: {
    reach: string;
    reachDelta: string;
    engagement: string;
    engagementDelta: string;
    submissions: string;
    submissionsDelta: string;
    collabs: string;
    collabsDelta: string;
  };
  trend: AnalyticsSeriesPoint[];
  demographics: {
    age: Record<string, number>;
    location: Record<string, number>;
  };
}

export type RoutePage =
  | 'landing'
  | 'login'
  | 'register'
  | 'verify-email'
  | 'creator-dashboard'
  | 'brand-dashboard'
  | 'marketplace'
  | 'ai-tools'
  | 'creator-profile';

export type CreatorSection =
  | 'overview'
  | 'marketplace'
  | 'applications'
  | 'ai-tools'
  | 'analytics'
  | 'earnings'
  | 'profile';

export type BrandSection =
  | 'brand-overview'
  | 'campaigns'
  | 'create-campaign'
  | 'discover'
  | 'marketplace'
  | 'analytics';
