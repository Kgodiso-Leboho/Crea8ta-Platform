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

interface Cre8taContextValue {
  user: User | null;
  creators: User[];
  campaigns: Campaign[];
  applications: Application[];
  transactions: Transaction[];
  activity: ActivityItem[];
  invitedCreatorIds: string[];
  login: (email: string, password: string, preferredRole?: UserRole) => User;
  register: (name: string, email: string, role: UserRole, password?: string) => User;
  enterDemoWorkspace: (role: UserRole) => User;
  switchRole: (role: UserRole) => User;
  logout: () => void;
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

function loadInitialState(): PersistedState {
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
      creators: Array.isArray(parsed.creators) && parsed.creators.length > 0 ? parsed.creators : defaults.creators,
      campaigns: Array.isArray(parsed.campaigns) && parsed.campaigns.length > 0 ? parsed.campaigns : defaults.campaigns,
      applications: Array.isArray(parsed.applications) ? parsed.applications : defaults.applications,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : defaults.transactions,
      activity: Array.isArray(parsed.activity) ? parsed.activity : defaults.activity,
      invitedCreatorIds: Array.isArray(parsed.invitedCreatorIds) ? parsed.invitedCreatorIds : [],
    };
  } catch {
    return defaults;
  }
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

function mapRemoteCampaign(raw: Record<string, unknown>): Campaign | null {
  if (typeof raw.id !== 'string' || typeof raw.title !== 'string') return null;
  const rawCategory = String(raw.category ?? 'Lifestyle') as CampaignCategory;
  const rawPlatform = String(raw.platform ?? 'Instagram') as SocialPlatform;
  const rawStatus = String(raw.status ?? 'active');
  const status = rawStatus === 'draft' || rawStatus === 'closed' ? rawStatus : 'active';
  const brandObj = raw.brand as { name?: string; brandProfile?: { companyName?: string } } | undefined;

  return {
    id: raw.id,
    brandId: typeof raw.brandId === 'string' ? raw.brandId : SEED_BRAND_USER.id,
    brandName:
      (typeof raw.brandName === 'string' && raw.brandName) ||
      brandObj?.brandProfile?.companyName ||
      brandObj?.name ||
      'Cre8ta Brand',
    title: raw.title,
    description: typeof raw.description === 'string' ? raw.description : '',
    budget: Number(raw.budget) || 0,
    category: VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'Lifestyle',
    platform: VALID_PLATFORMS.has(rawPlatform) ? rawPlatform : 'Instagram',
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

const Cre8taContext = createContext<Cre8taContextValue | null>(null);

export function Cre8taProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted iframe contexts
    }
  }, [state]);

  // When pointing Vercel at a live Render backend, hydrate public campaigns in the background.
  useEffect(() => {
    if (!isRemoteApiConfigured) return;
    let cancelled = false;
    void campaignsApi
      .list()
      .then((res) => {
        if (cancelled || !Array.isArray(res.campaigns) || res.campaigns.length === 0) return;
        const mapped = res.campaigns
          .map(mapRemoteCampaign)
          .filter((item): item is Campaign => item !== null);
        if (mapped.length === 0) return;
        setState((prev) => {
          const existingIds = new Set(mapped.map((c) => c.id));
          const merged = [
            ...mapped,
            ...prev.campaigns.filter((c) => !existingIds.has(c.id)),
          ];
          return { ...prev, campaigns: merged };
        });
      })
      .catch(() => {
        // Keep seeded workspace available if remote API is waking up
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback((email: string, password: string, preferredRole?: UserRole): User => {
    const normalized = email.trim().toLowerCase();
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

    if (password) {
      void authApi
        .login(normalized, password)
        .then((res) => {
          if (!res.user) return;
          const serverRole: UserRole = res.user.role === 'brand' ? 'brand' : 'creator';
          setState((prev) => {
            if (!prev.currentUser || prev.currentUser.email.toLowerCase() !== normalized) {
              return prev;
            }
            return {
              ...prev,
              currentUser: {
                ...prev.currentUser,
                id: res.user!.id,
                name: res.user!.name || prev.currentUser.name,
                role: serverRole,
                bio: res.user!.bio ?? prev.currentUser.bio,
                location: res.user!.location ?? prev.currentUser.location,
                emailVerified: res.user!.emailVerified ?? prev.currentUser.emailVerified,
              },
            };
          });
        })
        .catch(() => {
          // Allow seamless local preview when demo credentials are used
        });
    }

    return loggedIn;
  }, [state.creators]);

  const register = useCallback(
    (name: string, email: string, role: UserRole, password?: string): User => {
      const cleanName = name.trim();
      const normalizedEmail = email.trim().toLowerCase();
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

      if (password && password.length >= 6) {
        void authApi
          .register({
            name: cleanName,
            email: normalizedEmail,
            password,
            role,
            companyName: role === 'brand' ? cleanName : undefined,
          })
          .then((res) => {
            if (!res.user?.id) return;
            const serverId = res.user.id;
            setState((prev) => ({
              ...prev,
              currentUser:
                prev.currentUser?.id === optimisticId
                  ? { ...prev.currentUser, id: serverId }
                  : prev.currentUser,
              creators: prev.creators.map((c) =>
                c.id === optimisticId ? { ...c, id: serverId } : c
              ),
            }));
          })
          .catch(() => {
            // Keep optimistic account usable in preview mode
          });
      }

      return newUser;
    },
    []
  );

  const enterDemoWorkspace = useCallback((role: UserRole): User => {
    clearAuthTokens();
    const target = role === 'brand' ? SEED_BRAND_USER : state.creators[0] ?? SEED_CREATORS[0];
    setState((prev) => ({ ...prev, currentUser: target }));
    return target;
  }, [state.creators]);

  const switchRole = useCallback((role: UserRole): User => {
    clearAuthTokens();
    const target = role === 'brand' ? SEED_BRAND_USER : state.creators[0] ?? SEED_CREATORS[0];
    setState((prev) => ({ ...prev, currentUser: target }));
    return target;
  }, [state.creators]);

  const logout = useCallback(() => {
    void authApi.logout().catch(() => undefined);
    setState((prev) => ({ ...prev, currentUser: null }));
  }, []);

  const updateProfile = useCallback((input: UpdateProfileInput): User | null => {
    let updated: User | null = null;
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
                niches: input.niches && input.niches.length > 0 ? input.niches : base.creatorProfile.niches,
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
      void usersApi.updateProfile(input).catch(() => undefined);
    }

    return updated;
  }, []);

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
        creatorHandle: user.creatorProfile?.handle || `@${user.name.toLowerCase().replace(/\s+/g, '_')}`,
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
            if (!res.application?.id) return;
            const serverId = res.application.id;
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
        brandId: brandUser?.id ?? SEED_BRAND_USER.id,
        brandName: brandUser?.brandProfile?.companyName || brandUser?.name || SEED_BRAND_USER.brandProfile!.companyName,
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
            if (!res.campaign?.id) return;
            const serverId = res.campaign.id;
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
        const campaign = target ? prev.campaigns.find((c) => c.id === target.campaignId) : null;
        return {
          ...prev,
          applications: prev.applications.map((a) =>
            a.id === applicationId ? { ...a, status } : a
          ),
          activity: target && campaign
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
      login,
      register,
      enterDemoWorkspace,
      switchRole,
      logout,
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
