import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, X } from 'lucide-react';
import { useCre8ta } from '../context/Cre8taContext';
import { ASSETS, LANDING_TESTIMONIALS, SEED_CAMPAIGNS } from '../data/seedData';
import type { RoutePage } from '../types/cre8ta';
import { Avatar } from './ui/Avatar';
import {
  SwipeableIllustrationStack,
  type StackedIllustrationCard,
} from './ui/SwipeableIllustrationStack';

interface LandingPageProps {
  onNavigate: (page: RoutePage) => void;
}

interface CreatorReelItem {
  id: string;
  handle: string;
  creatorName: string;
  city: string;
  category: string;
  platform: 'TikTok' | 'Instagram' | 'YouTube';
  views: string;
  engagement: string;
  brandName: string;
  payout: string;
  caption: string;
  image: string;
  alt: string;
}

const HERO_REELS: CreatorReelItem[] = [
  {
    id: 'reel-friends',
    handle: '@zinhle_skin',
    creatorName: 'Zinhle & Lerato',
    city: 'Cape Town',
    category: 'GRWM & Beauty',
    platform: 'TikTok',
    views: '590K',
    engagement: '8.6%',
    brandName: 'Bathu Footwear',
    payout: 'R16,000',
    caption:
      'Golden hour street check in Cape Town: two creators, one phone, zero stiff studio scripts.',
    image: ASSETS.ugcRooftopFriends,
    alt: 'Two smiling South African creators filming a golden-hour selfie video together outdoors',
  },
  {
    id: 'reel-mirror',
    handle: '@tshepiso_malema',
    creatorName: 'Tshepiso Malema',
    city: 'Johannesburg',
    category: 'Fashion',
    platform: 'Instagram',
    views: '680K',
    engagement: '8.3%',
    brandName: 'Solo Collective SA',
    payout: 'R18,500',
    caption:
      'GRWM styling relaxed sand linen and gum-sole canvas runners for a full day across Braamfontein.',
    image: ASSETS.ugcFashionMirror,
    alt: 'South African fashion creator styling a sand linen overshirt near a full-length mirror in a sunlit loft',
  },
  {
    id: 'reel-skincare',
    handle: '@zinhle_skin',
    creatorName: 'Zinhle Dlamini',
    city: 'Johannesburg',
    category: 'GRWM & Beauty',
    platform: 'TikTok',
    views: '482K',
    engagement: '7.8%',
    brandName: 'Aura Botanicals',
    payout: 'R13,000',
    caption:
      'Morning barrier routine in 3 steps before heading to set. Zero heavy filters, just real window light.',
    image: ASSETS.ugcGrwmSkincare,
    alt: 'South African creator applying facial serum in a sunlit minimalist tiled bathroom mirror',
  },
];

const STACKED_ILLUSTRATIONS: StackedIllustrationCard[] = [
  {
    id: 'stack-iphone17-grwm',
    indexLabel: '01',
    timeLabel: '07:15 AM',
    title: 'Film your GRWM straight from your phone.',
    subtitle: 'iPhone 17 · GRWM Video',
    handle: '@zinhle_skin',
    format: 'TikTok & Reels · 11:36 raw cut',
    metric: '482K views',
    description:
      'No agency studio required. Prop your phone by the bathroom mirror, share your honest morning skincare and outfit prep, and turn everyday authenticity into funded brand partnerships.',
    image: ASSETS.stackIphone17Grwm,
    alt: 'Editorial illustration of a sleek titanium iPhone 17 displaying a Get Ready With Me skincare video by a South African creator',
  },
  {
    id: 'stack-coffee-tripod',
    indexLabel: '02',
    timeLabel: '08:30 AM',
    title: 'Capture slow morning rituals that brands love.',
    subtitle: 'Iced Coffee & Desk Tripod',
    handle: '@naledi_khumalo',
    format: 'Instagram Reel · Lifestyle UGC',
    metric: '310K views',
    description:
      'Tactile B-roll like iced espresso pours, natural window shadows, and desk setups delivers the highest save rates for South African coffee, wellness, and homeware brands.',
    image: ASSETS.stackCoffeeTripod,
    alt: 'Editorial illustration of iced espresso pouring into a ribbed glass filmed live by a smartphone on a compact tabletop tripod',
  },
  {
    id: 'stack-lookbook-studio',
    indexLabel: '03',
    timeLabel: '11:00 AM',
    title: 'Style full lookbooks on your own creative terms.',
    subtitle: 'Loft Mirror & Wardrobe Rack',
    handle: '@tshepiso_malema',
    format: 'Instagram Carousel + Reel',
    metric: '680K views',
    description:
      'Every fashion brief on Cre8ta defines usage rights, deliverable counts, and ZAR budgets upfront so your lookbook shoot stays focused on styling instead of back-and-forth DMs.',
    image: ASSETS.stackLookbookStudio,
    alt: 'Editorial illustration of a South African fashion creator buttoning a tailored sand blazer beside a rolling wardrobe rack, mirror, and ember-accented sneakers',
  },
  {
    id: 'stack-rooftop-gimbal',
    indexLabel: '04',
    timeLabel: '04:45 PM',
    title: 'Take the campaign outdoors at golden hour.',
    subtitle: 'Rooftop Gimbal & Sunset Set',
    handle: '@lesley_zibu',
    format: 'YouTube Shorts & TikTok',
    metric: '8.4% engagement',
    description:
      'Whether you shoot handheld on a smartphone gimbal or pack a compact LED key light for city rooftops, Cre8ta pairs you with brands looking for real local energy.',
    image: ASSETS.stackRooftopGimbal,
    alt: 'Editorial illustration of a South African content creator filming a golden-hour vertical Reel on a city rooftop with a smartphone gimbal and LED light',
  },
  {
    id: 'stack-edit-payout',
    indexLabel: '05',
    timeLabel: '07:40 PM',
    title: 'Wrap the edit and watch your payout settle.',
    subtitle: 'Vertical Cut & Direct Settlement',
    handle: '@tshepiso_malema',
    format: 'Approved · Escrow Released',
    metric: 'R18,500 settled',
    description:
      'Draft scroll-stopping captions in AI Studio, upload your final link for brand approval, and receive clean, escrow-backed settlements directly to your local account.',
    image: ASSETS.stackEditPayout,
    alt: 'Editorial illustration of a creator editing desk with a laptop vertical video timeline, studio headphones, coffee mug, and ember orange settlement confirmation card',
  },
];

const HERO_CREATOR_ROWS = [
  { handle: '@tshepiso_malema', reach: '185K', avatar: ASSETS.tshepiso },
  { handle: '@lesley_zibu', reach: '129K', avatar: ASSETS.lesley },
  { handle: '@naledi_khumalo', reach: '94K', avatar: ASSETS.naledi },
] as const;

const PARTNER_BRANDS = [
  'SOLO COLLECTIVE',
  'BATHU',
  'VELD & VINE',
  'KASI TECH',
  'MZANSI RUN',
  'CAPE COASTAL',
] as const;

const FORMAT_CAPTIONS = {
  grwm: {
    label: 'GRWM Hook',
    text: 'POV: Getting ready for a paid brand shoot when the deliverables, usage rights, and ZAR budget are already locked in before you pour coffee.',
  },
  lookbook: {
    label: 'Lookbook',
    text: 'Three everyday ways to style Solo Collective’s summer canvas runner from Braamfontein coffee stops to golden-hour rooftop sets.',
  },
  cta: {
    label: 'Brand CTA',
    text: 'Filmed in natural light, worn all week. Tap the link in bio to shop the Summer 2027 drop with next-day delivery across SA.',
  },
} as const;

export default function LandingPage({ onNavigate }: LandingPageProps) {
  const { user, enterDemoWorkspace, campaigns, isLiveBackend } = useCre8ta();
  const [selectedReel, setSelectedReel] = useState<CreatorReelItem | null>(null);
  const [selectedBriefIds, setSelectedBriefIds] = useState<string[]>(['camp-1', 'camp-3']);
  const [captionMode, setCaptionMode] = useState<keyof typeof FORMAT_CAPTIONS>('grwm');

  const activeBriefs = useMemo(() => {
    const liveActive = campaigns.filter((c) => c.status === 'active').slice(0, 3);
    return liveActive.length > 0 ? liveActive : SEED_CAMPAIGNS.slice(0, 3);
  }, [campaigns]);

  const selectedBriefTotal = useMemo(
    () =>
      activeBriefs
        .filter((brief) => selectedBriefIds.includes(brief.id))
        .reduce((sum, brief) => sum + brief.budget, 0),
    [activeBriefs, selectedBriefIds]
  );

  const toggleBrief = (id: string) => {
    setSelectedBriefIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openCreatorDemo = () => {
    if (isLiveBackend) {
      onNavigate(user ? (user.role === 'brand' ? 'brand-dashboard' : 'creator-dashboard') : 'register');
      return;
    }
    enterDemoWorkspace('creator');
    onNavigate('creator-dashboard');
  };

  const openBrandDemo = () => {
    if (isLiveBackend) {
      onNavigate(user ? (user.role === 'brand' ? 'brand-dashboard' : 'creator-dashboard') : 'register');
      return;
    }
    enterDemoWorkspace('brand');
    onNavigate('brand-dashboard');
  };

  const briefThumbnails: Record<string, string> = {
    'camp-1': ASSETS.ugcFashionMirror,
    'camp-2': ASSETS.lesley,
    'camp-3': ASSETS.ugcMorningCoffee,
  };

  return (
    <div className="overflow-x-clip bg-white text-[#0C0D10]">
      {/* Hero: Centered Editorial Statement + Fanned 4-Card Creator Showcase */}
      <section className="overflow-x-clip bg-gradient-to-b from-[#F7F7F8] via-[#FAFAFB] to-white pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-16 lg:pb-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <h1
              className="font-display font-extrabold tracking-tight text-[#0C0D10]"
              style={{ fontSize: 'clamp(2.15rem, 8.2vw, 4.35rem)', lineHeight: 1.05 }}
            >
              Content that
              <br />
              stops the{' '}
              <span className="inline-block rounded-full bg-[#EA580C] px-3.5 py-0.5 text-white sm:px-5">
                scroll.
              </span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#525866] sm:mt-5 sm:text-base">
              Real South African creators turning everyday GRWM routines, lookbooks, and honest
              reviews into funded brand campaigns with clear briefs and direct ZAR payouts.
            </p>

            <div className="mt-6 flex w-full flex-col items-stretch justify-center gap-2.5 sm:mt-8 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
              <button
                type="button"
                onClick={openCreatorDemo}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-3 whitespace-nowrap shrink-0 rounded-full bg-[#0C0D10] py-2.5 pr-6 pl-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#EA580C] sm:w-auto"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#0C0D10]">
                  <ArrowRight className="h-4 w-4" />
                </span>
                Start Creating Free
              </button>
              <button
                type="button"
                onClick={openBrandDemo}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap shrink-0 px-4 py-2.5 text-sm font-semibold text-[#525866] transition-colors duration-150 hover:text-[#0C0D10] sm:w-auto"
              >
                Hire creators as a brand
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* 4-Card Fanned Vertical Creator Showcase */}
          <div className="mx-auto mt-10 grid max-w-[1080px] grid-cols-2 items-stretch gap-3 sm:mt-14 sm:gap-5 lg:mt-16 lg:grid-cols-4">
            {/* Card 1: Candid Duo Reel */}
            <button
              type="button"
              onClick={() => setSelectedReel(HERO_REELS[0])}
              className="group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-2xl bg-[#F7F7F8] text-left transition-transform duration-200 hover:z-10 hover:scale-[1.02] lg:-rotate-2 lg:translate-y-3 lg:hover:rotate-0 lg:hover:translate-y-0"
            >
              <img
                src={ASSETS.ugcRooftopFriends}
                alt="Two South African creators filming a golden-hour Reel together"
                referrerPolicy="no-referrer"
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-2.5 pt-8 sm:p-4 sm:pt-12">
                <div className="flex items-center justify-between gap-1.5 text-[11px] text-white sm:gap-2 sm:text-xs">
                  <span className="truncate font-semibold">@zinhle_skin</span>
                  <span className="shrink-0 font-mono text-[10px] text-white/85 tabular-nums sm:text-[11px]">
                    590K
                  </span>
                </div>
              </div>
            </button>

            {/* Card 2: Fashion Mirror GRWM */}
            <button
              type="button"
              onClick={() => setSelectedReel(HERO_REELS[1])}
              className="group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-2xl bg-[#F7F7F8] text-left transition-transform duration-200 hover:z-10 hover:scale-[1.02] lg:rotate-1 lg:hover:rotate-0"
            >
              <img
                src={ASSETS.ugcFashionMirror}
                alt="South African fashion creator styling an outfit by a sunlit studio mirror"
                referrerPolicy="no-referrer"
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-2.5 pt-8 sm:p-4 sm:pt-12">
                <div className="flex items-center justify-between gap-1.5 text-[11px] text-white sm:gap-2 sm:text-xs">
                  <span className="truncate font-semibold">@tshepiso_malema</span>
                  <span className="shrink-0 font-mono text-[10px] text-white/85 tabular-nums sm:text-[11px]">
                    680K
                  </span>
                </div>
              </div>
            </button>

            {/* Card 3: Bold Ember Creator Count Accent Card */}
            <div
              onClick={openCreatorDemo}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openCreatorDemo();
                }
              }}
              className="flex aspect-[3/4] cursor-pointer flex-col justify-between overflow-hidden rounded-2xl bg-[#EA580C] p-3 text-white transition-transform duration-200 hover:z-10 hover:scale-[1.02] sm:p-5 lg:-rotate-1 lg:-translate-y-1 lg:hover:rotate-0"
            >
              <div className="flex flex-col items-center pt-0.5 text-center sm:pt-1">
                <div className="flex -space-x-1.5 sm:-space-x-2">
                  <img
                    src={ASSETS.tshepiso}
                    alt="Tshepiso Malema"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="h-6 w-6 rounded-full border-2 border-[#EA580C] object-cover sm:h-8 sm:w-8"
                  />
                  <img
                    src={ASSETS.lesley}
                    alt="Lesley Zibu"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="h-6 w-6 rounded-full border-2 border-[#EA580C] object-cover sm:h-8 sm:w-8"
                  />
                  <img
                    src={ASSETS.naledi}
                    alt="Naledi Khumalo"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="h-6 w-6 rounded-full border-2 border-[#EA580C] object-cover sm:h-8 sm:w-8"
                  />
                </div>
                <p className="mt-1.5 text-[10px] font-medium text-white/90 sm:mt-2.5 sm:text-xs">
                  Verified SA creators
                </p>
                <div className="mt-1 font-display text-2xl font-extrabold tracking-tight tabular-nums sm:mt-1.5 sm:text-4xl lg:text-5xl">
                  12,400+
                </div>
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                {HERO_CREATOR_ROWS.map((row, idx) => (
                  <div
                    key={row.handle}
                    className={`${
                      idx === 2 ? 'hidden sm:flex' : 'flex'
                    } items-center justify-between gap-1.5 rounded-full bg-white px-2 py-1 text-[#0C0D10] sm:gap-2 sm:px-2.5 sm:py-1.5`}
                  >
                    <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
                      <img
                        src={row.avatar}
                        alt={row.handle}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        className="h-4 w-4 shrink-0 rounded-full object-cover sm:h-5 sm:w-5"
                      />
                      <span className="truncate text-[10px] font-semibold sm:text-[11px]">
                        {row.handle}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-[9px] font-semibold text-[#525866] tabular-nums sm:text-[10px]">
                      {row.reach}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Card 4: Morning Skincare GRWM */}
            <button
              type="button"
              onClick={() => setSelectedReel(HERO_REELS[2])}
              className="group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-2xl bg-[#F7F7F8] text-left transition-transform duration-200 hover:z-10 hover:scale-[1.02] lg:rotate-2 lg:translate-y-3 lg:hover:rotate-0 lg:hover:translate-y-0"
            >
              <img
                src={ASSETS.ugcGrwmSkincare}
                alt="Creator filming a natural-light morning skincare GRWM routine"
                referrerPolicy="no-referrer"
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-2.5 pt-8 sm:p-4 sm:pt-12">
                <div className="flex items-center justify-between gap-1.5 text-[11px] text-white sm:gap-2 sm:text-xs">
                  <span className="truncate font-semibold">@zinhle_skin</span>
                  <span className="shrink-0 font-mono text-[10px] text-white/85 tabular-nums sm:text-[11px]">
                    482K
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Partner Brands & Quantitative Proof Strip */}
      <section className="border-y border-neutral-200 bg-white py-6 sm:py-7">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-4 px-4 sm:gap-6 sm:px-6 lg:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 sm:gap-x-8 sm:gap-y-3">
            {PARTNER_BRANDS.map((brand) => (
              <span
                key={brand}
                className="font-display text-xs font-extrabold tracking-wider text-[#0C0D10]/75 sm:text-sm"
              >
                {brand}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-xs text-[#525866] sm:gap-4">
            <span>
              <strong className="font-mono font-semibold text-[#0C0D10] tabular-nums">R2.8M+</strong>{' '}
              settled in ZAR
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="font-mono font-semibold text-[#0C0D10] tabular-nums">94%</strong>{' '}
              campaign match rate
            </span>
          </div>
        </div>
      </section>

      {/* Stacked Swipeable Creator Illustration Deck */}
      <section id="showcase" className="overflow-x-clip bg-white py-14 sm:py-20 lg:py-28">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="mx-auto mb-8 max-w-2xl text-center sm:mb-14">
            <p className="text-xs font-semibold text-[#EA580C]">Creator Deck</p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#0C0D10] sm:text-4xl">
              Highlight your best everyday content.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#525866] sm:mt-3 sm:text-base">
              Swipe through a full creator shoot day, starting with a morning GRWM video on iPhone
              17 through to final edit and settlement.
            </p>
          </div>

          <SwipeableIllustrationStack
            cards={STACKED_ILLUSTRATIONS}
            onExploreMarketplace={() => onNavigate('marketplace')}
          />
        </div>
      </section>

      {/* Clean Alternating Product Showcases (Photo + Crisp UI Stages) */}
      <section className="border-t border-neutral-200 bg-[#F7F7F8] py-14 sm:py-20 lg:py-28">
        <div className="mx-auto max-w-[1200px] space-y-16 px-4 sm:space-y-24 sm:px-6">
          {/* Showcase 1: Pick Funded Briefs */}
          <div className="grid items-center gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-[#EA580C]">Campaign Marketplace</p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0C0D10] sm:text-3xl">
                Pick funded briefs, never chase rates in DMs.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#525866] sm:mt-4 sm:text-base">
                Every brand brief on Cre8ta publishes its ZAR budget, deliverables, and deadline
                upfront. Select the campaigns that fit your aesthetic and apply in seconds.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 sm:mt-6">
                <button
                  type="button"
                  onClick={() => onNavigate('marketplace')}
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 text-sm font-semibold text-[#0C0D10] transition-colors hover:text-[#EA580C]"
                >
                  Browse live briefs
                  <ArrowRight className="h-4 w-4" />
                </button>
                <span className="font-mono text-xs text-[#525866] tabular-nums">
                  Selected value: R{selectedBriefTotal.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-neutral-200 bg-gradient-to-br from-[#FFF4ED] via-white to-[#F7F7F8] p-4 sm:rounded-3xl sm:p-8 lg:p-10">
                <div className="space-y-2.5 sm:space-y-3">
                  {activeBriefs.map((brief) => {
                    const checked = selectedBriefIds.includes(brief.id);
                    return (
                      <button
                        key={brief.id}
                        type="button"
                        onClick={() => toggleBrief(brief.id)}
                        className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border bg-white p-3 text-left transition-colors duration-150 sm:gap-4 sm:rounded-2xl sm:p-3.5 ${
                          checked
                            ? 'border-[#0C0D10]'
                            : 'border-neutral-200 hover:border-neutral-300'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3 sm:gap-3.5">
                          <img
                            src={briefThumbnails[brief.id] ?? ASSETS.bathuCampaign}
                            alt={brief.brandName}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            decoding="async"
                            className="h-12 w-10 shrink-0 rounded-lg object-cover sm:h-14 sm:w-12 sm:rounded-xl"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#0C0D10]">
                              {brief.title}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-[#525866]">
                              {brief.brandName} · {brief.platform} ·{' '}
                              <span className="font-mono font-semibold text-[#0C0D10] tabular-nums">
                                R{brief.budget.toLocaleString()}
                              </span>
                            </p>
                          </div>
                        </div>

                        <span
                          aria-hidden="true"
                          className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                            checked
                              ? 'border-[#0C0D10] bg-[#0C0D10] text-white'
                              : 'border-neutral-300 bg-white text-transparent'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Showcase 2: Any Format + AI Studio */}
          <div className="grid items-center gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="order-2 lg:order-1 lg:col-span-7">
              <div className="rounded-2xl border border-neutral-200 bg-gradient-to-br from-[#F7F7F8] via-white to-[#FFF4ED] p-4 sm:rounded-3xl sm:p-8 lg:p-10">
                <div className="grid grid-cols-2 gap-3 sm:gap-5">
                  <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-neutral-200 bg-[#0C0D10] sm:rounded-2xl">
                    <img
                      src={ASSETS.ugcFashionMirror}
                      alt="TikTok creator lookbook frame"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent p-2.5 pt-8 text-white sm:p-4 sm:pt-12">
                      <p className="truncate text-[11px] font-semibold sm:text-xs">
                        TikTok · Vertical Reel
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[10px] text-white/85 tabular-nums sm:text-[11px]">
                        680K views · 8.3% ER
                      </p>
                    </div>
                  </div>

                  <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-neutral-200 bg-[#0C0D10] sm:translate-y-6 sm:rounded-2xl">
                    <img
                      src={ASSETS.ugcGrwmSkincare}
                      alt="Instagram GRWM creator frame"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent p-2.5 pt-8 text-white sm:p-4 sm:pt-12">
                      <p className="truncate text-[11px] font-semibold sm:text-xs">
                        Instagram · GRWM Reel
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[10px] text-white/85 tabular-nums sm:text-[11px]">
                        482K views · 7.8% ER
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="order-1 lg:order-2 lg:col-span-5">
              <p className="text-xs font-semibold text-[#EA580C]">AI Creator Studio</p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0C0D10] sm:text-3xl">
                The best creator content in any format.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#525866] sm:mt-4 sm:text-base">
                For TikTok, Instagram Reels, or YouTube Shorts, draft scroll-stopping opening hooks,
                tailored brand pitches, and clean captions in seconds.
              </p>

              <div className="mt-5 sm:mt-6">
                <div className="flex w-full rounded-lg border border-neutral-200 bg-white p-1 sm:inline-flex sm:w-auto">
                  {(Object.keys(FORMAT_CAPTIONS) as Array<keyof typeof FORMAT_CAPTIONS>).map(
                    (key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setCaptionMode(key)}
                        className={`flex-1 cursor-pointer whitespace-nowrap rounded-md px-2 py-1.5 text-center text-[11px] font-semibold transition-colors sm:flex-none sm:px-3 sm:text-xs ${
                          captionMode === key
                            ? 'bg-[#0C0D10] text-white'
                            : 'text-[#525866] hover:text-[#0C0D10]'
                        }`}
                      >
                        {FORMAT_CAPTIONS[key].label}
                      </button>
                    )
                  )}
                </div>
                <p className="mt-3 rounded-xl border border-neutral-200 bg-white p-3.5 text-xs leading-relaxed text-[#0C0D10] sm:p-4">
                  &ldquo;{FORMAT_CAPTIONS[captionMode].text}&rdquo;
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('ai-tools')}
                className="mt-5 inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 text-sm font-semibold text-[#0C0D10] transition-colors hover:text-[#EA580C]"
              >
                Open AI Studio
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Showcase 3: Transparent ZAR Payouts & City Reach */}
          <div className="grid items-center gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-[#EA580C]">Verified Performance &amp; ZAR EFT</p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0C0D10] sm:text-3xl">
                Clear approval and direct South African payouts.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#525866] sm:mt-4 sm:text-base">
                Track real audience engagement across Johannesburg, Cape Town, Pretoria, and
                Durban. Once a brand approves your deliverables, withdraw directly in ZAR with zero
                FX conversion fees.
              </p>
              <button
                type="button"
                onClick={openCreatorDemo}
                className="mt-5 inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 text-sm font-semibold text-[#0C0D10] transition-colors hover:text-[#EA580C] sm:mt-6"
              >
                Explore Creator Workspace
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-neutral-200 bg-gradient-to-br from-[#FFF4ED] via-white to-[#F7F7F8] p-4 sm:rounded-3xl sm:p-8 lg:p-10">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-neutral-200 bg-[#0C0D10] sm:aspect-[4/5]">
                    <img
                      src={ASSETS.ugcMorningCoffee}
                      alt="Morning cold brew lifestyle campaign asset"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-x-3 bottom-3 rounded-xl bg-white/95 p-3 backdrop-blur-xs sm:p-3.5">
                      <p className="text-[11px] font-medium text-[#525866]">Escrow Released</p>
                      <div className="mt-0.5 flex items-baseline justify-between">
                        <span className="font-mono text-base font-bold text-[#0C0D10] tabular-nums sm:text-lg">
                          R18,500
                        </span>
                        <span className="font-mono text-xs font-semibold text-[#EA580C] tabular-nums">
                          Paid · EFT
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5">
                    <div>
                      <p className="text-xs font-medium text-[#525866]">Audience by City</p>
                      <p className="mt-1 font-mono text-2xl font-bold text-[#0C0D10] tabular-nums">
                        1.42M
                      </p>
                      <p className="text-xs text-[#525866]">Verified monthly reach</p>
                    </div>

                    <div className="mt-5 space-y-3 sm:mt-6">
                      {[
                        { city: 'Johannesburg', pct: 43 },
                        { city: 'Cape Town', pct: 28 },
                        { city: 'Pretoria', pct: 13 },
                        { city: 'Durban', pct: 11 },
                      ].map((row) => (
                        <div key={row.city}>
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-[#0C0D10]">{row.city}</span>
                            <span className="font-mono text-[#525866] tabular-nums">{row.pct}%</span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-neutral-100">
                            <div
                              className="h-full rounded-full bg-[#EA580C]"
                              style={{ width: `${row.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-5 border-t border-neutral-200 pt-3.5 text-xs text-[#525866]">
                      FX conversion fee:{' '}
                      <span className="font-mono font-semibold text-[#0C0D10] tabular-nums">R0</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Creator & Brand Proof */}
      <section id="stories" className="bg-white py-14 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#EA580C]">Creator Stories</p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0C0D10] sm:text-4xl">
              Trusted by South African creators and consumer brands.
            </h2>
          </div>

          <div className="mt-8 grid gap-4 sm:mt-12 sm:gap-6 md:grid-cols-3">
            {LANDING_TESTIMONIALS.map((item) => (
              <article
                key={item.handle}
                className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-5 sm:p-7"
              >
                <div>
                  <div className="flex items-center gap-3.5">
                    <Avatar name={item.name} src={item.image} size="lg" />
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-base font-bold text-[#0C0D10]">
                        {item.name}
                      </h3>
                      <p className="truncate text-xs text-[#525866]">{item.role}</p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#0C0D10] sm:mt-5">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>

                <div className="mt-5 flex items-baseline justify-between border-t border-neutral-200 pt-4 sm:mt-6">
                  <span className="text-xs text-[#525866]">{item.metricLabel}</span>
                  <span className="font-mono text-lg font-semibold text-[#EA580C] tabular-nums">
                    {item.metric}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Final Conversion Band */}
      <section className="border-t border-neutral-200 bg-[#F7F7F8] py-14 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#0C0D10] p-6 text-white sm:gap-8 sm:rounded-3xl sm:p-12 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <p className="text-xs font-semibold text-[#EA580C]">Get Started</p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
                Ready to turn your everyday content into paid campaigns?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-neutral-300 sm:text-base">
                Join 12,400+ South African creators and 820+ brands collaborating with clear briefs
                and instant ZAR settlements.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
              <button
                type="button"
                onClick={() => onNavigate('register')}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-full bg-[#EA580C] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#C2410C] sm:w-auto"
              >
                Create Free Account
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={openCreatorDemo}
                className="inline-flex w-full cursor-pointer items-center justify-center whitespace-nowrap shrink-0 rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:border-white sm:w-auto"
              >
                Try Live Demo
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-neutral-200 bg-white py-10 sm:py-12">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="grid gap-8 sm:grid-cols-2 sm:gap-10 lg:grid-cols-4">
            <div>
              <div className="font-display text-2xl font-extrabold tracking-tight text-[#0C0D10]">
                Cre<span className="text-[#EA580C]">8</span>ta<span className="text-[#EA580C]">.</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#525866]">
                The creator collaboration platform built for South Africa's next generation of
                creators and consumer brands.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#0C0D10]">Platform</h3>
              <ul className="mt-3 space-y-2.5 text-sm text-[#525866]">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('marketplace')}
                    className="cursor-pointer transition-colors hover:text-[#0C0D10]"
                  >
                    Campaign Marketplace
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('ai-tools')}
                    className="cursor-pointer transition-colors hover:text-[#0C0D10]"
                  >
                    AI Creator Studio
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={openCreatorDemo}
                    className="cursor-pointer transition-colors hover:text-[#0C0D10]"
                  >
                    Creator Workspace
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={openBrandDemo}
                    className="cursor-pointer transition-colors hover:text-[#0C0D10]"
                  >
                    Brand Workspace
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#0C0D10]">Account</h3>
              <ul className="mt-3 space-y-2.5 text-sm text-[#525866]">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('login')}
                    className="cursor-pointer transition-colors hover:text-[#0C0D10]"
                  >
                    Sign In
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('register')}
                    className="cursor-pointer transition-colors hover:text-[#0C0D10]"
                  >
                    Join as Creator
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('register')}
                    className="cursor-pointer transition-colors hover:text-[#0C0D10]"
                  >
                    Hire Creators
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#0C0D10]">Region</h3>
              <p className="mt-3 text-sm text-[#525866]">Johannesburg · Cape Town · Durban</p>
              <p className="mt-2 text-sm text-[#525866]">Payouts settled in ZAR (R)</p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-6 text-xs text-[#525866] sm:mt-10 sm:gap-4">
            <span>© 2026 Cre8ta. Built in South Africa.</span>
            <span>Creator &amp; Brand Collaboration Platform</span>
          </div>
        </div>
      </footer>

      {/* Reel Lightbox Modal */}
      {selectedReel && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Creator showcase by ${selectedReel.creatorName}`}
          onClick={() => setSelectedReel(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white sm:grid sm:grid-cols-12 sm:overflow-hidden sm:rounded-3xl"
          >
            <div className="relative h-60 w-full bg-[#0C0D10] sm:col-span-6 sm:h-auto sm:min-h-[360px]">
              <img
                src={selectedReel.image}
                alt={selectedReel.alt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-col justify-between p-5 sm:col-span-6 sm:p-6">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#EA580C]">
                      {selectedReel.category} · {selectedReel.platform}
                    </p>
                    <h3 className="mt-1 font-display text-xl font-bold text-[#0C0D10]">
                      {selectedReel.creatorName}
                    </h3>
                    <p className="text-xs text-[#525866]">
                      {selectedReel.handle} · {selectedReel.city}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedReel(null)}
                    aria-label="Close preview"
                    className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-neutral-200 text-[#525866] hover:text-[#0C0D10]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#0C0D10]">
                  &ldquo;{selectedReel.caption}&rdquo;
                </p>

                <div className="mt-5 grid grid-cols-3 gap-2 border-y border-neutral-200 py-3.5">
                  <div>
                    <div className="font-mono text-sm font-bold text-[#0C0D10] tabular-nums">
                      {selectedReel.views}
                    </div>
                    <div className="text-[11px] text-[#525866]">Views</div>
                  </div>
                  <div>
                    <div className="font-mono text-sm font-bold text-[#0C0D10] tabular-nums">
                      {selectedReel.engagement}
                    </div>
                    <div className="text-[11px] text-[#525866]">Engagement</div>
                  </div>
                  <div>
                    <div className="font-mono text-sm font-bold text-[#EA580C] tabular-nums">
                      {selectedReel.payout}
                    </div>
                    <div className="text-[11px] text-[#525866]">Campaign fee</div>
                  </div>
                </div>

                <p className="mt-3 text-xs text-[#525866]">
                  Campaign partner:{' '}
                  <span className="font-semibold text-[#0C0D10]">{selectedReel.brandName}</span>
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedReel(null);
                    onNavigate('marketplace');
                  }}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0C0D10] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#EA580C]"
                >
                  Browse similar briefs
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
