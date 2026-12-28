import { Plus } from 'lucide-react';
import { useCre8ta } from '../../context/Cre8taContext';
import { ASSETS } from '../../data/seedData';
import type { BrandSection, RoutePage } from '../../types/cre8ta';
import AnalyticsView from '../features/AnalyticsView';
import CampaignMarketplace from '../features/CampaignMarketplace';
import CampaignsManager from '../features/CampaignsManager';
import CreateCampaignForm from '../features/CreateCampaignForm';
import DiscoverCreators from '../features/DiscoverCreators';
import { Avatar } from '../ui/Avatar';
import { WorkspaceShell } from './WorkspaceShell';

interface BrandDashboardProps {
  section: BrandSection;
  onSection: (section: BrandSection) => void;
  onNavigate: (page: RoutePage) => void;
  onViewCreator: (creatorId: string) => void;
}

export default function BrandDashboard({
  section,
  onSection,
  onNavigate,
  onViewCreator,
}: BrandDashboardProps) {
  const { user, campaigns, applications, creators } = useCre8ta();

  const companyName = user?.brandProfile?.companyName || user?.name || 'Brand';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const myCampaigns = user ? campaigns.filter((c) => c.brandId === user.id) : campaigns;
  const activeCampaigns = myCampaigns.filter((c) => c.status === 'active');
  const totalBudgetCommitted = activeCampaigns.reduce((sum, c) => sum + c.budget, 0);
  const topMatches = [...creators]
    .sort((a, b) => (b.creatorProfile?.engagement ?? 0) - (a.creatorProfile?.engagement ?? 0))
    .slice(0, 4);

  const renderSection = () => {
    switch (section) {
      case 'campaigns':
        return (
          <CampaignsManager
            brandMode
            onCreateNew={() => onSection('create-campaign')}
            onViewCreator={onViewCreator}
          />
        );
      case 'create-campaign':
        return <CreateCampaignForm onNavigateSection={onSection} />;
      case 'discover':
        return <DiscoverCreators onViewCreator={onViewCreator} />;
      case 'marketplace':
        return <CampaignMarketplace onNavigate={onNavigate} />;
      case 'analytics':
        return <AnalyticsView />;
      default:
        return (
          <div>
            <div className="grid items-stretch overflow-hidden rounded-2xl border border-neutral-200 bg-white sm:grid-cols-12">
              <div className="h-40 border-b border-neutral-200 bg-[#F7F7F8] sm:col-span-4 sm:h-auto sm:border-r sm:border-b-0">
                <img
                  src={ASSETS.illusWorkflowCollab}
                  alt="Editorial illustration of a brand director and creator collaborating in a studio"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <div className="flex flex-col justify-between gap-4 p-6 sm:col-span-8 sm:flex-row sm:items-center sm:p-7">
                <div>
                  <p className="text-xs font-semibold text-[#EA580C]">Brand Workspace</p>
                  <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0C0D10] sm:text-3xl">
                    {greeting}, {companyName}
                  </h1>
                  <p className="mt-1.5 text-sm text-[#525866]">
                    Manage active briefs, review creator applications, and source South African
                    talent.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSection('create-campaign')}
                  className="inline-flex cursor-pointer items-center gap-2 self-start whitespace-nowrap shrink-0 rounded-lg bg-[#EA580C] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C2410C] sm:self-center"
                >
                  <Plus className="h-4 w-4" />
                  New Campaign
                </button>
              </div>
            </div>

            {/* 4-Column Tabular Brand KPI Strip */}
            <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-xl border border-neutral-200 bg-white p-5">
                <div className="text-xs font-medium text-[#525866]">Live Campaigns</div>
                <div className="mt-2 font-mono text-2xl font-semibold text-[#0C0D10] tabular-nums">
                  {activeCampaigns.length}
                </div>
                <div className="mt-1 text-xs text-[#525866]">
                  {myCampaigns.filter((c) => c.status === 'draft').length} in draft
                </div>
              </div>

              <div className="rounded-xl border border-neutral-200 bg-white p-5">
                <div className="text-xs font-medium text-[#525866]">Creator Applications</div>
                <div className="mt-2 font-mono text-2xl font-semibold text-[#0C0D10] tabular-nums">
                  {applications.length}
                </div>
                <div className="mt-1 text-xs text-emerald-700">
                  {applications.filter((a) => a.status === 'pending').length} awaiting review
                </div>
              </div>

              <div className="rounded-xl border border-neutral-200 bg-white p-5">
                <div className="text-xs font-medium text-[#525866]">Active Budget Pool</div>
                <div className="mt-2 font-mono text-2xl font-semibold text-[#0C0D10] tabular-nums">
                  R{totalBudgetCommitted.toLocaleString()}
                </div>
                <div className="mt-1 text-xs text-[#525866]">Funded in ZAR</div>
              </div>

              <div className="rounded-xl border border-neutral-200 bg-white p-5">
                <div className="text-xs font-medium text-[#525866]">Avg. Creator Engagement</div>
                <div className="mt-2 font-mono text-2xl font-semibold text-[#0C0D10] tabular-nums">
                  {user?.brandProfile?.avgEngagement ?? 0}%
                </div>
                <div className="mt-1 font-mono text-xs text-[#525866] tabular-nums">
                  Across active collaborations
                </div>
              </div>
            </div>

            {/* Two-Column Live Overview (Live Campaigns + Top Matched Creators) */}
            <div className="mt-6 grid gap-6 lg:grid-cols-12">
              {/* Live Campaigns */}
              <div className="rounded-xl border border-neutral-200 bg-white p-6 lg:col-span-7">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-base font-bold text-[#0C0D10]">
                    Live Campaigns
                  </h2>
                  <button
                    type="button"
                    onClick={() => onSection('campaigns')}
                    className="cursor-pointer text-xs font-semibold text-[#EA580C] hover:text-[#C2410C]"
                  >
                    Manage all
                  </button>
                </div>

                {activeCampaigns.length === 0 ? (
                  <div className="py-10 text-center text-sm text-[#525866]">
                    No active campaigns yet. Publish your first brief to start receiving creator
                    applications.
                  </div>
                ) : (
                  <div className="mt-4 divide-y divide-neutral-200">
                    {activeCampaigns.slice(0, 4).map((campaign) => {
                      const count = applications.filter((a) => a.campaignId === campaign.id).length;
                      return (
                        <div
                          key={campaign.id}
                          className="flex items-center justify-between gap-4 py-3.5"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#0C0D10]">
                              {campaign.title}
                            </p>
                            <p className="mt-0.5 text-xs text-[#525866]">
                              {campaign.category} · {campaign.platform} · {count}{' '}
                              {count === 1 ? 'applicant' : 'applicants'}
                            </p>
                          </div>
                          <span className="shrink-0 font-mono text-sm font-semibold text-[#0C0D10] tabular-nums">
                            R{campaign.budget.toLocaleString()}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Top Matched Creators */}
              <div className="rounded-xl border border-neutral-200 bg-white p-6 lg:col-span-5">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-base font-bold text-[#0C0D10]">
                    Top Creator Matches
                  </h2>
                  <button
                    type="button"
                    onClick={() => onSection('discover')}
                    className="cursor-pointer text-xs font-semibold text-[#EA580C] hover:text-[#C2410C]"
                  >
                    Browse all
                  </button>
                </div>

                {topMatches.length === 0 ? (
                  <div className="py-10 text-center text-sm text-[#525866]">
                    No registered creators found yet.
                  </div>
                ) : (
                  <div className="mt-4 divide-y divide-neutral-200">
                    {topMatches.map((creator) => {
                      const p = creator.creatorProfile;
                      return (
                        <div
                          key={creator.id}
                          className="flex items-center justify-between gap-3 py-3.5"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <Avatar name={creator.name} src={creator.avatar} size="sm" />
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => onViewCreator(creator.id)}
                                className="cursor-pointer truncate text-left text-sm font-semibold text-[#0C0D10] hover:text-[#EA580C]"
                              >
                                {creator.name}
                              </button>
                              <p className="truncate text-xs text-[#525866]">
                                {p?.niches[0] ?? 'Creator'} · {creator.location.split(',')[0]}
                              </p>
                            </div>
                          </div>
                          <div className="shrink-0 text-right font-mono text-xs tabular-nums">
                            <div className="font-semibold text-[#0C0D10]">
                              {p?.engagement ?? 0}% eng
                            </div>
                            <div className="text-[#525866]">
                              R{((p?.avgRate ?? 0) / 1000).toFixed(1)}K
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <WorkspaceShell
      role="brand"
      activeSection={section}
      onSection={onSection}
      onNavigate={onNavigate}
      headerAction={
        section !== 'create-campaign' ? (
          <button
            type="button"
            onClick={() => onSection('create-campaign')}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#EA580C] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#C2410C]"
          >
            <Plus className="h-3.5 w-3.5" />
            New Campaign
          </button>
        ) : undefined
      }
    >
      {renderSection()}
    </WorkspaceShell>
  );
}
