import React, { useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  Briefcase,
  Compass,
  CreditCard,
  FileCheck2,
  LayoutGrid,
  LogOut,
  Mail,
  Menu,
  PlusCircle,
  RefreshCw,
  Sparkles,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import { useCre8ta } from '../../context/Cre8taContext';
import type { BrandSection, CreatorSection, RoutePage, UserRole } from '../../types/cre8ta';
import { Avatar } from '../ui/Avatar';

interface NavItem<T extends string> {
  id: T;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const CREATOR_NAV: NavItem<CreatorSection>[] = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'marketplace', label: 'Marketplace', icon: Compass },
  { id: 'applications', label: 'My Applications', icon: FileCheck2 },
  { id: 'ai-tools', label: 'AI Studio', icon: Sparkles },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'earnings', label: 'Earnings', icon: CreditCard },
  { id: 'profile', label: 'Profile', icon: UserIcon },
];

const BRAND_NAV: NavItem<BrandSection>[] = [
  { id: 'brand-overview', label: 'Overview', icon: LayoutGrid },
  { id: 'campaigns', label: 'Your Campaigns', icon: Briefcase },
  { id: 'create-campaign', label: 'New Campaign', icon: PlusCircle },
  { id: 'discover', label: 'Discover Creators', icon: Users },
  { id: 'marketplace', label: 'Marketplace', icon: Compass },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

interface WorkspaceShellProps<T extends string> {
  role: UserRole;
  activeSection: T;
  onSection: (section: T) => void;
  onNavigate: (page: RoutePage) => void;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}

export function WorkspaceShell<T extends string>({
  role,
  activeSection,
  onSection,
  onNavigate,
  headerAction,
  children,
}: WorkspaceShellProps<T>) {
  const { user, switchRole, logout, isLiveBackend, resendVerificationEmail, refreshUser } =
    useCre8ta();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sendingVerify, setSendingVerify] = useState(false);
  const [checkingVerify, setCheckingVerify] = useState(false);
  const [verifyNotice, setVerifyNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const handleResendVerification = async () => {
    setSendingVerify(true);
    setVerifyNotice(null);
    const res = await resendVerificationEmail();
    setVerifyNotice({ ok: res.ok, text: res.message });
    setSendingVerify(false);
  };

  const handleCheckVerification = async () => {
    setCheckingVerify(true);
    setVerifyNotice(null);
    const updated = await refreshUser();
    if (updated?.emailVerified) {
      setVerifyNotice({ ok: true, text: 'Your email address is verified.' });
    } else {
      setVerifyNotice({
        ok: false,
        text: 'Still waiting for verification. Click the link in your inbox, then check again.',
      });
    }
    setCheckingVerify(false);
  };

  const items = (role === 'brand' ? BRAND_NAV : CREATOR_NAV) as NavItem<T>[];
  const activeLabel = items.find((i) => i.id === activeSection)?.label ?? 'Workspace';

  const handleRoleToggle = () => {
    const nextRole: UserRole = role === 'brand' ? 'creator' : 'brand';
    switchRole(nextRole);
    setSidebarOpen(false);
    onNavigate(nextRole === 'brand' ? 'brand-dashboard' : 'creator-dashboard');
  };

  const handleLogout = () => {
    logout();
    onNavigate('landing');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-neutral-200 px-5">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="cursor-pointer font-display text-2xl font-extrabold tracking-tight text-[#0C0D10] transition-opacity hover:opacity-80"
          >
            Cre<span className="text-[#EA580C]">8</span>ta<span className="text-[#EA580C]">.</span>
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#525866] hover:bg-neutral-100 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav aria-label="Workspace navigation" className="space-y-1 p-3">
          {items.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSection(item.id);
                  setSidebarOpen(false);
                }}
                className={`flex w-full cursor-pointer items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
                  active
                    ? 'bg-[#0C0D10] text-white'
                    : 'text-[#525866] hover:bg-neutral-100 hover:text-[#0C0D10]'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#EA580C]' : ''}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-neutral-200 p-3">
        {!isLiveBackend && (
          <button
            type="button"
            onClick={handleRoleToggle}
            className="mb-3 flex w-full cursor-pointer items-center justify-between rounded-lg border border-neutral-200 bg-[#F7F7F8] px-3 py-2 text-xs font-semibold text-[#0C0D10] transition-colors hover:border-neutral-300"
          >
            <span className="truncate">
              Switch to {role === 'brand' ? 'Creator' : 'Brand'}
            </span>
            <ArrowLeftRight className="h-3.5 w-3.5 shrink-0 text-[#525866]" />
          </button>
        )}

        <div className="flex items-center gap-3 px-2 py-1.5">
          <Avatar
            name={user?.brandProfile?.companyName || user?.name || 'User'}
            src={user?.avatar}
            size="sm"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-[#0C0D10]">
              {role === 'brand'
                ? user?.brandProfile?.companyName || user?.name
                : user?.name || 'Creator'}
            </p>
            <p className="truncate text-xs text-[#525866]">
              {role === 'brand' ? 'Brand account' : user?.creatorProfile?.handle || 'Creator'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sign out"
            title="Sign out"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#525866] transition-colors hover:bg-neutral-100 hover:text-[#0C0D10]"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F7F8] text-[#0C0D10]">
      {/* Desktop Fixed Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-neutral-200 bg-white lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="h-full w-64 border-r border-neutral-200 bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Viewport */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-neutral-200 bg-white/95 px-6 backdrop-blur-sm">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 text-[#0C0D10] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden text-[#525866] sm:inline">
                {role === 'brand' ? 'Brand Workspace' : 'Creator Workspace'}
              </span>
              <span aria-hidden="true" className="hidden text-neutral-300 sm:inline">
                /
              </span>
              <span className="truncate font-semibold text-[#0C0D10]">{activeLabel}</span>
            </div>
          </div>

          {headerAction && <div className="shrink-0">{headerAction}</div>}
        </header>

        <main className="mx-auto max-w-[1160px] px-4 py-6 sm:px-6 sm:py-8">
          {user && !user.emailVerified && (
            <div
              role="region"
              aria-label="Email verification notice"
              className="mb-6 rounded-xl border border-orange-200 bg-[#FFF7F2] px-4 py-3.5 sm:px-5"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EA580C]/10 text-[#EA580C]">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0C0D10]">
                      Verify your email address
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#525866]">
                      Confirm <span className="font-medium text-[#0C0D10]">{user.email}</span> to
                      complete your account setup and unlock verified status.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                  <button
                    type="button"
                    disabled={sendingVerify}
                    onClick={handleResendVerification}
                    className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#EA580C] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#C2410C] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {sendingVerify ? 'Sending...' : 'Send verification email'}
                  </button>
                  <button
                    type="button"
                    disabled={checkingVerify}
                    onClick={handleCheckVerification}
                    className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs font-semibold text-[#0C0D10] transition-colors hover:border-[#0C0D10] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${checkingVerify ? 'animate-spin' : ''}`} />
                    Check status
                  </button>
                </div>
              </div>

              {verifyNotice && (
                <p
                  role="status"
                  className={`mt-2.5 text-xs font-medium ${
                    verifyNotice.ok ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {verifyNotice.text}
                </p>
              )}
            </div>
          )}

          {children}
        </main>
      </div>
    </div>
  );
}
