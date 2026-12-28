import React, { useState } from 'react';
import { ExternalLink, MapPin, Pencil, X } from 'lucide-react';
import { useCre8ta } from '../../context/Cre8taContext';
import type { CampaignCategory, SocialLinks } from '../../types/cre8ta';
import { Avatar } from '../ui/Avatar';

const ALL_NICHES: CampaignCategory[] = [
  'Fashion',
  'Tech',
  'Food',
  'Travel',
  'Lifestyle',
  'Fitness',
];

const SOCIAL_URLS: Record<keyof SocialLinks, (handle: string) => string> = {
  instagram: (h) => `https://instagram.com/${h.replace(/^@/, '')}`,
  tiktok: (h) => `https://tiktok.com/@${h.replace(/^@/, '')}`,
  youtube: (h) => `https://youtube.com/@${h.replace(/^@/, '')}`,
  twitter: (h) => `https://x.com/${h.replace(/^@/, '')}`,
};

interface CreatorProfileViewProps {
  creatorId?: string;
}

export default function CreatorProfileView({ creatorId }: CreatorProfileViewProps) {
  const { user, creators, updateProfile, invitedCreatorIds, toggleInviteCreator } = useCre8ta();
  const [activeTab, setActiveTab] = useState<'portfolio' | 'metrics' | 'reviews'>('portfolio');
  const [editing, setEditing] = useState(false);

  const targetCreator = creatorId
    ? creators.find((c) => c.id === creatorId) ?? user
    : user?.role === 'creator'
      ? user
      : creators[0];

  const isOwner = Boolean(user && targetCreator && user.id === targetCreator.id);
  const profile = targetCreator?.creatorProfile;

  const [formName, setFormName] = useState(targetCreator?.name ?? '');
  const [formLocation, setFormLocation] = useState(targetCreator?.location ?? '');
  const [formBio, setFormBio] = useState(targetCreator?.bio ?? '');
  const [formNiches, setFormNiches] = useState<CampaignCategory[]>(profile?.niches ?? ['Lifestyle']);
  const [formLinks, setFormLinks] = useState<SocialLinks>(profile?.socialLinks ?? {});

  const openEditor = () => {
    if (!targetCreator) return;
    setFormName(targetCreator.name);
    setFormLocation(targetCreator.location);
    setFormBio(targetCreator.bio);
    setFormNiches(targetCreator.creatorProfile?.niches ?? ['Lifestyle']);
    setFormLinks(targetCreator.creatorProfile?.socialLinks ?? {});
    setEditing(true);
  };

  const toggleNiche = (n: CampaignCategory) => {
    setFormNiches((prev) =>
      prev.includes(n) ? (prev.length > 1 ? prev.filter((item) => item !== n) : prev) : [...prev, n]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    updateProfile({
      name: formName,
      location: formLocation,
      bio: formBio,
      niches: formNiches,
      socialLinks: formLinks,
    });
    setEditing(false);
  };

  if (!targetCreator || !profile) {
    return (
      <div className="rounded-xl border border-neutral-200 bg-white p-10 text-center text-sm text-[#525866]">
        Creator profile not found.
      </div>
    );
  }

  const socialEntries = (Object.entries(profile.socialLinks) as Array<[keyof SocialLinks, string | undefined]>)
    .filter(([, value]) => Boolean(value && value.trim()));

  const isInvited = invitedCreatorIds.includes(targetCreator.id);

  return (
    <div className="max-w-4xl">
      {/* Header Card */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
          <div className="flex items-start gap-4">
            <Avatar name={targetCreator.name} src={targetCreator.avatar} size="xl" />
            <div>
              <p className="text-xs text-[#525866]">
                {profile.handle} · {profile.niches.join(' · ')}
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0C0D10]">
                {targetCreator.name}
              </h1>
              <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#525866]">
                <MapPin className="h-3.5 w-3.5" />
                {targetCreator.location}
              </p>
            </div>
          </div>

          {isOwner ? (
            <button
              type="button"
              onClick={openEditor}
              className="inline-flex cursor-pointer items-center gap-2 self-start rounded-lg border border-neutral-300 px-4 py-2 text-xs font-semibold text-[#0C0D10] transition-colors hover:border-[#0C0D10]"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Profile
            </button>
          ) : (
            <button
              type="button"
              onClick={() => toggleInviteCreator(targetCreator.id)}
              className={`cursor-pointer self-start rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                isInvited
                  ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  : 'bg-[#EA580C] text-white hover:bg-[#C2410C]'
              }`}
            >
              {isInvited ? 'Invite Sent' : 'Invite to Campaign'}
            </button>
          )}
        </div>

        <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#525866]">
          {targetCreator.bio || 'No bio added yet.'}
        </p>

        {socialEntries.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-4 text-xs font-medium text-[#0C0D10]">
            {socialEntries.map(([platform, handle]) => (
              <a
                key={platform}
                href={SOCIAL_URLS[platform](handle || '')}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 capitalize underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-[#EA580C] hover:decoration-[#EA580C]"
              >
                {platform}: {handle}
                <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-neutral-200 pt-6 sm:grid-cols-4">
          <div>
            <div className="font-mono text-xl font-semibold text-[#0C0D10] tabular-nums">
              {profile.followers.toLocaleString()}
            </div>
            <div className="text-xs text-[#525866]">Followers</div>
          </div>
          <div>
            <div className="font-mono text-xl font-semibold text-[#0C0D10] tabular-nums">
              {profile.engagement}%
            </div>
            <div className="text-xs text-[#525866]">Avg. Engagement</div>
          </div>
          <div>
            <div className="font-mono text-xl font-semibold text-[#0C0D10] tabular-nums">
              R{profile.avgRate.toLocaleString()}
            </div>
            <div className="text-xs text-[#525866]">Base Campaign Rate</div>
          </div>
          <div>
            <div className="font-mono text-xl font-semibold text-[#0C0D10] tabular-nums">
              {(profile.monthlyViews / 1000).toFixed(0)}K
            </div>
            <div className="text-xs text-[#525866]">Monthly Views</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 inline-flex gap-1 rounded-xl bg-neutral-200/70 p-1">
        {(['portfolio', 'metrics', 'reviews'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`cursor-pointer rounded-lg px-4 py-1.5 text-xs font-semibold capitalize transition-colors ${
              activeTab === tab
                ? 'bg-white text-[#0C0D10] shadow-xs'
                : 'text-[#525866] hover:text-[#0C0D10]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-5">
        {activeTab === 'portfolio' && (
          profile.portfolio.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2">
              {profile.portfolio.map((item) => (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-xl border border-neutral-200 bg-white"
                >
                  {item.coverImage && (
                    <div className="h-44 w-full overflow-hidden border-b border-neutral-200 bg-neutral-100">
                      <img
                        src={item.coverImage}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-5">
                    <p className="text-xs text-[#525866]">
                      {item.brand} · {item.platform}
                    </p>
                    <h2 className="mt-1 font-display text-base font-bold text-[#0C0D10]">
                      {item.title}
                    </h2>
                    <div className="mt-3 flex items-center gap-4 font-mono text-xs text-[#525866] tabular-nums">
                      <span>{item.views} views</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.engagement} engagement</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-neutral-200 bg-white p-10 text-center text-sm text-[#525866]">
              No portfolio items published yet.
            </div>
          )
        )}

        {activeTab === 'metrics' && (
          <div className="rounded-xl border border-neutral-200 bg-white p-6">
            <h2 className="font-display text-base font-bold text-[#0C0D10]">
              Performance Summary
            </h2>
            <div className="mt-5 divide-y divide-neutral-200 text-sm">
              <div className="flex items-center justify-between py-3">
                <span className="text-[#525866]">Monthly video &amp; story impressions</span>
                <span className="font-mono font-semibold text-[#0C0D10] tabular-nums">
                  {profile.monthlyViews.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-[#525866]">Completed brand campaigns</span>
                <span className="font-mono font-semibold text-[#0C0D10] tabular-nums">
                  {profile.completedCampaigns}
                </span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-[#525866]">Average deliverable turnaround</span>
                <span className="font-mono font-semibold text-[#0C0D10] tabular-nums">
                  {profile.completedCampaigns > 0 ? '4.5 days' : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          profile.reviews.length > 0 ? (
            <div className="space-y-4">
              {profile.reviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-xl border border-neutral-200 bg-white p-6"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#525866]">
                    <span className="font-semibold text-[#0C0D10]">{review.brandName}</span>
                    <span className="font-mono tabular-nums">{review.date}</span>
                  </div>
                  <p className="mt-1 text-xs text-[#525866]">{review.campaignTitle}</p>
                  <p className="mt-3 text-sm leading-relaxed text-[#0C0D10]">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-neutral-200 bg-white p-10 text-center text-sm text-[#525866]">
              No brand reviews yet.
            </div>
          )
        )}
      </div>

      {/* Edit Profile Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setEditing(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-profile-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-neutral-200 bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
              <h2 id="edit-profile-title" className="font-display text-lg font-bold text-[#0C0D10]">
                Edit Creator Profile
              </h2>
              <button
                type="button"
                onClick={() => setEditing(false)}
                aria-label="Close edit profile"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#525866] hover:bg-neutral-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0C0D10]" htmlFor="prof-name">
                  Full Name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-neutral-300 px-3.5 py-2 text-sm text-[#0C0D10] focus:border-[#EA580C] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0C0D10]" htmlFor="prof-loc">
                  Location
                </label>
                <input
                  id="prof-loc"
                  type="text"
                  value={formLocation}
                  onChange={(e) => setFormLocation(e.target.value)}
                  placeholder="e.g. Johannesburg, Gauteng"
                  className="mt-1.5 w-full rounded-lg border border-neutral-300 px-3.5 py-2 text-sm text-[#0C0D10] focus:border-[#EA580C] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0C0D10]" htmlFor="prof-bio">
                  Bio
                </label>
                <textarea
                  id="prof-bio"
                  rows={3}
                  value={formBio}
                  onChange={(e) => setFormBio(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-neutral-300 px-3.5 py-2 text-sm text-[#0C0D10] focus:border-[#EA580C] focus:outline-none"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#0C0D10]">Content Niches</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {ALL_NICHES.map((niche) => {
                    const active = formNiches.includes(niche);
                    return (
                      <button
                        key={niche}
                        type="button"
                        onClick={() => toggleNiche(niche)}
                        className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'border-[#EA580C] bg-[#EA580C]/10 text-[#EA580C]'
                            : 'border-neutral-200 text-[#525866] hover:border-neutral-300'
                        }`}
                      >
                        {niche}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <span className="block text-xs font-semibold text-[#0C0D10]">Social Handles</span>
                {(['instagram', 'tiktok', 'youtube', 'twitter'] as const).map((net) => (
                  <div key={net} className="flex items-center gap-3">
                    <span className="w-20 text-xs font-medium capitalize text-[#525866]">
                      {net === 'twitter' ? 'X / Twitter' : net}
                    </span>
                    <input
                      type="text"
                      value={formLinks[net] ?? ''}
                      onChange={(e) =>
                        setFormLinks((prev) => ({ ...prev, [net]: e.target.value }))
                      }
                      placeholder="@handle"
                      className="flex-1 rounded-lg border border-neutral-300 px-3 py-1.5 text-sm text-[#0C0D10] focus:border-[#EA580C] focus:outline-none"
                    />
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-3 border-t border-neutral-200 pt-4">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="cursor-pointer rounded-lg border border-neutral-300 px-4 py-2 text-xs font-semibold text-[#0C0D10]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-lg bg-[#EA580C] px-5 py-2 text-xs font-semibold text-white hover:bg-[#C2410C]"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
