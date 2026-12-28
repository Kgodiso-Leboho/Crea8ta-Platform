import type {
  ActivityItem,
  AnalyticsPeriod,
  AnalyticsSnapshot,
  Application,
  Campaign,
  Transaction,
  User,
} from '../types/cre8ta';

import heroStudioImg from '../assets/images/cre8ta_hero_studio_1798450971688.jpg';
import tshepisoImg from '../assets/images/creator_tshepiso_1798450973609.jpg';
import lesleyImg from '../assets/images/creator_lesley_1798450972519.jpg';
import nalediImg from '../assets/images/creator_naledi_1798450974155.jpg';
import bathuCampaignImg from '../assets/images/brand_bathu_campaign_1798450973442.jpg';
import illusCreatorMatchingImg from '../assets/images/illus_creator_matching_1798451562729.jpg';
import illusAiStudioImg from '../assets/images/illus_ai_studio_1798451564035.jpg';
import illusZarPayoutsImg from '../assets/images/illus_zar_payouts_1798451564162.jpg';
import illusWorkflowCollabImg from '../assets/images/illus_workflow_collab_1798451565908.jpg';
import illusCreatorOverviewImg from '../assets/images/illus_creator_overview_1798452128554.jpg';
import ugcGrwmSkincareImg from '../assets/images/ugc_grwm_skincare_1798452899938.jpg';
import ugcMorningCoffeeImg from '../assets/images/ugc_morning_coffee_1798452899665.jpg';
import ugcFashionMirrorImg from '../assets/images/ugc_fashion_mirror_1798452900977.jpg';
import ugcRooftopFriendsImg from '../assets/images/ugc_rooftop_friends_1798452902009.jpg';
import stackIphone17GrwmImg from '../assets/images/stack_iphone17_grwm_1798453417182.jpg';
import stackCoffeeTripodImg from '../assets/images/stack_coffee_tripod_1798453419926.jpg';
import stackLookbookStudioImg from '../assets/images/stack_lookbook_studio_1798453419065.jpg';
import stackRooftopGimbalImg from '../assets/images/stack_rooftop_gimbal_1798453420311.jpg';
import stackEditPayoutImg from '../assets/images/stack_edit_payout_1798453420758.jpg';

export const ASSETS = {
  heroStudio: heroStudioImg,
  tshepiso: tshepisoImg,
  lesley: lesleyImg,
  naledi: nalediImg,
  bathuCampaign: bathuCampaignImg,
  illusCreatorMatching: illusCreatorMatchingImg,
  illusAiStudio: illusAiStudioImg,
  illusZarPayouts: illusZarPayoutsImg,
  illusWorkflowCollab: illusWorkflowCollabImg,
  illusCreatorOverview: illusCreatorOverviewImg,
  ugcGrwmSkincare: ugcGrwmSkincareImg,
  ugcMorningCoffee: ugcMorningCoffeeImg,
  ugcFashionMirror: ugcFashionMirrorImg,
  ugcRooftopFriends: ugcRooftopFriendsImg,
  stackIphone17Grwm: stackIphone17GrwmImg,
  stackCoffeeTripod: stackCoffeeTripodImg,
  stackLookbookStudio: stackLookbookStudioImg,
  stackRooftopGimbal: stackRooftopGimbalImg,
  stackEditPayout: stackEditPayoutImg,
} as const;

export const SEED_CREATORS: User[] = [
  {
    id: 'creator-tshepiso',
    name: 'Tshepiso Malema',
    email: 'tshepiso@cre8ta.co.za',
    role: 'creator',
    location: 'Johannesburg, Gauteng',
    bio: 'Editorial streetwear and contemporary South African fashion creator documenting daily lookbooks, local designers, and studio styling from Braamfontein to Sandton.',
    avatar: ASSETS.tshepiso,
    emailVerified: true,
    creatorProfile: {
      handle: '@tshepiso_malema',
      niches: ['Fashion', 'Lifestyle'],
      followers: 185400,
      engagement: 6.4,
      avgRate: 14500,
      monthlyViews: 1420000,
      completedCampaigns: 19,
      matchScore: 96,
      socialLinks: {
        instagram: '@tshepiso_malema',
        tiktok: '@tshepiso.styles',
        youtube: '@TshepisoMalema',
      },
      portfolio: [
        {
          id: 'p1',
          title: 'Autumn Mesh Runner Lookbook',
          brand: 'Bathu Footwear',
          platform: 'Instagram',
          views: '412K',
          engagement: '7.1%',
          coverImage: ASSETS.bathuCampaign,
        },
        {
          id: 'p2',
          title: '72 Hours Styling Local Denim',
          brand: 'Solo Collective',
          platform: 'TikTok',
          views: '680K',
          engagement: '8.3%',
          coverImage: ASSETS.heroStudio,
        },
        {
          id: 'p3',
          title: 'Johannesburg Capsule Wardrobe Guide',
          brand: 'Aura Essentials',
          platform: 'YouTube',
          views: '124K',
          engagement: '5.9%',
        },
      ],
      reviews: [
        {
          id: 'r1',
          brandName: 'Bathu Footwear',
          campaignTitle: 'Walk Your Journey: Spring Drop',
          quote:
            'Delivered all 4 Reels ahead of schedule with 2.4x our benchmark click-through rate on the SA store.',
          rating: 5,
          date: '2026-10-14',
        },
        {
          id: 'r2',
          brandName: 'Solo Collective',
          campaignTitle: 'Cape Town Minimalist Capsule',
          quote:
            'Art direction felt like a studio agency shoot. Clean communication and zero revisions required.',
          rating: 5,
          date: '2026-09-02',
        },
      ],
    },
  },
  {
    id: 'creator-lesley',
    name: 'Lesley Zibu',
    email: 'lesley@cre8ta.co.za',
    role: 'creator',
    location: 'Cape Town, Western Cape',
    bio: 'Tech reviewer, desk setup builder, and creator gear specialist breaking down mobile cameras, audio rigs, and productivity workflows for African creators.',
    avatar: ASSETS.lesley,
    emailVerified: true,
    creatorProfile: {
      handle: '@lesley_zibu',
      niches: ['Tech', 'Lifestyle'],
      followers: 128900,
      engagement: 5.8,
      avgRate: 16000,
      monthlyViews: 960000,
      completedCampaigns: 14,
      matchScore: 93,
      socialLinks: {
        youtube: '@LesleyZibuTech',
        instagram: '@lesley_zibu',
        twitter: '@lesleyzibu',
      },
      portfolio: [
        {
          id: 'p4',
          title: 'Budget Audio Setup Under R4,500',
          brand: 'Kasi Tech Studio',
          platform: 'YouTube',
          views: '295K',
          engagement: '6.8%',
        },
        {
          id: 'p5',
          title: 'One-Bag Creator Kit for Cape Town Shoots',
          brand: 'Nomad Gear ZA',
          platform: 'Instagram',
          views: '188K',
          engagement: '5.4%',
        },
      ],
      reviews: [
        {
          id: 'r3',
          brandName: 'Kasi Tech Studio',
          campaignTitle: 'Creator Mic Launch',
          quote:
            'Technical depth combined with clear storytelling drove 340+ tracked promo code redemptions in week one.',
          rating: 5,
          date: '2026-11-08',
        },
      ],
    },
  },
  {
    id: 'creator-naledi',
    name: 'Naledi Khumalo',
    email: 'naledi@cre8ta.co.za',
    role: 'creator',
    location: 'Umhlanga, KwaZulu-Natal',
    bio: 'Boutique travel, slow coastal living, and modern South African food storytelling. Partnering with hospitality, coffee roasters, and wellness brands.',
    avatar: ASSETS.naledi,
    emailVerified: true,
    creatorProfile: {
      handle: '@naledi_khumalo',
      niches: ['Travel', 'Food', 'Lifestyle'],
      followers: 94200,
      engagement: 7.2,
      avgRate: 11500,
      monthlyViews: 780000,
      completedCampaigns: 11,
      matchScore: 91,
      socialLinks: {
        instagram: '@naledi_khumalo',
        tiktok: '@naleditravels',
      },
      portfolio: [
        {
          id: 'p6',
          title: 'Winelands Harvest Weekend Diary',
          brand: 'Veld & Vine Roasters',
          platform: 'Instagram',
          views: '245K',
          engagement: '7.9%',
        },
      ],
      reviews: [
        {
          id: 'r4',
          brandName: 'Veld & Vine Roasters',
          campaignTitle: 'Single-Origin Cold Brew Launch',
          quote:
            'Warm, grounded visuals that elevated our retail rollout across Johannesburg and Durban.',
          rating: 5,
          date: '2026-10-28',
        },
      ],
    },
  },
  {
    id: 'creator-kagiso',
    name: 'Kagiso Mokoena',
    email: 'kagiso@cre8ta.co.za',
    role: 'creator',
    location: 'Pretoria, Gauteng',
    bio: 'Hybrid endurance athlete and running club founder filming sunrise training blocks, marathon prep, and performance apparel wear-tests.',
    emailVerified: true,
    creatorProfile: {
      handle: '@kagiso_runs',
      niches: ['Fitness', 'Lifestyle'],
      followers: 76500,
      engagement: 6.9,
      avgRate: 9500,
      monthlyViews: 615000,
      completedCampaigns: 9,
      matchScore: 88,
      socialLinks: {
        tiktok: '@kagiso_runs',
        instagram: '@kagiso_runs',
        youtube: '@KagisoRunsZA',
      },
      portfolio: [
        {
          id: 'p7',
          title: 'Sub-3 Hour Two Oceans Prep Series',
          brand: 'Mzansi Run Club',
          platform: 'TikTok',
          views: '510K',
          engagement: '8.1%',
        },
      ],
      reviews: [],
    },
  },
  {
    id: 'creator-zinhle',
    name: 'Zinhle Dlamini',
    email: 'zinhle@cre8ta.co.za',
    role: 'creator',
    location: 'Rosebank, Johannesburg',
    bio: 'Clean skincare routines, ingredient breakdowns, and honest local beauty reviews trusted by South African Gen Z and millennial buyers.',
    emailVerified: true,
    creatorProfile: {
      handle: '@zinhle_skin',
      niches: ['Fashion', 'Lifestyle'],
      followers: 142000,
      engagement: 5.5,
      avgRate: 13000,
      monthlyViews: 1050000,
      completedCampaigns: 16,
      matchScore: 90,
      socialLinks: {
        instagram: '@zinhle_skin',
        tiktok: '@zinhle_skin',
      },
      portfolio: [],
      reviews: [],
    },
  },
];

export const SEED_BRAND_USER: User = {
  id: 'brand-solo',
  name: 'Theo Baloyi',
  email: 'partnerships@solocollective.co.za',
  role: 'brand',
  location: 'Cape Town, Western Cape',
  bio: 'Direct-to-consumer South African footwear and minimalist carry label partnering with documentary-style local creators.',
  emailVerified: true,
  brandProfile: {
    companyName: 'Solo Collective SA',
    industry: 'Fashion & Footwear',
    website: 'https://solocollective.co.za',
    totalSpend: 452000,
    avgEngagement: 6.7,
  },
};

export const SEED_CAMPAIGNS: Campaign[] = [
  {
    id: 'camp-1',
    brandId: 'brand-solo',
    brandName: 'Solo Collective SA',
    title: 'Summer Drop 2027: Minimalist Runner Lookbook',
    description:
      'Seeking Johannesburg and Cape Town fashion creators to style our new gum-sole canvas runner and olive weekender tote in natural architectural settings.',
    budget: 18500,
    category: 'Fashion',
    platform: 'Instagram',
    deliverables: 3,
    deadline: '2027-02-14',
    status: 'active',
    requirements: [
      '40K+ engaged South African followers',
      '1 vertical Reel (30-45s) + 2 carousel frames in natural daylight',
      '30-day organic usage rights included',
      'Submit rough cut 48 hours prior to posting',
    ],
    coverImage: ASSETS.bathuCampaign,
    createdAt: '2026-12-18',
  },
  {
    id: 'camp-2',
    brandId: 'brand-kasi',
    brandName: 'Kasi Tech Studio',
    title: 'Creator Desk Upgrade: Wireless Mic Series',
    description:
      'Hands-on real-world audio test comparing outdoor street interviews and indoor studio recordings using our compact USB-C wireless lavalier kit.',
    budget: 24000,
    category: 'Tech',
    platform: 'YouTube',
    deliverables: 2,
    deadline: '2027-02-28',
    status: 'active',
    requirements: [
      'Dedicated 6-minute YouTube review or integrated segment',
      '1 YouTube Short highlighting outdoor noise reduction test',
      'Trackable affiliate link in description',
    ],
    createdAt: '2026-12-20',
  },
  {
    id: 'camp-3',
    brandId: 'brand-veld',
    brandName: 'Veld & Vine Roasters',
    title: 'Morning Rituals: Single-Origin Cold Brew',
    description:
      'Authentic morning routine integrations featuring our Cape Winelands cold brew concentrate across coastal and city apartments.',
    budget: 9500,
    category: 'Food',
    platform: 'TikTok',
    deliverables: 2,
    deadline: '2027-01-30',
    status: 'active',
    requirements: [
      '20K+ TikTok audience with 4%+ average engagement',
      '2 natural GRWM or morning routine TikToks',
      'Must be based in Cape Town, Johannesburg, or Durban for courier delivery',
    ],
    createdAt: '2026-12-21',
  },
  {
    id: 'camp-4',
    brandId: 'brand-mzansi',
    brandName: 'Mzansi Run Club',
    title: '5AM City Stride: Winter Training Capsule',
    description:
      'Document a 10K community morning run testing our breathable merino-blend training tee and reflective windbreaker.',
    budget: 14000,
    category: 'Fitness',
    platform: 'TikTok',
    deliverables: 3,
    deadline: '2027-03-10',
    status: 'active',
    requirements: [
      'Active fitness, running, or outdoor wellness creator',
      '3 short-form clips covering unboxing, 5AM run test, and post-run review',
      'Tag @mzansirunclub in caption and location',
    ],
    createdAt: '2026-12-22',
  },
  {
    id: 'camp-5',
    brandId: 'brand-solo',
    brandName: 'Solo Collective SA',
    title: 'Heritage Canvas Tote: Campus Edition',
    description:
      'Back-to-campus styling diary showing everyday laptop, camera, and studio essentials packed inside the Heritage Tote.',
    budget: 11000,
    category: 'Lifestyle',
    platform: 'Instagram',
    deliverables: 2,
    deadline: '2027-03-01',
    status: 'draft',
    requirements: [
      'University or young professional lifestyle audience',
      '1 Reel + 3 Story frames with swipe link',
    ],
    createdAt: '2026-12-24',
  },
  {
    id: 'camp-6',
    brandId: 'brand-aura',
    brandName: 'Cape Coastal Retreats',
    title: '48 Hours on the Garden Route',
    description:
      'Editorial travel mini-documentary capturing architecture, local dining, and coastal hikes at our boutique Wilderness eco-cabins.',
    budget: 32000,
    category: 'Travel',
    platform: 'YouTube',
    deliverables: 4,
    deadline: '2027-03-22',
    status: 'active',
    requirements: [
      '2-night hosted stay + travel stipend included on top of fee',
      '1 cinematic vlog (8-12 min) + 3 vertical highlight reels',
      'High-resolution stills package (10 edited photos)',
    ],
    createdAt: '2026-12-25',
  },
];

export const SEED_APPLICATIONS: Application[] = [
  {
    id: 'app-1',
    campaignId: 'camp-1',
    creatorId: 'creator-tshepiso',
    creatorName: 'Tshepiso Malema',
    creatorHandle: '@tshepiso_malema',
    creatorAvatar: ASSETS.tshepiso,
    creatorFollowers: 185400,
    creatorEngagement: 6.4,
    pitch:
      'Love the travertine and olive canvas direction. I can shoot this in natural afternoon light at our Maboneng loft studio and deliver all 3 assets within 5 days of parcel arrival.',
    status: 'accepted',
    createdAt: '2026-12-22',
  },
  {
    id: 'app-2',
    campaignId: 'camp-1',
    creatorId: 'creator-naledi',
    creatorName: 'Naledi Khumalo',
    creatorHandle: '@naledi_khumalo',
    creatorAvatar: ASSETS.naledi,
    creatorFollowers: 94200,
    creatorEngagement: 7.2,
    pitch:
      'I can pair the runner and weekender tote with a coastal weekend packing narrative along Umhlanga promenade.',
    status: 'pending',
    createdAt: '2026-12-24',
  },
  {
    id: 'app-3',
    campaignId: 'camp-3',
    creatorId: 'creator-tshepiso',
    creatorName: 'Tshepiso Malema',
    creatorHandle: '@tshepiso_malema',
    creatorAvatar: ASSETS.tshepiso,
    creatorFollowers: 185400,
    creatorEngagement: 6.4,
    pitch:
      'Morning studio prep before lookbook shoots is my highest-saving format on TikTok. Happy to weave Veld & Vine into two sequential GRWM edits.',
    status: 'pending',
    createdAt: '2026-12-26',
  },
];

export const SEED_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-101',
    brandName: 'Solo Collective SA',
    campaignTitle: 'Summer Drop 2027: Minimalist Runner Lookbook',
    amount: 18500,
    status: 'pending',
    date: '2026-12-26',
    reference: 'CR8-2026-8841',
  },
  {
    id: 'tx-102',
    brandName: 'Bathu Footwear',
    campaignTitle: 'Walk Your Journey: Spring Drop',
    amount: 22000,
    status: 'paid',
    date: '2026-11-29',
    reference: 'CR8-2026-8519',
  },
  {
    id: 'tx-103',
    brandName: 'Kasi Tech Studio',
    campaignTitle: 'Mobile Lighting Kit Reel',
    amount: 14500,
    status: 'paid',
    date: '2026-11-11',
    reference: 'CR8-2026-8304',
  },
  {
    id: 'tx-104',
    brandName: 'Aura Essentials',
    campaignTitle: 'Johannesburg Capsule Wardrobe Guide',
    amount: 16000,
    status: 'paid',
    date: '2026-10-19',
    reference: 'CR8-2026-7982',
  },
];

export const SEED_ACTIVITY: ActivityItem[] = [
  {
    id: 'act-1',
    title: 'Application accepted by Solo Collective SA',
    detail: 'Summer Drop 2027: Minimalist Runner Lookbook (R18,500)',
    timestamp: '2 hours ago',
    type: 'application',
  },
  {
    id: 'act-2',
    title: 'Escrow funded for deliverables',
    detail: 'R18,500 held and scheduled for release upon final link approval',
    timestamp: 'Yesterday',
    type: 'payout',
  },
  {
    id: 'act-3',
    title: 'Applied to Veld & Vine Roasters',
    detail: 'Morning Rituals: Single-Origin Cold Brew (TikTok)',
    timestamp: '2 days ago',
    type: 'application',
  },
  {
    id: 'act-4',
    title: 'Payout settled via EFT',
    detail: 'R22,000 from Bathu Footwear cleared to FNB account',
    timestamp: 'Nov 29',
    type: 'payout',
  },
];

export const ANALYTICS_BY_PERIOD: Record<AnalyticsPeriod, AnalyticsSnapshot> = {
  weekly: {
    summary: {
      reach: '348.2K',
      reachDelta: '+18.4%',
      engagement: '6.4%',
      engagementDelta: '+0.9%',
      submissions: '14',
      submissionsDelta: '+4',
      collabs: '5',
      collabsDelta: '+2',
    },
    trend: [
      { label: 'Mon', value: 38 },
      { label: 'Tue', value: 52 },
      { label: 'Wed', value: 47 },
      { label: 'Thu', value: 69 },
      { label: 'Fri', value: 84 },
      { label: 'Sat', value: 78 },
      { label: 'Sun', value: 96 },
    ],
    demographics: {
      age: { '18–24': 38, '25–34': 44, '35–44': 13, '45+': 5 },
      location: {
        Johannesburg: 41,
        'Cape Town': 29,
        Pretoria: 14,
        Durban: 11,
        Other: 5,
      },
    },
  },
  monthly: {
    summary: {
      reach: '1.42M',
      reachDelta: '+24.1%',
      engagement: '6.2%',
      engagementDelta: '+1.2%',
      submissions: '48',
      submissionsDelta: '+11',
      collabs: '19',
      collabsDelta: '+6',
    },
    trend: [
      { label: 'W1', value: 260 },
      { label: 'W2', value: 310 },
      { label: 'W3', value: 395 },
      { label: 'W4', value: 455 },
    ],
    demographics: {
      age: { '18–24': 36, '25–34': 46, '35–44': 14, '45+': 4 },
      location: {
        Johannesburg: 43,
        'Cape Town': 28,
        Pretoria: 13,
        Durban: 11,
        Other: 5,
      },
    },
  },
  yearly: {
    summary: {
      reach: '14.8M',
      reachDelta: '+142%',
      engagement: '6.1%',
      engagementDelta: '+1.8%',
      submissions: '186',
      submissionsDelta: '+64',
      collabs: '62',
      collabsDelta: '+28',
    },
    trend: [
      { label: 'Q1', value: 2100 },
      { label: 'Q2', value: 3250 },
      { label: 'Q3', value: 4300 },
      { label: 'Q4', value: 5150 },
    ],
    demographics: {
      age: { '18–24': 35, '25–34': 47, '35–44': 14, '45+': 4 },
      location: {
        Johannesburg: 42,
        'Cape Town': 30,
        Pretoria: 12,
        Durban: 11,
        Other: 5,
      },
    },
  },
};

export const LANDING_METRICS = [
  { value: '12,400+', label: 'Verified SA creators' },
  { value: '820+', label: 'Active partner brands' },
  { value: 'R2.8M+', label: 'Settled in ZAR payouts' },
  { value: '94%', label: 'Campaign match rate' },
] as const;

export const LANDING_TESTIMONIALS = [
  {
    name: 'Tshepiso Malema',
    role: 'Fashion & Lifestyle Creator · Johannesburg',
    handle: '@tshepiso_malema',
    quote:
      'Before Cre8ta, pitching brands took half my week and invoices dragged past 60 days. Now I manage briefs, deliverables, and EFT payouts in one workspace, growing from 12K to 185K followers alongside 19 paid brand deals.',
    image: ASSETS.tshepiso,
    metric: '+1,400%',
    metricLabel: '90-day audience growth',
  },
  {
    name: 'Lesley Zibu',
    role: 'Tech & Gear Creator · Cape Town',
    handle: '@lesley_zibu',
    quote:
      'I landed five paid tech campaigns in my first 30 days. The AI Studio saves hours on hook iteration and pitch drafts so I spend more time filming.',
    image: ASSETS.lesley,
    metric: '5 Deals',
    metricLabel: 'Signed in first 30 days',
  },
  {
    name: 'Theo Baloyi',
    role: 'Brand Partnerships Lead · Solo Collective SA',
    handle: '@solocollective_za',
    quote:
      'Filtering verified South African creators by real city reach and engagement cut our campaign sourcing time from three weeks to an afternoon.',
    image: ASSETS.naledi,
    metric: 'R452K',
    metricLabel: 'Tracked campaign spend',
  },
] as const;
