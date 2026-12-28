import { useMemo, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { useCre8ta } from '../../context/Cre8taContext';
import type { CampaignCategory } from '../../types/cre8ta';
import { Avatar } from '../ui/Avatar';

const PLATFORMS = ['All Platforms', 'Instagram', 'TikTok', 'YouTube', 'Twitter'] as const;
const NICHES: Array<'All Niches' | CampaignCategory> = [
  'All Niches',
  'Fashion',
  'Tech',
  'Food',
  'Travel',
  'Lifestyle',
  'Fitness',
];

interface DiscoverCreatorsProps {
  onViewCreator: (creatorId: string) => void;
}

export default function DiscoverCreators({ onViewCreator }: DiscoverCreatorsProps) {
  const { creators, invitedCreatorIds, toggleInviteCreator } = useCre8ta();
  const [query, setQuery] = useState('');
  const [platform, setPlatform] = useState<(typeof PLATFORMS)[number]>('All Platforms');
  const [niche, setNiche] = useState<(typeof NICHES)[number]>('All Niches');
  const [notice, setNotice] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return creators.filter((creator) => {
      const profile = creator.creatorProfile;
      const matchesQuery =
        !q ||
        creator.name.toLowerCase().includes(q) ||
        creator.bio.toLowerCase().includes(q) ||
        creator.location.toLowerCase().includes(q) ||
        (profile?.handle || '').toLowerCase().includes(q);

      const matchesPlatform =
        platform === 'All Platforms' ||
        Object.entries(profile?.socialLinks ?? {}).some(
          ([key, val]) => Boolean(val) && key.toLowerCase() === platform.toLowerCase()
        );

      const matchesNiche =
        niche === 'All Niches' ||
        (profile?.niches ?? []).some((n) => n.toLowerCase() === niche.toLowerCase());

      return matchesQuery && matchesPlatform && matchesNiche;
    });
  }, [creators, query, platform, niche]);

  const handleInvite = (creatorId: string, name: string) => {
    const invitedNow = toggleInviteCreator(creatorId);
    setNotice(invitedNow ? `Campaign invite sent to ${name}.` : `Removed invite for ${name}.`);
  };

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0C0D10] sm:text-3xl">
            Discover Creators
          </h1>
          <p className="mt-1 text-sm text-[#525866]">
            Filter verified South African creators by platform, niche, engagement, and ZAR rate.
          </p>
        </div>
        <span className="font-mono text-xs text-[#525866] tabular-nums">
          {filtered.length} verified {filtered.length === 1 ? 'creator' : 'creators'}
        </span>
      </div>

      {notice && (
        <div
          role="status"
          className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="cursor-pointer text-xs font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="mt-6 grid gap-3 rounded-xl border border-neutral-200 bg-white p-4 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, handle, or city..."
            aria-label="Search creators"
            className="w-full rounded-lg border border-neutral-200 bg-white py-2 pr-3 pl-9 text-sm text-[#0C0D10] placeholder:text-neutral-400 focus:border-[#EA580C] focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by platform"
          value={platform}
          onChange={(e) => setPlatform(e.target.value as (typeof PLATFORMS)[number])}
          className="cursor-pointer rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-[#0C0D10] focus:border-[#EA580C] focus:outline-none"
        >
          {PLATFORMS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by niche"
          value={niche}
          onChange={(e) => setNiche(e.target.value as (typeof NICHES)[number])}
          className="cursor-pointer rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-[#0C0D10] focus:border-[#EA580C] focus:outline-none"
        >
          {NICHES.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>

      {/* Creators Grid */}
      {filtered.length === 0 ? (
        <div className="mt-6 rounded-xl border border-neutral-200 bg-white p-12 text-center text-sm text-[#525866]">
          No creators match your current filters.
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((creator) => {
            const profile = creator.creatorProfile;
            const invited = invitedCreatorIds.includes(creator.id);

            return (
              <article
                key={creator.id}
                className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-6 transition-colors duration-150 hover:border-neutral-300"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={creator.name} src={creator.avatar} size="lg" />
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onViewCreator(creator.id)}
                          className="cursor-pointer truncate text-left font-display text-base font-bold text-[#0C0D10] transition-colors hover:text-[#EA580C]"
                        >
                          {creator.name}
                        </button>
                        <p className="truncate text-xs text-[#525866]">{creator.location}</p>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-[#525866]">
                    {(profile?.niches ?? ['Creator']).join(' · ')}
                  </p>

                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#525866]">
                    {creator.bio || 'South African digital creator available for brand campaigns.'}
                  </p>
                </div>

                <div>
                  <div className="mt-5 grid grid-cols-3 divide-x divide-neutral-200 border-y border-neutral-200 py-3 text-center">
                    <div>
                      <div className="font-mono text-sm font-semibold text-[#0C0D10] tabular-nums">
                        {((profile?.followers ?? 0) / 1000).toFixed(1)}K
                      </div>
                      <div className="text-[11px] text-[#525866]">Followers</div>
                    </div>
                    <div>
                      <div className="font-mono text-sm font-semibold text-[#0C0D10] tabular-nums">
                        {profile?.engagement ?? 0}%
                      </div>
                      <div className="text-[11px] text-[#525866]">Eng.</div>
                    </div>
                    <div>
                      <div className="font-mono text-sm font-semibold text-[#0C0D10] tabular-nums">
                        R{((profile?.avgRate ?? 0) / 1000).toFixed(1)}K
                      </div>
                      <div className="text-[11px] text-[#525866]">Avg Rate</div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onViewCreator(creator.id)}
                      className="flex-1 cursor-pointer rounded-lg border border-neutral-300 px-3 py-2 text-xs font-semibold text-[#0C0D10] transition-colors hover:border-[#0C0D10]"
                    >
                      View Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInvite(creator.id, creator.name)}
                      className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                        invited
                          ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                          : 'bg-[#0C0D10] text-white hover:bg-[#EA580C]'
                      }`}
                    >
                      {invited && <Check className="h-3.5 w-3.5" />}
                      {invited ? 'Invited' : 'Invite'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
