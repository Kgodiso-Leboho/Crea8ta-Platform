import { useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Plus, Trash2, X } from 'lucide-react';
import { useCre8ta } from '../../context/Cre8taContext';
import type { CampaignStatus } from '../../types/cre8ta';
import { Avatar } from '../ui/Avatar';

interface CampaignsManagerProps {
  brandMode: boolean;
  onCreateNew?: () => void;
  onViewCreator?: (creatorId: string) => void;
}

const STATUS_TABS: Array<{ id: 'all' | CampaignStatus; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'draft', label: 'Drafts' },
  { id: 'closed', label: 'Closed' },
];

export default function CampaignsManager({
  brandMode,
  onCreateNew,
  onViewCreator,
}: CampaignsManagerProps) {
  const {
    user,
    campaigns,
    applications,
    publishCampaign,
    closeCampaign,
    deleteCampaign,
    updateApplicationStatus,
  } = useCre8ta();

  const [statusFilter, setStatusFilter] = useState<'all' | CampaignStatus>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const brandCampaigns = useMemo(() => {
    const owned = campaigns.filter(
      (c) => !user || c.brandId === user.id || c.brandName === user.brandProfile?.companyName
    );
    const list = owned.length > 0 ? owned : campaigns;
    return statusFilter === 'all' ? list : list.filter((c) => c.status === statusFilter);
  }, [campaigns, user, statusFilter]);

  const creatorApplications = useMemo(() => {
    const mine = applications.filter((a) => !user || a.creatorId === user.id);
    return mine
      .map((app) => ({
        app,
        campaign: campaigns.find((c) => c.id === app.campaignId),
      }))
      .filter((entry): entry is { app: (typeof mine)[number]; campaign: NonNullable<typeof entry.campaign> } => {
        if (!entry.campaign) return false;
        return statusFilter === 'all' || entry.campaign.status === statusFilter;
      });
  }, [applications, campaigns, user, statusFilter]);

  const statusTone = (status: string) => {
    if (status === 'active' || status === 'accepted') return 'text-emerald-700';
    if (status === 'draft' || status === 'pending') return 'text-amber-700';
    return 'text-neutral-500';
  };

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0C0D10] sm:text-3xl">
            {brandMode ? 'Your Campaigns' : 'My Applications'}
          </h1>
          <p className="mt-1 text-sm text-[#525866]">
            {brandMode
              ? 'Publish drafts, review creator pitches, and manage active briefs.'
              : 'Track submitted campaign pitches and brand approval status.'}
          </p>
        </div>

        {brandMode && onCreateNew && (
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex cursor-pointer items-center gap-2 self-start whitespace-nowrap rounded-lg bg-[#EA580C] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C2410C] sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            New Campaign
          </button>
        )}
      </div>

      {/* Status Segmented Filter */}
      <div className="mt-6 inline-flex flex-wrap gap-1 rounded-xl bg-neutral-200/70 p-1">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusFilter(tab.id)}
            className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              statusFilter === tab.id
                ? 'bg-white text-[#0C0D10] shadow-xs'
                : 'text-[#525866] hover:text-[#0C0D10]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Brand Mode List */}
      {brandMode ? (
        <div className="mt-6 space-y-4">
          {brandCampaigns.length === 0 ? (
            <div className="rounded-xl border border-neutral-200 bg-white p-12 text-center">
              <p className="font-display text-base font-semibold text-[#0C0D10]">
                No campaigns in this view
              </p>
              <p className="mt-1 text-sm text-[#525866]">
                Create a brief to start receiving pitches from South African creators.
              </p>
              {onCreateNew && (
                <button
                  type="button"
                  onClick={onCreateNew}
                  className="mt-4 cursor-pointer rounded-lg bg-[#EA580C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C2410C]"
                >
                  Create Campaign
                </button>
              )}
            </div>
          ) : (
            brandCampaigns.map((campaign) => {
              const campApps = applications.filter((a) => a.campaignId === campaign.id);
              const isExpanded = expandedId === campaign.id;

              return (
                <article
                  key={campaign.id}
                  className="rounded-xl border border-neutral-200 bg-white p-6"
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className={`font-semibold capitalize ${statusTone(campaign.status)}`}>
                          {campaign.status}
                        </span>
                        <span aria-hidden="true" className="text-neutral-300">
                          ·
                        </span>
                        <span className="text-[#525866]">{campaign.category}</span>
                        <span aria-hidden="true" className="text-neutral-300">
                          ·
                        </span>
                        <span className="text-[#525866]">{campaign.platform}</span>
                        <span aria-hidden="true" className="text-neutral-300">
                          ·
                        </span>
                        <span className="font-mono text-[#0C0D10] tabular-nums">
                          {campApps.length} {campApps.length === 1 ? 'applicant' : 'applicants'}
                        </span>
                      </div>

                      <h2 className="mt-2 font-display text-lg font-bold text-[#0C0D10]">
                        {campaign.title}
                      </h2>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#525866]">
                        {campaign.description}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-[#525866]">
                        <span className="font-mono text-sm font-semibold text-[#0C0D10] tabular-nums">
                          R{campaign.budget.toLocaleString()}
                        </span>
                        <span className="tabular-nums">
                          {campaign.deliverables} deliverables
                        </span>
                        <span className="tabular-nums">
                          Due{' '}
                          {new Date(campaign.deadline).toLocaleDateString('en-ZA', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {campApps.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setExpandedId(isExpanded ? null : campaign.id)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 px-3 py-2 text-xs font-semibold text-[#0C0D10] hover:border-[#0C0D10]"
                        >
                          Applicants ({campApps.length})
                          {isExpanded ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}

                      {campaign.status === 'draft' && (
                        <button
                          type="button"
                          onClick={() => publishCampaign(campaign.id)}
                          className="cursor-pointer rounded-lg bg-[#EA580C] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#C2410C]"
                        >
                          Publish
                        </button>
                      )}

                      {campaign.status === 'active' && (
                        <button
                          type="button"
                          onClick={() => closeCampaign(campaign.id)}
                          className="cursor-pointer rounded-lg border border-neutral-300 px-3.5 py-2 text-xs font-semibold text-[#0C0D10] hover:border-[#0C0D10]"
                        >
                          Close Campaign
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => deleteCampaign(campaign.id)}
                        aria-label={`Delete ${campaign.title}`}
                        title="Delete campaign"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 text-[#525866] transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Expandable Applicants Review Panel */}
                  {isExpanded && campApps.length > 0 && (
                    <div className="mt-5 divide-y divide-neutral-200 border-t border-neutral-200 pt-4">
                      {campApps.map((app) => (
                        <div
                          key={app.id}
                          className="flex flex-col justify-between gap-4 py-4 first:pt-1 last:pb-0 sm:flex-row sm:items-center"
                        >
                          <div className="flex items-start gap-3">
                            <Avatar name={app.creatorName} src={app.creatorAvatar} size="md" />
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => onViewCreator?.(app.creatorId)}
                                  className="cursor-pointer font-semibold text-[#0C0D10] hover:text-[#EA580C]"
                                >
                                  {app.creatorName}
                                </button>
                                <span className="font-mono text-xs text-[#525866] tabular-nums">
                                  {(app.creatorFollowers / 1000).toFixed(1)}K · {app.creatorEngagement}% eng
                                </span>
                                <span
                                  className={`text-xs font-semibold capitalize ${statusTone(app.status)}`}
                                >
                                  {app.status}
                                </span>
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-[#525866]">
                                {app.pitch}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            {app.status !== 'accepted' && (
                              <button
                                type="button"
                                onClick={() => updateApplicationStatus(app.id, 'accepted')}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                              >
                                <Check className="h-3.5 w-3.5" />
                                Accept
                              </button>
                            )}
                            {app.status !== 'declined' && (
                              <button
                                type="button"
                                onClick={() => updateApplicationStatus(app.id, 'declined')}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-[#525866] hover:border-red-300 hover:text-red-700"
                              >
                                <X className="h-3.5 w-3.5" />
                                Decline
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      ) : (
        /* Creator Applications List */
        <div className="mt-6 space-y-4">
          {creatorApplications.length === 0 ? (
            <div className="rounded-xl border border-neutral-200 bg-white p-12 text-center">
              <p className="font-display text-base font-semibold text-[#0C0D10]">
                No applications found
              </p>
              <p className="mt-1 text-sm text-[#525866]">
                Browse the Campaign Marketplace to submit your first brief pitch.
              </p>
            </div>
          ) : (
            creatorApplications.map(({ app, campaign }) => (
              <article
                key={app.id}
                className="rounded-xl border border-neutral-200 bg-white p-6"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className={`font-semibold capitalize ${statusTone(app.status)}`}>
                        {app.status}
                      </span>
                      <span aria-hidden="true" className="text-neutral-300">
                        ·
                      </span>
                      <span className="text-[#525866]">{campaign.brandName}</span>
                      <span aria-hidden="true" className="text-neutral-300">
                        ·
                      </span>
                      <span className="text-[#525866]">{campaign.platform}</span>
                    </div>
                    <h2 className="mt-2 font-display text-lg font-bold text-[#0C0D10]">
                      {campaign.title}
                    </h2>
                    <p className="mt-1.5 text-sm text-[#525866]">{app.pitch}</p>
                  </div>

                  <div className="shrink-0 text-left sm:text-right">
                    <div className="font-mono text-base font-semibold text-[#0C0D10] tabular-nums">
                      R{campaign.budget.toLocaleString()}
                    </div>
                    <div className="mt-1 font-mono text-xs text-[#525866] tabular-nums">
                      Applied {app.createdAt}
                    </div>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      )}
    </div>
  );
}
