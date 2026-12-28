import { useMemo, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { useCre8ta } from '../../context/Cre8taContext';
import type { Campaign, CampaignCategory, RoutePage, SocialPlatform } from '../../types/cre8ta';

const CATEGORIES: Array<'All' | CampaignCategory> = [
  'All',
  'Fashion',
  'Tech',
  'Food',
  'Travel',
  'Lifestyle',
  'Fitness',
];

const PLATFORMS: Array<'All' | SocialPlatform> = ['All', 'Instagram', 'TikTok', 'YouTube', 'X'];

const BUDGETS = ['All Budgets', 'Under R12K', 'R12K–R22K', 'R22K+'] as const;

interface CampaignMarketplaceProps {
  onNavigate?: (page: RoutePage) => void;
}

export default function CampaignMarketplace({ onNavigate }: CampaignMarketplaceProps) {
  const { user, campaigns, applications, applyToCampaign } = useCre8ta();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | CampaignCategory>('All');
  const [platform, setPlatform] = useState<'All' | SocialPlatform>('All');
  const [budget, setBudget] = useState<(typeof BUDGETS)[number]>('All Budgets');
  const [selected, setSelected] = useState<Campaign | null>(null);
  const [pitch, setPitch] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const appliedIds = useMemo(() => {
    if (!user) return new Set<string>();
    return new Set(applications.filter((a) => a.creatorId === user.id).map((a) => a.campaignId));
  }, [applications, user]);

  const activeCampaigns = useMemo(() => {
    const q = query.trim().toLowerCase();
    return campaigns.filter((c) => {
      if (c.status !== 'active') return false;
      const matchesQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.brandName.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q);
      const matchesCategory = category === 'All' || c.category === category;
      const matchesPlatform = platform === 'All' || c.platform === platform;
      let matchesBudget = true;
      if (budget === 'Under R12K') matchesBudget = c.budget < 12000;
      else if (budget === 'R12K–R22K') matchesBudget = c.budget >= 12000 && c.budget <= 22000;
      else if (budget === 'R22K+') matchesBudget = c.budget > 22000;
      return matchesQuery && matchesCategory && matchesPlatform && matchesBudget;
    });
  }, [campaigns, query, category, platform, budget]);

  const openBrief = (campaign: Campaign) => {
    setSelected(campaign);
    setPitch('');
    setFeedback(null);
  };

  const handleApply = () => {
    if (!selected) return;
    if (!user) {
      onNavigate?.('login');
      return;
    }
    const res = applyToCampaign(selected.id, pitch);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setPitch('');
    }
  };

  const clearFilters = () => {
    setQuery('');
    setCategory('All');
    setPlatform('All');
    setBudget('All Budgets');
  };

  return (
    <div>
      <div className="grid items-stretch overflow-hidden rounded-2xl border border-neutral-200 bg-white sm:grid-cols-12">
        <div className="h-44 border-b border-neutral-200 bg-[#F7F7F8] sm:col-span-4 sm:h-auto sm:border-r sm:border-b-0">
          <img
            src="/src/assets/images/illus_creator_matching_1798451562729.jpg"
            alt="Editorial illustration of a South African creator framing a shot beside campaign moodboards"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
        </div>
        <div className="flex flex-col justify-between gap-4 p-6 sm:col-span-8 sm:flex-row sm:items-end sm:p-7">
          <div>
            <p className="text-xs font-semibold text-[#EA580C]">Funded Brand Briefs</p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0C0D10] sm:text-3xl">
              Campaign Marketplace
            </h1>
            <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-[#525866]">
              Browse active South African brand collaborations with upfront ZAR budgets, clear
              deliverables, and direct creator pitches.
            </p>
          </div>
          <p className="shrink-0 font-mono text-xs font-semibold text-[#0C0D10] tabular-nums">
            {activeCampaigns.length} {activeCampaigns.length === 1 ? 'brief' : 'briefs'} open
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mt-6 grid gap-3 rounded-xl border border-neutral-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search briefs or brands..."
            aria-label="Search briefs"
            className="w-full rounded-lg border border-neutral-200 bg-white py-2 pr-3 pl-9 text-sm text-[#0C0D10] placeholder:text-neutral-400 focus:border-[#EA580C] focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => setCategory(e.target.value as 'All' | CampaignCategory)}
          className="cursor-pointer rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-[#0C0D10] focus:border-[#EA580C] focus:outline-none"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All Categories' : c}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by platform"
          value={platform}
          onChange={(e) => setPlatform(e.target.value as 'All' | SocialPlatform)}
          className="cursor-pointer rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-[#0C0D10] focus:border-[#EA580C] focus:outline-none"
        >
          {PLATFORMS.map((p) => (
            <option key={p} value={p}>
              {p === 'All' ? 'All Platforms' : p}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by budget"
          value={budget}
          onChange={(e) => setBudget(e.target.value as (typeof BUDGETS)[number])}
          className="cursor-pointer rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-[#0C0D10] focus:border-[#EA580C] focus:outline-none"
        >
          {BUDGETS.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      {/* Campaign Cards Grid */}
      {activeCampaigns.length > 0 ? (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {activeCampaigns.map((campaign) => {
            const applied = appliedIds.has(campaign.id);
            const appCount = applications.filter((a) => a.campaignId === campaign.id).length;

            return (
              <article
                key={campaign.id}
                className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-6 transition-colors duration-150 hover:border-neutral-300"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 text-xs text-[#525866]">
                    <span className="truncate">
                      {campaign.brandName} · {campaign.category} · {campaign.platform}
                    </span>
                    {applied && (
                      <span className="inline-flex shrink-0 items-center gap-1 font-medium text-emerald-700">
                        <Check className="h-3.5 w-3.5" />
                        Applied
                      </span>
                    )}
                  </div>

                  <h2 className="mt-2 font-display text-lg font-bold tracking-tight text-[#0C0D10]">
                    {campaign.title}
                  </h2>

                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#525866]">
                    {campaign.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-4 border-t border-neutral-200 pt-4">
                  <div className="flex items-baseline gap-4">
                    <span className="font-mono text-base font-semibold text-[#0C0D10] tabular-nums">
                      R{campaign.budget.toLocaleString()}
                    </span>
                    <span className="text-xs text-[#525866] tabular-nums">
                      {campaign.deliverables} deliverables · Due{' '}
                      {new Date(campaign.deadline).toLocaleDateString('en-ZA', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => openBrief(campaign)}
                    className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg border border-neutral-300 px-3.5 py-2 text-xs font-semibold text-[#0C0D10] transition-colors duration-150 hover:border-[#0C0D10] hover:bg-[#0C0D10] hover:text-white"
                  >
                    {applied ? 'View Brief' : `Review (${appCount})`}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-6 flex flex-col items-center rounded-xl border border-neutral-200 bg-white p-10 text-center">
          <div className="mb-5 w-56 overflow-hidden rounded-xl border border-neutral-200 bg-[#F7F7F8]">
            <img
              src="/src/assets/images/illus_creator_matching_1798451562729.jpg"
              alt="Creator framing a shot beside campaign moodboards"
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <p className="font-display text-base font-semibold text-[#0C0D10]">
            No campaigns match your filters
          </p>
          <p className="mt-1 text-sm text-[#525866]">
            Try broadening your category, platform, or budget range.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 cursor-pointer rounded-lg border border-neutral-300 px-4 py-2 text-xs font-semibold text-[#0C0D10] hover:border-[#0C0D10]"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Brief Detail & Application Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setSelected(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="brief-modal-title"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#525866]">
                  {selected.brandName} · {selected.category} · {selected.platform}
                </p>
                <h2
                  id="brief-modal-title"
                  className="mt-1 font-display text-xl font-bold tracking-tight text-[#0C0D10]"
                >
                  {selected.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close brief"
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#525866] hover:bg-neutral-100 hover:text-[#0C0D10]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-3 divide-x divide-neutral-200 border-y border-neutral-200 py-4">
              <div className="pr-4">
                <div className="text-xs text-[#525866]">Budget</div>
                <div className="mt-1 font-mono text-base font-semibold text-[#0C0D10] tabular-nums">
                  R{selected.budget.toLocaleString()}
                </div>
              </div>
              <div className="px-4">
                <div className="text-xs text-[#525866]">Deliverables</div>
                <div className="mt-1 font-mono text-base font-semibold text-[#0C0D10] tabular-nums">
                  {selected.deliverables} assets
                </div>
              </div>
              <div className="pl-4">
                <div className="text-xs text-[#525866]">Deadline</div>
                <div className="mt-1 font-mono text-base font-semibold text-[#0C0D10] tabular-nums">
                  {new Date(selected.deadline).toLocaleDateString('en-ZA', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </div>
              </div>
            </div>

            <div className="mt-5">
              <h3 className="text-xs font-semibold text-[#0C0D10]">Campaign Overview</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#525866]">{selected.description}</p>
            </div>

            {selected.requirements.length > 0 && (
              <div className="mt-5">
                <h3 className="text-xs font-semibold text-[#0C0D10]">Requirements</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-[#525866]">
                  {selected.requirements.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#EA580C]" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {!appliedIds.has(selected.id) && (
              <div className="mt-6">
                <label
                  htmlFor="campaign-pitch"
                  className="block text-xs font-semibold text-[#0C0D10]"
                >
                  Your pitch note (optional)
                </label>
                <textarea
                  id="campaign-pitch"
                  rows={3}
                  value={pitch}
                  onChange={(e) => setPitch(e.target.value)}
                  placeholder="Share your creative angle, shoot location, or turnaround timeline..."
                  className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-[#0C0D10] placeholder:text-neutral-400 focus:border-[#EA580C] focus:outline-none"
                />
              </div>
            )}

            {feedback && (
              <p
                role="status"
                className={`mt-4 rounded-lg px-3.5 py-2.5 text-xs font-medium ${
                  feedback.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'
                }`}
              >
                {feedback.text}
              </p>
            )}

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="cursor-pointer rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-[#0C0D10] hover:border-[#0C0D10]"
              >
                Close
              </button>
              <button
                type="button"
                disabled={appliedIds.has(selected.id)}
                onClick={handleApply}
                className="cursor-pointer rounded-lg bg-[#EA580C] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#C2410C] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {appliedIds.has(selected.id)
                  ? 'Already Applied'
                  : user
                    ? 'Submit Application'
                    : 'Sign In to Apply'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
