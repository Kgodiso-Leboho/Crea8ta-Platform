import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  SEED_ACTIVITY,
  SEED_APPLICATIONS,
  SEED_BRAND_USER,
  SEED_CAMPAIGNS,
  SEED_CREATORS,
  SEED_TRANSACTIONS,
} from '../data/seedData';
import {
  applicationsApi,
  authApi,
  campaignsApi,
  clearAuthTokens,
  getAccessToken,
  isRemoteApiConfigured,
  paymentsApi,
  usersApi,
  type RemoteUserRecord,
} from '../lib/apiClient';
import type {
  ActivityItem,
  Application,
  ApplicationStatus,
  Campaign,
  CampaignCategory,
  SocialLinks,
  SocialPlatform,
  Transaction,
  User,
  UserRole,
} from '../types/cre8ta';

const STORAGE_KEY = 'cre8ta_workspace_v2';

interface PersistedState {
  currentUser: User | null;
  creators: User[];
  campaigns: Campaign[];
  applications: Application[];
  transactions: Transaction[];
  activity: ActivityItem[];
  invitedCreatorIds: string[];
}

interface UpdateProfileInput {
  name: string;
  bio: string;
  location: string;
  website?: string;
  companyName?: string;
  niches?: CampaignCategory[];
  socialLinks?: SocialLinks;
}

interface CreateCampaignInput {
  title: string;
  description: string;
  budget: number;
  category: CampaignCategory;
  platform: SocialPlatform;
  deliverables: number;
  deadline: string;
  requirements: string[];
  status?: 'active' | 'draft';
}

export type AuthResult = { ok: true; user: User } | { ok: false; error: string };

interface Cre8taContextValue {
  user: User | null;
  creators: User[];
  campaigns: Campaign[];
  applications: Application[];
  transactions: Transaction[];
  activity: ActivityItem[];
  invitedCreatorIds: string[];
  isLiveBackend: boolean;
  login: (email: string, password: string, preferredRole?: UserRole) => Promise<AuthResult>;
  register: (name: string, email: string, role: UserRole, password: string) => Promise<AuthResult>;
  enterDemoWorkspace: (role: UserRole) => User;
  switchRole: (role: UserRole) => User;
  logout: () => void;
  verifyEmail: (token: string) => Promise<{ ok: boolean; message: string }>;
  resendVerificationEmail: () => Promise<{ ok: boolean; message: string }>;
  refreshUser: () => Promise<User | null>;
  updateProfile: (input: UpdateProfileInput) => User | null;
  applyToCampaign: (campaignId: string, pitch: string) => { ok: boolean; message: string };
  createCampaign: (input: CreateCampaignInput) => Campaign;
  publishCampaign: (campaignId: string) => void;
  closeCampaign: (campaignId: string) => void;
  deleteCampaign: (campaignId: string) => void;
  updateApplicationStatus: (applicationId: string, status: ApplicationStatus) => void;
  toggleInviteCreator: (creatorId: string) => boolean;
  withdrawPendingFunds: () => { amount: number; count: number };
}

const VALID_CATEGORIES = new Set<CampaignCategory>([
  'Fashion',
  'Tech',
  'Food',
  'Travel',
  'Lifestyle',
  'Fitness',
]);

const VALID_PLATFORMS = new Set<SocialPlatform>(['Instagram', 'TikTok', 'YouTube', 'X']);

function normalizeCategory(value: unknown): CampaignCategory {
  const s = String(value ?? '').trim();
  for (const cat of VALID_CATEGORIES) {
    if (cat.toLowerCase() === s.toLowerCase()) return cat;
  }
  return 'Lifestyle';
}

function normalizePlatform(value: unknown): SocialPlatform {
  const s = String(value ?? '').trim();
  for (const plat of VALID_PLATFORMS) {
    if (plat.toLowerCase() === s.toLowerCase()) return plat;
  }
  return 'Instagram';
}

function mapRemoteUser(raw: RemoteUserRecord): User {
  const role: UserRole = raw.role === 'brand' ? 'brand' : 'creator';
  const name = raw.name || 'Cre8ta User';
  const defaultHandle = `@${name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'creator'}`;
  const rawNiches = Array.isArray(raw.creatorProfile?.niches)
    ? raw.creatorProfile!.niches.map(normalizeCategory)
    : [];

  return {
    id: raw.id,
    name,
    email: raw.email ?? '',
    role,
    location: raw.location || 'South Africa',
    bio: raw.bio || '',
    avatar: raw.avatarUrl || raw.avatar || undefined,
    emailVerified: Boolean(raw.verified || raw.emailVerified),
    creatorProfile:
      role === 'creator'
        ? {
            handle: raw.creatorProfile?.handle || defaultHandle,
            niches: rawNiches.length > 0 ? rawNiches : ['Lifestyle'],
            followers: Number(raw.creatorProfile?.followers) || 0,
            engagement:
              Number(raw.creatorProfile?.engagementRate ?? raw.creatorProfile?.engagement) || 0,
            avgRate: Number(raw.creatorProfile?.avgRate) || 0,
            monthlyViews: Number(raw.creatorProfile?.monthlyViews) || 0,
            completedCampaigns: Number(raw.creatorProfile?.completedCampaigns) || 0,
            matchScore: Number(raw.creatorProfile?.matchScore) || 85,
            socialLinks: (raw.creatorProfile?.socialLinks as SocialLinks) || {},
            portfolio: [],
            reviews: [],
          }
        : undefined,
    brandProfile:
      role === 'brand'
        ? {
            companyName: raw.brandProfile?.companyName || name,
            industry: raw.brandProfile?.industry || 'Consumer Brand',
            website: raw.brandProfile?.website || '',
            totalSpend: Number(raw.brandProfile?.totalSpend) || 0,
            avgEngagement: Number(raw.brandProfile?.avgEngagement) || 0,
          }
        : undefined,
  };
}

function mapRemoteCampaign(raw: Record<string, unknown>): Campaign | null {
  if (typeof raw.id !== 'string' || typeof raw.title !== 'string') return null;
  const rawStatus = String(raw.status ?? 'active');
  const status: Campaign['status'] =
    rawStatus === 'draft'
      ? 'draft'
      : rawStatus === 'closed' || rawStatus === 'completed'
        ? 'closed'
        : 'active';
  const brandObj = raw.brand as
    | { name?: string; brandProfile?: { companyName?: string } }
    | undefined;

  return {
    id: raw.id,
    brandId: typeof raw.brandId === 'string' ? raw.brandId : '',
    brandName:
      (typeof raw.brandName === 'string' && raw.brandName) ||
      brandObj?.brandProfile?.companyName ||
      brandObj?.name ||
      'Cre8ta Brand',
    title: raw.title,
    description: typeof raw.description === 'string' ? raw.description : '',
    budget: Number(raw.budget) || 0,
    category: normalizeCategory(raw.category),
    platform: normalizePlatform(raw.platform),
    deliverables: Math.max(1, Number(raw.deliverables) || 1),
    deadline:
      typeof raw.deadline === 'string'
        ? raw.deadline.slice(0, 10)
        : new Date().toISOString().slice(0, 10),
    status,
    requirements: Array.isArray(raw.requirements)
      ? raw.requirements.filter((item): item is string => typeof item === 'string')
      : [],
    createdAt:
      typeof raw.createdAt === 'string'
        ? raw.createdAt.slice(0, 10)
        : new Date().toISOString().slice(0, 10),
  };
}

function mapRemoteApplication(
  raw: Record<string, unknown>,
  fallbackCampaignId?: string,
  fallbackCreator?: User | null
): Application | null {
  if (typeof raw.id !== 'string') return null;
  const campaignId =
    (typeof raw.campaignId === 'string' && raw.campaignId) ||
    fallbackCampaignId ||
    ((raw.campaign as { id?: string } | undefined)?.id ?? '');
  if (!campaignId) return null;

  const creator = raw.creator as RemoteUserRecord | undefined;
  const creatorName = creator?.name || fallbackCreator?.name || 'Creator';
  const creatorHandle =
    creator?.creatorProfile?.handle ||
    fallbackCreator?.creatorProfile?.handle ||
    `@${creatorName.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;
  const rawStatus = String(raw.status ?? 'pending');
  const status: ApplicationStatus =
    rawStatus === 'accepted'
      ? 'accepted'
      : rawStatus === 'rejected' || rawStatus === 'declined'
        ? 'declined'
        : 'pending';

  return {
    id: raw.id,
    campaignId,
    creatorId:
      (typeof raw.creatorId === 'string' && raw.creatorId) ||
      creator?.id ||
      fallbackCreator?.id ||
      '',
    creatorName,
    creatorHandle,
    creatorAvatar: creator?.avatarUrl || creator?.avatar || fallbackCreator?.avatar,
    creatorFollowers:
      Number(creator?.creatorProfile?.followers ?? fallbackCreator?.creatorProfile?.followers) || 0,
    creatorEngagement:
      Number(
        creator?.creatorProfile?.engagementRate ??
          creator?.creatorProfile?.engagement ??
          fallbackCreator?.creatorProfile?.engagement
      ) || 0,
    pitch:
      (typeof raw.proposal === 'string' && raw.proposal) ||
      (typeof raw.pitch === 'string' && raw.pitch) ||
      '',
    status,
    createdAt:
      typeof raw.submittedAt === 'string'
        ? raw.submittedAt.slice(0, 10)
        : typeof raw.createdAt === 'string'
          ? raw.createdAt.slice(0, 10)
          : new Date().toISOString().slice(0, 10),
  };
}

function mapRemoteTransaction(raw: Record<string, unknown>): Transaction | null {
  if (typeof raw.id !== 'string') return null;
  return {
    id: raw.id,
    brandName: typeof raw.brandName === 'string' ? raw.brandName : 'Cre8ta Brand',
    campaignTitle: typeof raw.campaignTitle === 'string' ? raw.campaignTitle : 'Campaign',
    amount: Number(raw.amount) || 0,
    status: raw.status === 'paid' || raw.status === 'completed' ? 'paid' : 'pending',
    date:
      typeof raw.date === 'string'
        ? raw.date.slice(0, 10)
        : new Date().toISOString().slice(0, 10),
    reference: typeof raw.reference === 'string' ? raw.reference : raw.id.slice(0, 10).toUpperCase(),
  };
}

function loadInitialState(): PersistedState {
  // In live production (VITE_API_URL set), never inject pre-written seed data into the workspace.
  if (isRemoteApiConfigured) {
    return {
      currentUser: null,
      creators: [],
      campaigns: [],
      applications: [],
      transactions: [],
      activity: [],
      invitedCreatorIds: [],
    };
  }

  const defaults: PersistedState = {
    currentUser: null,
    creators: SEED_CREATORS,
    campaigns: SEED_CAMPAIGNS,
    applications: SEED_APPLICATIONS,
    transactions: SEED_TRANSACTIONS,
    activity: SEED_ACTIVITY,
    invitedCreatorIds: [],
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      currentUser: parsed.currentUser ?? null,
      creators:
        Array.isArray(parsed.creators) && parsed.creators.length > 0
          ? parsed.creators
          : defaults.creators,
      campaigns:
        Array.isArray(parsed.campaigns) && parsed.campaigns.length > 0
          ? parsed.campaigns
          : defaults.campaigns,
      applications: Array.isArray(parsed.applications)
        ? parsed.applications
        : defaults.applications,
      transactions: Array.isArray(parsed.transactions)
        ? parsed.transactions
        : defaults.transactions,
      activity: Array.isArray(parsed.activity) ? parsed.activity : defaults.activity,
      invitedCreatorIds: Array.isArray(parsed.invitedCreatorIds)
        ? parsed.invitedCreatorIds
        : [],
    };
  } catch {
    return defaults;
  }
}

const Cre8taContext = createContext<Cre8taContextValue | null>(null);

export function Cre8taProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);

  useEffect(() => {
    if (isRemoteApiConfigured) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted iframe contexts
    }
  }, [state]);

  // Hydrate live public marketplace campaigns and creators from Render PostgreSQL.
  const hydratePublicData = useCallback(async () => {
    if (!isRemoteApiConfigured) return;
    const [campaignsResult, creatorsResult] = await Promise.allSettled([
      campaignsApi.list(),
      usersApi.listCreators(),
    ]);

    setState((prev) => {
      let nextCampaigns = prev.campaigns;
      let nextCreators = prev.creators;

      if (campaignsResult.status === 'fulfilled' && Array.isArray(campaignsResult.value.campaigns)) {
        const publicMapped = campaignsResult.value.campaigns
          .map(mapRemoteCampaign)
          .filter((item): item is Campaign => item !== null);
        // Preserve any private drafts owned by the signed-in brand alongside public campaigns
        const privateDrafts = prev.campaigns.filter(
          (c) => c.status === 'draft' && !publicMapped.some((p) => p.id === c.id)
        );
        nextCampaigns = [...privateDrafts, ...publicMapped];
      }

      if (creatorsResult.status === 'fulfilled' && Array.isArray(creatorsResult.value.creators)) {
        nextCreators = creatorsResult.value.creators.map(mapRemoteUser);
      }

      return {
        ...prev,
        campaigns: nextCampaigns,
        creators: nextCreators,
      };
    });
  }, []);

  // Hydrate authenticated user's private campaigns, applications, and ZAR earnings from PostgreSQL.
  const hydrateUserWorkspace = useCallback(async (signedInUser: User) => {
    if (!isRemoteApiConfigured || !getAccessToken()) return;

    if (signedInUser.role === 'creator') {
      const [appsResult, earningsResult] = await Promise.allSettled([
        applicationsApi.myApplications(),
        paymentsApi.getEarnings(),
      ]);

      setState((prev) => {
        const nextApplications =
          appsResult.status === 'fulfilled' && Array.isArray(appsResult.value.applications)
            ? appsResult.value.applications
                .map((item) => mapRemoteApplication(item, undefined, signedInUser))
                .filter((item): item is Application => item !== null)
            : [];

        const nextTransactions =
          earningsResult.status === 'fulfilled' && Array.isArray(earningsResult.value.transactions)
            ? earningsResult.value.transactions
                .map(mapRemoteTransaction)
                .filter((item): item is Transaction => item !== null)
            : [];

        return {
          ...prev,
          applications: nextApplications,
          transactions: nextTransactions,
        };
      });
    } else {
      const brandCampaignsResult = await Promise.allSettled([campaignsApi.myCampaigns()]);
      const first = brandCampaignsResult[0];
      if (first.status === 'fulfilled' && Array.isArray(first.value.campaigns)) {
        const rawBrandCampaigns = first.value.campaigns;
        const brandMapped = rawBrandCampaigns
          .map(mapRemoteCampaign)
          .filter((item): item is Campaign => item !== null);

        const brandApplications: Application[] = [];
        for (const rawCamp of rawBrandCampaigns) {
          const campId = typeof rawCamp.id === 'string' ? rawCamp.id : undefined;
          const nestedApps = Array.isArray(rawCamp.applications)
            ? (rawCamp.applications as Record<string, unknown>[])
            : [];
          for (const rawApp of nestedApps) {
            const mapped = mapRemoteApplication(rawApp, campId);
            if (mapped) brandApplications.push(mapped);
          }
        }

        setState((prev) => {
          const brandIds = new Set(brandMapped.map((c) => c.id));
          return {
            ...prev,
            campaigns: [...brandMapped, ...prev.campaigns.filter((c) => !brandIds.has(c.id))],
            applications: brandApplications,
          };
        });
      }
    }
  }, []);

  useEffect(() => {
    if (!isRemoteApiConfigured) return;
    void hydratePublicData();
  }, [hydratePublicData]);

  const login = useCallback(
    async (email: string, password: string, preferredRole?: UserRole): Promise<AuthResult> => {
      const normalized = email.trim().toLowerCase();

      if (isRemoteApiConfigured) {
        try {
          const res = await authApi.login(normalized, password);
          if (!res.user) {
            return { ok: false, error: 'Unable to sign in. Please try again.' };
          }
          const mappedUser = mapRemoteUser(res.user);
          setState((prev) => ({
            ...prev,
            currentUser: mappedUser,
            applications: [],
            transactions: [],
            activity: [
              {
                id: `act-${Date.now()}`,
                title: `Signed in as ${mappedUser.name}`,
                detail: 'Connected to your live Cre8ta workspace.',
                timestamp: 'Just now',
                type: 'profile',
              },
            ],
          }));
          await Promise.allSettled([hydratePublicData(), hydrateUserWorkspace(mappedUser)]);
          return { ok: true, user: mappedUser };
        } catch (err: unknown) {
          const message =
            err instanceof Error ? err.message : 'Unable to reach the server. Please try again.';
          return { ok: false, error: message };
        }
      }

      const existingCreator = state.creators.find((c) => c.email.toLowerCase() === normalized);
      let loggedIn: User;

      if (existingCreator) {
        loggedIn = existingCreator;
      } else if (
        normalized === SEED_BRAND_USER.email.toLowerCase() ||
        preferredRole === 'brand' ||
        normalized.includes('brand') ||
        normalized.includes('agency')
      ) {
        loggedIn = {
          ...SEED_BRAND_USER,
          email: normalized || SEED_BRAND_USER.email,
        };
      } else {
        loggedIn = {
          ...SEED_CREATORS[0],
          email: normalized || SEED_CREATORS[0].email,
        };
      }

      setState((prev) => ({ ...prev, currentUser: loggedIn }));
      return { ok: true, user: loggedIn };
    },
    [hydratePublicData, hydrateUserWorkspace, state.creators]
  );

  const register = useCallback(
    async (
      name: string,
      email: string,
      role: UserRole,
      password: string
    ): Promise<AuthResult> => {
      const cleanName = name.trim();
      const normalizedEmail = email.trim().toLowerCase();

      if (isRemoteApiConfigured) {
        try {
          const res = await authApi.register({
            name: cleanName,
            email: normalizedEmail,
            password,
            role,
            companyName: role === 'brand' ? cleanName : undefined,
          });
          if (!res.user) {
            return { ok: false, error: 'Unable to create account. Please try again.' };
          }
          const mappedUser = mapRemoteUser(res.user);
          setState((prev) => ({
            ...prev,
            currentUser: mappedUser,
            creators:
              mappedUser.role === 'creator'
                ? [mappedUser, ...prev.creators.filter((c) => c.id !== mappedUser.id)]
                : prev.creators,
            applications: [],
            transactions: [],
            activity: [
              {
                id: `act-${Date.now()}`,
                title: `Welcome to Cre8ta, ${mappedUser.name}`,
                detail:
                  mappedUser.role === 'brand'
                    ? 'Your brand workspace is ready. Publish your first brief to start receiving creator pitches.'
                    : 'Complete your bio and social handles to raise your brand match score.',
                timestamp: 'Just now',
                type: 'profile',
              },
            ],
          }));
          await Promise.allSettled([hydratePublicData(), hydrateUserWorkspace(mappedUser)]);
          return { ok: true, user: mappedUser };
        } catch (err: unknown) {
          const message =
            err instanceof Error ? err.message : 'Unable to create account right now.';
          return { ok: false, error: message };
        }
      }

      const optimisticId = `${role}-${Date.now()}`;
      const handle = `@${cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'creator'}`;
      const newUser: User =
        role === 'brand'
          ? {
              id: optimisticId,
              name: cleanName,
              email: normalizedEmail,
              role: 'brand',
              location: 'Johannesburg, Gauteng',
              bio: 'South African brand collaborating with verified creators on Cre8ta.',
              emailVerified: true,
              brandProfile: {
                companyName: cleanName,
                industry: 'Consumer Brand',
                website: '',
                totalSpend: 0,
                avgEngagement: 0,
              },
            }
          : {
              id: optimisticId,
              name: cleanName,
              email: normalizedEmail,
              role: 'creator',
              location: 'Johannesburg, Gauteng',
              bio: '',
              emailVerified: true,
              creatorProfile: {
                handle,
                niches: ['Lifestyle'],
                followers: 18500,
                engagement: 5.4,
                avgRate: 6500,
                monthlyViews: 140000,
                completedCampaigns: 0,
                matchScore: 86,
                socialLinks: {},
                portfolio: [],
                reviews: [],
              },
            };

      setState((prev) => ({
        ...prev,
        currentUser: newUser,
        creators: role === 'creator' ? [newUser, ...prev.creators] : prev.creators,
        activity: [
          {
            id: `act-${Date.now()}`,
            title: `Welcome to Cre8ta, ${cleanName}`,
            detail:
              role === 'brand'
                ? 'Your brand workspace is ready. Publish your first brief to start receiving creator pitches.'
                : 'Complete your bio and social handles to raise your brand match score.',
            timestamp: 'Just now',
            type: 'profile',
          },
          ...prev.activity,
        ],
      }));

      return { ok: true, user: newUser };
    },
    [hydratePublicData, hydrateUserWorkspace]
  );

  const enterDemoWorkspace = useCallback(
    (role: UserRole): User => {
      clearAuthTokens();
      const target = role === 'brand' ? SEED_BRAND_USER : state.creators[0] ?? SEED_CREATORS[0];
      setState((prev) => ({ ...prev, currentUser: target }));
      return target;
    },
    [state.creators]
  );

  const switchRole = useCallback(
    (role: UserRole): User => {
      clearAuthTokens();
      const target = role === 'brand' ? SEED_BRAND_USER : state.creators[0] ?? SEED_CREATORS[0];
      setState((prev) => ({ ...prev, currentUser: target }));
      return target;
    },
    [state.creators]
  );

  const logout = useCallback(() => {
    void authApi.logout().catch(() => undefined);
    setState((prev) => ({
      ...prev,
      currentUser: null,
      ...(isRemoteApiConfigured
        ? { applications: [], transactions: [], activity: [] }
        : {}),
    }));
  }, []);

  const refreshUser = useCallback(async (): Promise<User | null> => {
    if (!getAccessToken()) return state.currentUser;
    try {
      const res = await usersApi.getCurrentProfile();
      if (!res.user) return state.currentUser;
      const mapped = mapRemoteUser(res.user);
      setState((prev) => ({
        ...prev,
        currentUser: mapped,
        creators: prev.creators.map((c) => (c.id === mapped.id ? mapped : c)),
      }));
      return mapped;
    } catch {
      return state.currentUser;
    }
  }, [state.currentUser]);

  const verifyEmail = useCallback(
    async (token: string): Promise<{ ok: boolean; message: string }> => {
      const cleanToken = token.trim();
      if (!cleanToken) {
        return { ok: false, message: 'Verification token is required.' };
      }

      try {
        const res = await authApi.verifyEmail(cleanToken);
        setState((prev) =>
          prev.currentUser
            ? {
                ...prev,
                currentUser: { ...prev.currentUser, emailVerified: true },
                creators: prev.creators.map((c) =>
                  c.id === prev.currentUser?.id ? { ...c, emailVerified: true } : c
                ),
              }
            : prev
        );
        return {
          ok: true,
          message: res.message || 'Email verified successfully.',
        };
      } catch (err: unknown) {
        return {
          ok: false,
          message:
            err instanceof Error
              ? err.message
              : 'Invalid or expired verification token.',
        };
      }
    },
    []
  );

  const resendVerificationEmail = useCallback(async (): Promise<{
    ok: boolean;
    message: string;
  }> => {
    if (!state.currentUser) {
      return { ok: false, message: 'Sign in first to resend a verification email.' };
    }
    if (state.currentUser.emailVerified) {
      return { ok: true, message: 'Your email address is already verified.' };
    }
    if (!getAccessToken()) {
      return { ok: false, message: 'Please sign in again to send a verification email.' };
    }

    try {
      const res = await authApi.resendVerification();
      return {
        ok: true,
        message: res.message || `Verification link sent to ${state.currentUser.email}.`,
      };
    } catch (err: unknown) {
      return {
        ok: false,
        message:
          err instanceof Error
            ? err.message
            : 'Unable to send verification email right now.',
      };
    }
  }, [state.currentUser]);

  const updateProfile = useCallback(
    (input: UpdateProfileInput): User | null => {
      let updated: User | null = null;
      const roleSnapshot = state.currentUser?.role;

      setState((prev) => {
        if (!prev.currentUser) return prev;
        const base = prev.currentUser;
        const nextUser: User = {
          ...base,
          name: input.name.trim(),
          bio: input.bio.trim(),
          location: input.location.trim(),
          creatorProfile:
            base.role === 'creator' && base.creatorProfile
              ? {
                  ...base.creatorProfile,
                  niches:
                    input.niches && input.niches.length > 0
                      ? input.niches
                      : base.creatorProfile.niches,
                  socialLinks: input.socialLinks ?? base.creatorProfile.socialLinks,
                }
              : base.creatorProfile,
          brandProfile:
            base.role === 'brand' && base.brandProfile
              ? {
                  ...base.brandProfile,
                  companyName: input.companyName?.trim() || base.brandProfile.companyName,
                  website: input.website?.trim() ?? base.brandProfile.website,
                }
              : base.brandProfile,
        };
        updated = nextUser;
        return {
          ...prev,
          currentUser: nextUser,
          creators: prev.creators.map((c) => (c.id === nextUser.id ? nextUser : c)),
          activity: [
            {
              id: `act-${Date.now()}`,
              title: 'Profile updated',
              detail: 'Your public Cre8ta profile and social links have been saved.',
              timestamp: 'Just now',
              type: 'profile',
            },
            ...prev.activity,
          ],
        };
      });

      if (getAccessToken()) {
        void usersApi
          .updateProfile({
            name: input.name.trim(),
            bio: input.bio.trim(),
            location: input.location.trim(),
          })
          .catch(() => undefined);

        if (roleSnapshot === 'creator') {
          void usersApi
            .updateCreatorProfile({
              niches: input.niches,
              socialLinks: input.socialLinks,
            })
            .catch(() => undefined);
        } else if (roleSnapshot === 'brand') {
          void usersApi
            .updateBrandProfile({
              companyName: input.companyName?.trim(),
              website: input.website?.trim(),
            })
            .catch(() => undefined);
        }
      }

      return updated;
    },
    [state.currentUser?.role]
  );

  const applyToCampaign = useCallback(
    (campaignId: string, pitch: string): { ok: boolean; message: string } => {
      const user = state.currentUser;
      if (!user) return { ok: false, message: 'Sign in as a creator to apply.' };
      if (user.role !== 'creator') {
        return { ok: false, message: 'Switch to a Creator account to apply to campaigns.' };
      }

      const alreadyApplied = state.applications.some(
        (a) => a.campaignId === campaignId && a.creatorId === user.id
      );
      if (alreadyApplied) {
        return { ok: false, message: 'You have already applied to this campaign.' };
      }

      const campaign = state.campaigns.find((c) => c.id === campaignId);
      if (!campaign) return { ok: false, message: 'Campaign not found.' };

      const optimisticId = `app-${Date.now()}`;
      const cleanPitch = pitch.trim() || `Interested in collaborating on ${campaign.title}.`;
      const newApp: Application = {
        id: optimisticId,
        campaignId,
        creatorId: user.id,
        creatorName: user.name,
        creatorHandle:
          user.creatorProfile?.handle || `@${user.name.toLowerCase().replace(/\s+/g, '_')}`,
        creatorAvatar: user.avatar,
        creatorFollowers: user.creatorProfile?.followers ?? 0,
        creatorEngagement: user.creatorProfile?.engagement ?? 0,
        pitch: cleanPitch,
        status: 'pending',
        createdAt: new Date().toISOString().slice(0, 10),
      };

      setState((prev) => ({
        ...prev,
        applications: [newApp, ...prev.applications],
        activity: [
          {
            id: `act-${Date.now()}`,
            title: `Applied to ${campaign.brandName}`,
            detail: `${campaign.title} (R${campaign.budget.toLocaleString()})`,
            timestamp: 'Just now',
            type: 'application',
          },
          ...prev.activity,
        ],
      }));

      if (getAccessToken()) {
        void applicationsApi
          .apply(campaignId, cleanPitch, campaign.budget)
          .then((res) => {
            const serverId =
              typeof res.application?.id === 'string' ? res.application.id : undefined;
            if (!serverId) return;
            setState((prev) => ({
              ...prev,
              applications: prev.applications.map((a) =>
                a.id === optimisticId ? { ...a, id: serverId } : a
              ),
            }));
          })
          .catch(() => undefined);
      }

      return { ok: true, message: 'Application submitted successfully.' };
    },
    [state.applications, state.campaigns, state.currentUser]
  );

  const createCampaign = useCallback(
    (input: CreateCampaignInput): Campaign => {
      const brandUser = state.currentUser;
      const optimisticId = `camp-${Date.now()}`;
      const newCampaign: Campaign = {
        id: optimisticId,
        brandId: brandUser?.id ?? '',
        brandName:
          brandUser?.brandProfile?.companyName || brandUser?.name || 'Cre8ta Brand',
        title: input.title.trim(),
        description: input.description.trim(),
        budget: input.budget,
        category: input.category,
        platform: input.platform,
        deliverables: Math.max(1, input.deliverables),
        deadline: input.deadline,
        status: input.status ?? 'active',
        requirements: input.requirements.map((r) => r.trim()).filter(Boolean),
        createdAt: new Date().toISOString().slice(0, 10),
      };

      setState((prev) => ({
        ...prev,
        campaigns: [newCampaign, ...prev.campaigns],
        activity: [
          {
            id: `act-${Date.now()}`,
            title: `Published "${newCampaign.title}"`,
            detail: `R${newCampaign.budget.toLocaleString()} · ${newCampaign.platform} · ${newCampaign.category}`,
            timestamp: 'Just now',
            type: 'campaign',
          },
          ...prev.activity,
        ],
      }));

      if (getAccessToken()) {
        void campaignsApi
          .create({
            title: newCampaign.title,
            description: newCampaign.description,
            budget: newCampaign.budget,
            category: newCampaign.category,
            platform: newCampaign.platform,
            deliverables: newCampaign.deliverables,
            deadline: newCampaign.deadline,
            requirements: newCampaign.requirements,
            status: newCampaign.status === 'draft' ? 'draft' : 'active',
          })
          .then((res) => {
            const serverId =
              typeof res.campaign?.id === 'string' ? res.campaign.id : undefined;
            if (!serverId) return;
            setState((prev) => ({
              ...prev,
              campaigns: prev.campaigns.map((c) =>
                c.id === optimisticId ? { ...c, id: serverId } : c
              ),
            }));
          })
          .catch(() => undefined);
      }

      return newCampaign;
    },
    [state.currentUser]
  );

  const publishCampaign = useCallback((campaignId: string) => {
    setState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) =>
        c.id === campaignId ? { ...c, status: 'active' } : c
      ),
    }));
    if (getAccessToken()) {
      void campaignsApi.publish(campaignId).catch(() => undefined);
    }
  }, []);

  const closeCampaign = useCallback((campaignId: string) => {
    setState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) =>
        c.id === campaignId ? { ...c, status: 'closed' } : c
      ),
    }));
    if (getAccessToken()) {
      void campaignsApi.close(campaignId).catch(() => undefined);
    }
  }, []);

  const deleteCampaign = useCallback((campaignId: string) => {
    setState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.filter((c) => c.id !== campaignId),
      applications: prev.applications.filter((a) => a.campaignId !== campaignId),
    }));
    if (getAccessToken()) {
      void campaignsApi.remove(campaignId).catch(() => undefined);
    }
  }, []);

  const updateApplicationStatus = useCallback(
    (applicationId: string, status: ApplicationStatus) => {
      setState((prev) => {
        const target = prev.applications.find((a) => a.id === applicationId);
        const campaign = target
          ? prev.campaigns.find((c) => c.id === target.campaignId)
          : null;
        return {
          ...prev,
          applications: prev.applications.map((a) =>
            a.id === applicationId ? { ...a, status } : a
          ),
          activity:
            target && campaign
              ? [
                  {
                    id: `act-${Date.now()}`,
                    title: `${status === 'accepted' ? 'Accepted' : 'Declined'} ${target.creatorName}`,
                    detail: campaign.title,
                    timestamp: 'Just now',
                    type: 'application',
                  },
                  ...prev.activity,
                ]
              : prev.activity,
        };
      });
      if (getAccessToken()) {
        void applicationsApi.updateStatus(applicationId, status).catch(() => undefined);
      }
    },
    []
  );

  const toggleInviteCreator = useCallback((creatorId: string): boolean => {
    let invitedNow = false;
    setState((prev) => {
      const exists = prev.invitedCreatorIds.includes(creatorId);
      invitedNow = !exists;
      const creator = prev.creators.find((c) => c.id === creatorId);
      return {
        ...prev,
        invitedCreatorIds: exists
          ? prev.invitedCreatorIds.filter((id) => id !== creatorId)
          : [...prev.invitedCreatorIds, creatorId],
        activity:
          !exists && creator
            ? [
                {
                  id: `act-${Date.now()}`,
                  title: `Invited ${creator.name} to collaborate`,
                  detail: `${creator.creatorProfile?.handle ?? ''} · ${creator.location}`,
                  timestamp: 'Just now',
                  type: 'invite',
                },
                ...prev.activity,
              ]
            : prev.activity,
      };
    });
    return invitedNow;
  }, []);

  const withdrawPendingFunds = useCallback((): { amount: number; count: number } => {
    const pendingTxs = state.transactions.filter((t) => t.status === 'pending');
    const amount = pendingTxs.reduce((sum, t) => sum + t.amount, 0);
    if (amount <= 0) return { amount: 0, count: 0 };

    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) =>
        t.status === 'pending'
          ? { ...t, status: 'paid', date: new Date().toISOString().slice(0, 10) }
          : t
      ),
      activity: [
        {
          id: `act-${Date.now()}`,
          title: `EFT withdrawal initiated (R${amount.toLocaleString()})`,
          detail: `${pendingTxs.length} pending ${pendingTxs.length === 1 ? 'payout' : 'payouts'} marked as settled`,
          timestamp: 'Just now',
          type: 'payout',
        },
        ...prev.activity,
      ],
    }));

    if (getAccessToken()) {
      void paymentsApi.withdraw().catch(() => undefined);
    }

    return { amount, count: pendingTxs.length };
  }, [state.transactions]);

  const value = useMemo<Cre8taContextValue>(
    () => ({
      user: state.currentUser,
      creators: state.creators,
      campaigns: state.campaigns,
      applications: state.applications,
      transactions: state.transactions,
      activity: state.activity,
      invitedCreatorIds: state.invitedCreatorIds,
      isLiveBackend: isRemoteApiConfigured,
      login,
      register,
      enterDemoWorkspace,
      switchRole,
      logout,
      verifyEmail,
      resendVerificationEmail,
      refreshUser,
      updateProfile,
      applyToCampaign,
      createCampaign,
      publishCampaign,
      closeCampaign,
      deleteCampaign,
      updateApplicationStatus,
      toggleInviteCreator,
      withdrawPendingFunds,
    }),
    [
      state,
      login,
      register,
      enterDemoWorkspace,
      switchRole,
      logout,
      verifyEmail,
      resendVerificationEmail,
      refreshUser,
      updateProfile,
      applyToCampaign,
      createCampaign,
      publishCampaign,
      closeCampaign,
      deleteCampaign,
      updateApplicationStatus,
      toggleInviteCreator,
      withdrawPendingFunds,
    ]
  );

  return <Cre8taContext.Provider value={value}>{children}</Cre8taContext.Provider>;
}

export function useCre8ta(): Cre8taContextValue {
  const ctx = useContext(Cre8taContext);
  if (!ctx) throw new Error('useCre8ta must be used within Cre8taProvider');
  return ctx;
}
