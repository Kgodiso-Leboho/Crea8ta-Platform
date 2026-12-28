import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { TopNav } from './components/ui/TopNav';
import { Cre8taProvider, useCre8ta } from './context/Cre8taContext';
import { getAccessToken } from './lib/apiClient';
import type { BrandSection, CreatorSection, RoutePage } from './types/cre8ta';

const LandingPage = lazy(() => import('./components/LandingPage'));
const AuthPage = lazy(() => import('./components/AuthPage'));
const VerifyEmailPage = lazy(() => import('./components/VerifyEmailPage'));
const CreatorDashboard = lazy(() => import('./components/workspace/CreatorDashboard'));
const BrandDashboard = lazy(() => import('./components/workspace/BrandDashboard'));
const CampaignMarketplace = lazy(() => import('./components/features/CampaignMarketplace'));
const AIToolsView = lazy(() => import('./components/features/AIToolsView'));
const CreatorProfileView = lazy(() => import('./components/features/CreatorProfileView'));

function readInitialVerificationState(): { isVerifyRoute: boolean; token: string | null } {
  if (typeof window === 'undefined') return { isVerifyRoute: false, token: null };
  const params = new URLSearchParams(window.location.search);
  const queryVerifyToken = params.get('verifyToken')?.trim() || null;
  const isVerifyPath = window.location.pathname.replace(/\/+$/, '') === '/verify-email';
  if (queryVerifyToken) {
    return { isVerifyRoute: true, token: queryVerifyToken };
  }
  if (isVerifyPath) {
    return { isVerifyRoute: true, token: params.get('token')?.trim() || null };
  }
  return { isVerifyRoute: false, token: null };
}

function PageSkeleton() {
  return (
    <div className="mx-auto max-w-[1200px] px-6 py-12">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-neutral-200" />
      <div className="mt-6 grid gap-5 sm:grid-cols-3">
        <div className="h-32 animate-pulse rounded-xl bg-neutral-100" />
        <div className="h-32 animate-pulse rounded-xl bg-neutral-100" />
        <div className="h-32 animate-pulse rounded-xl bg-neutral-100" />
      </div>
    </div>
  );
}

function Cre8taShell() {
  const { user, enterDemoWorkspace, isLiveBackend } = useCre8ta();
  const userRef = useRef(user);
  userRef.current = user;

  const initialVerify = readInitialVerificationState();
  const [page, setPage] = useState<RoutePage>(initialVerify.isVerifyRoute ? 'verify-email' : 'landing');
  const [verifyToken, setVerifyToken] = useState<string | null>(initialVerify.token);
  const [creatorSection, setCreatorSection] = useState<CreatorSection>('overview');
  const [brandSection, setBrandSection] = useState<BrandSection>('brand-overview');
  const [selectedCreatorId, setSelectedCreatorId] = useState<string | undefined>(undefined);

  const clearVerifyToken = useCallback(() => {
    setVerifyToken(null);
    if (typeof window !== 'undefined' && (window.location.search || window.location.pathname !== '/')) {
      window.history.replaceState({}, '', '/');
    }
  }, []);

  const navigate = useCallback(
    (nextPage: RoutePage, options?: { authenticated?: boolean }) => {
      const hasSession = Boolean(
        options?.authenticated || userRef.current || (isLiveBackend && getAccessToken())
      );

      if ((nextPage === 'creator-dashboard' || nextPage === 'brand-dashboard') && !hasSession) {
        if (isLiveBackend) {
          setPage('login');
          window.scrollTo({ top: 0, behavior: 'instant' });
          return;
        }
        enterDemoWorkspace(nextPage === 'brand-dashboard' ? 'brand' : 'creator');
      }

      setPage(nextPage);
      if (nextPage === 'creator-dashboard') setCreatorSection('overview');
      if (nextPage === 'brand-dashboard') setBrandSection('brand-overview');
      if (nextPage !== 'creator-profile') setSelectedCreatorId(undefined);
      window.scrollTo({ top: 0, behavior: 'instant' });
    },
    [enterDemoWorkspace, isLiveBackend]
  );

  const openCreatorProfile = useCallback((creatorId: string) => {
    setSelectedCreatorId(creatorId);
    setPage('creator-profile');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    const titles: Record<RoutePage, string> = {
      landing: "Cre8ta. | South Africa's Creator-Brand Collaboration Platform",
      login: 'Sign In | Cre8ta.',
      register: 'Create Account | Cre8ta.',
      'verify-email': 'Verify Email | Cre8ta.',
      'creator-dashboard': 'Creator Workspace | Cre8ta.',
      'brand-dashboard': 'Brand Workspace | Cre8ta.',
      marketplace: 'Campaign Marketplace | Cre8ta.',
      'ai-tools': 'AI Creator Studio | Cre8ta.',
      'creator-profile': 'Creator Profile | Cre8ta.',
    };
    document.title = titles[page];
  }, [page]);

  const showPublicNav = page === 'landing' || page === 'marketplace' || page === 'ai-tools';
  const backTarget: RoutePage =
    user?.role === 'brand' ? 'brand-dashboard' : user ? 'creator-dashboard' : 'landing';

  return (
    <div className="min-h-screen bg-white text-[#0C0D10]">
      {showPublicNav && <TopNav currentPage={page} onNavigate={navigate} />}

      <Suspense fallback={<PageSkeleton />}>
        {page === 'landing' && <LandingPage onNavigate={navigate} />}

        {(page === 'login' || page === 'register') && (
          <AuthPage initialMode={page} onNavigate={navigate} />
        )}

        {page === 'verify-email' && (
          <VerifyEmailPage
            token={verifyToken}
            onNavigate={navigate}
            onClearToken={clearVerifyToken}
          />
        )}

        {page === 'creator-dashboard' && (
          <CreatorDashboard
            section={creatorSection}
            onSection={setCreatorSection}
            onNavigate={navigate}
          />
        )}

        {page === 'brand-dashboard' && (
          <BrandDashboard
            section={brandSection}
            onSection={setBrandSection}
            onNavigate={navigate}
            onViewCreator={openCreatorProfile}
          />
        )}

        {page === 'marketplace' && (
          <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10">
            <CampaignMarketplace onNavigate={navigate} />
          </main>
        )}

        {page === 'ai-tools' && (
          <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10">
            <AIToolsView />
          </main>
        )}

        {page === 'creator-profile' && (
          <div className="min-h-screen bg-[#F7F7F8]">
            <div className="mx-auto max-w-[1000px] px-4 py-8 sm:px-6">
              <button
                type="button"
                onClick={() => navigate(backTarget)}
                className="mb-6 inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#525866] transition-colors hover:text-[#0C0D10]"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to workspace
              </button>
              <CreatorProfileView creatorId={selectedCreatorId} />
            </div>
          </div>
        )}
      </Suspense>
    </div>
  );
}

export default function App() {
  return (
    <Cre8taProvider>
      <Cre8taShell />
    </Cre8taProvider>
  );
}
