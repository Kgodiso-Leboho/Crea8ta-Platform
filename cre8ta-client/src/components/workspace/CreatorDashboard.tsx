import { ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import { useCre8ta } from '../../context/Cre8taContext';
import { ASSETS } from '../../data/seedData';
import type { CreatorSection, RoutePage } from '../../types/cre8ta';
import AIToolsView from '../features/AIToolsView';
import AnalyticsView from '../features/AnalyticsView';
import CampaignMarketplace from '../features/CampaignMarketplace';
import CampaignsManager from '../features/CampaignsManager';
import CreatorProfileView from '../features/CreatorProfileView';
import EarningsView from '../features/EarningsView';
import { WorkspaceShell } from './WorkspaceShell';

interface CreatorDashboardProps {
  section: CreatorSection;
  onSection: (section: CreatorSection) => void;
  onNavigate: (page: RoutePage) => void;
}

export default function CreatorDashboard({
  section,
  onSection,
  onNavigate,
}: CreatorDashboardProps) {
  const { user, campaigns, applications, transactions, activity } = useCre8ta();

  const firstName = (user?.name || 'Creator').split(' ')[0];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const profile = user?.creatorProfile;
  const myApplications = applications.filter((a) => !user || a.creatorId === user.id);
  const totalEarned = transactions.reduce((sum, t) => sum + t.amount, 0);
  const pendingPayout = transactions
    .filter((t) => t.status === 'pending')
    .reduce((sum, t) => sum + t.amount, 0);

  const socialCount = Object.values(profile?.socialLinks ?? {}).filter((v) =>
    Boolean(v && v.trim())
  ).length;

  const checklist = [
    { label: 'Verify account email', done: Boolean(user?.emailVerified) },
    { label: 'Complete bio and South African city', done: Boolean(user?.bio && user?.location) },
    { label: 'Connect at least one social handle', done: socialCount > 0 },
    { label: 'Apply to your first brand campaign', done: myApplications.length > 0 },
  ];

  const completedSteps = checklist.filter((item) => item.done).length;
  const completionPct = Math.round((completedSteps / checklist.length) * 100);
  const openBriefs = campaigns.filter((c) => c.status === 'active').slice(0, 3);

  const renderSection = () => {
    switch (section) {
      case 'marketplace':
        return <CampaignMarketplace onNavigate={onNavigate} />;
      case 'applications':
        return <CampaignsManager brandMode={false} />;
      case 'ai-tools':
        return <AIToolsView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'earnings':
        return <EarningsView />;
      case 'profile':
        return <CreatorProfileView />;
      default:
        return (
          <div>
            {/* Illustrated Dashboard Greeting */}
            <div className="grid items-stretch overflow-hidden rounded-2xl border border-neutral-200 bg-white sm:grid-cols-12">
              <div className="h-40 border-b border-neutral-200 bg-[#F7F7F8] sm:col-span-4 sm:h-auto sm:border-r sm:border-b-0">
                <img
                  src={ASSETS.illusCreatorOverview}
                  alt="Editorial illustration of a South African creator planning shoots at a sunlit studio desk"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <div className="flex flex-col justify-between gap-4 p-6 sm:col-span-8 sm:flex-row sm:items-center sm:p-7">
                <div>
                  <p className="text-xs font-semibold text-[#EA580C]">Creator Workspace</p>
                  <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0C0D10] sm:text-3xl">
                    {greeting}, {firstName}
                  </h1>
                  <p className="mt-1.5 text-sm text-[#525866]">
                    Track campaign pitches, earnings, and profile readiness in one place.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSection('marketplace')}
                  className="inline-flex cursor-pointer items-center gap-2 self-start whitespace-nowrap shrink-0 rounded-lg bg-[#EA580C] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C2410C] sm:self-center"
                >
                  Browse Briefs
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* 4-Column Tabular KPI Grid */}
            <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-xl border border-neutral-200 bg-white p-5">
                <div className="text-xs font-medium text-[#525866]">Total Followers</div>
                <div className="mt-2 font-mono text-2xl font-semibold text-[#0C0D10] tabular-nums">
                  {(profile?.followers ?? 0).toLocaleString()}
                </div>
                <div className="mt-1 font-mono text-xs text-emerald-700 tabular-nums">
                  {profile?.engagement ?? 0}% avg engagement
                </div>
              </div>

              <div className="rounded-xl border border-neutral-200 bg-white p-5">
                <div className="text-xs font-medium text-[#525866]">Active Applications</div>
                <div className="mt-2 font-mono text-2xl font-semibold text-[#0C0D10] tabular-nums">
                  {myApplications.length}
                </div>
                <div className="mt-1 text-xs text-[#525866]">
                  {myApplications.filter((a) => a.status === 'accepted').length} accepted
                </div>
              </div>

              <div className="rounded-xl border border-neutral-200 bg-white p-5">
                <div className="text-xs font-medium text-[#525866]">Total Earned</div>
                <div className="mt-2 font-mono text-2xl font-semibold text-[#0C0D10] tabular-nums">
                  R{totalEarned.toLocaleString()}
                </div>
                <div className="mt-1 font-mono text-xs text-[#525866] tabular-nums">
                  R{pendingPayout.toLocaleString()} pending EFT
                </div>
              </div>

              <div className="rounded-xl border border-neutral-200 bg-white p-5">
                <div className="text-xs font-medium text-[#525866]">Base Campaign Rate</div>
                <div className="mt-2 font-mono text-2xl font-semibold text-[#0C0D10] tabular-nums">
                  R{(profile?.avgRate ?? 0).toLocaleString()}
                </div>
                <div className="mt-1 text-xs text-[#525866]">
                  {profile?.completedCampaigns ?? 0} completed deals
                </div>
              </div>
            </div>

            {/* Two-Column Overview */}
            <div className="mt-6 grid gap-6 lg:grid-cols-12">
              {/* Live Activity Feed */}
              <div className="rounded-xl border border-neutral-200 bg-white p-6 lg:col-span-7">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-base font-bold text-[#0C0D10]">
                    Recent Activity
                  </h2>
                  <button
                    type="button"
                    onClick={() => onSection('applications')}
                    className="cursor-pointer text-xs font-semibold text-[#EA580C] hover:text-[#C2410C]"
                  >
                    View applications
                  </button>
                </div>

                {activity.length === 0 ? (
                  <p className="mt-6 text-sm text-[#525866]">
                    No recent activity yet. Apply to a campaign to see updates here.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-neutral-200">
                    {activity.slice(0, 5).map((item) => (
                      <li key={item.id} className="flex items-start justify-between gap-4 py-3.5">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0C0D10]">{item.title}</p>
                          <p className="mt-0.5 truncate text-xs text-[#525866]">{item.detail}</p>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] text-[#525866] tabular-nums">
                          {item.timestamp}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Profile Completion & Quick Action */}
              <div className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-6 lg:col-span-5">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="font-display text-base font-bold text-[#0C0D10]">
                      Profile Readiness
                    </h2>
                    <span className="font-mono text-sm font-semibold text-[#EA580C] tabular-nums">
                      {completionPct}%
                    </span>
                  </div>

                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                    <div
                      className="h-full rounded-full bg-[#EA580C] transition-all duration-300"
                      style={{ width: `${completionPct}%` }}
                    />
                  </div>

                  <ul className="mt-5 space-y-3">
                    {checklist.map((item) => (
                      <li key={item.label} className="flex items-center gap-2.5 text-sm">
                        {item.done ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                        ) : (
                          <Circle className="h-4 w-4 shrink-0 text-neutral-300" />
                        )}
                        <span className={item.done ? 'text-[#525866] line-through' : 'text-[#0C0D10]'}>
                          {item.label}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex items-center gap-2 border-t border-neutral-200 pt-4">
                  <button
                    type="button"
                    onClick={() => onSection('profile')}
                    className="flex-1 cursor-pointer rounded-lg border border-neutral-300 px-3 py-2 text-xs font-semibold text-[#0C0D10] hover:border-[#0C0D10]"
                  >
                    Edit Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => onSection('ai-tools')}
                    className="flex-1 cursor-pointer rounded-lg bg-[#0C0D10] px-3 py-2 text-xs font-semibold text-white hover:bg-[#EA580C]"
                  >
                    Open AI Studio
                  </button>
                </div>
              </div>
            </div>

            {/* Open Marketplace Briefs Preview */}
            <div className="mt-6 rounded-xl border border-neutral-200 bg-white p-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-base font-bold text-[#0C0D10]">
                  Recommended Brand Briefs
                </h2>
                <button
                  type="button"
                  onClick={() => onSection('marketplace')}
                  className="cursor-pointer text-xs font-semibold text-[#EA580C] hover:text-[#C2410C]"
                >
                  See all briefs
                </button>
              </div>

              {openBriefs.length === 0 ? (
                <p className="mt-4 text-sm text-[#525866]">
                  No active brand briefs yet. Check back soon or explore the marketplace.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-neutral-200">
                  {openBriefs.map((brief) => (
                    <div
                      key={brief.id}
                      className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#0C0D10]">{brief.title}</p>
                        <p className="text-xs text-[#525866]">
                          {brief.brandName} · {brief.category} · {brief.platform}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-mono text-sm font-semibold text-[#0C0D10] tabular-nums">
                          R{brief.budget.toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() => onSection('marketplace')}
                          className="cursor-pointer text-xs font-semibold text-[#0C0D10] underline decoration-neutral-300 underline-offset-4 hover:decoration-[#EA580C]"
                        >
                          Review
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
    }
  };

  return (
    <WorkspaceShell
      role="creator"
      activeSection={section}
      onSection={onSection}
      onNavigate={onNavigate}
      headerAction={
        section !== 'ai-tools' ? (
          <button
            type="button"
            onClick={() => onSection('ai-tools')}
            className="cursor-pointer whitespace-nowrap rounded-lg border border-neutral-300 px-3.5 py-1.5 text-xs font-semibold text-[#0C0D10] transition-colors hover:border-[#0C0D10]"
          >
            AI Studio
          </button>
        ) : undefined
      }
    >
      {renderSection()}
    </WorkspaceShell>
  );
}
