// Shared Manasu platform data & initial rates per Developer Brief

export const INITIAL_RATES = {
  videoRatePerMin: 11, // ₹11 per eligible minute
  audioRatePerMin: 5,  // ₹5 per eligible minute
  agencyCommissionPct: 15, // 15% of eligible gross host call earnings (pending CEO confirmation)
  bdCommissionEnabled: false, // Disabled/unset until CEO defines rate and base
  bdCommissionPct: null,
  minWithdrawalInr: 500,
  maxWithdrawalInr: 25000
};

export const SUPPORTED_LANGUAGES = [
  'Telugu',
  'Hindi',
  'English',
  'Tamil',
  'Kannada',
  'Malayalam',
  'Marathi',
  'Bengali'
];

export const HOSTS_DATA = [
  {
    id: 'host-1',
    name: 'Sravani',
    languages: ['Telugu', 'English', 'Hindi'],
    distance: '2 km away',
    onlineStatus: 'online',
    verified: true,
    agencyId: 'ag-1',
    agencyName: 'Starlight Talent Agency',
    bio: 'Friendly listener & music lover. Always happy to talk about movies, travel, and life.',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=480&q=80',
    videoMinToday: 112,
    audioMinToday: 64,
    giftsTodayInr: 240
  },
  {
    id: 'host-2',
    name: 'Jenifer',
    languages: ['English', 'Tamil', 'Malayalam'],
    distance: '2 km away',
    onlineStatus: 'online',
    verified: true,
    agencyId: 'ag-1',
    agencyName: 'Starlight Talent Agency',
    bio: 'Warm conversations, positive vibes, and career chats.',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=480&q=80',
    videoMinToday: 85,
    audioMinToday: 120,
    giftsTodayInr: 180
  },
  {
    id: 'host-3',
    name: 'Riyan',
    languages: ['Hindi', 'English', 'Kannada'],
    distance: '3 km away',
    onlineStatus: 'online',
    verified: true,
    agencyId: 'ag-1',
    agencyName: 'Starlight Talent Agency',
    bio: 'Tech enthusiast, fitness buff, and late-night conversation host.',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=480&q=80',
    videoMinToday: 60,
    audioMinToday: 90,
    giftsTodayInr: 120
  },
  {
    id: 'host-4',
    name: 'Maya',
    languages: ['Hindi', 'Marathi', 'Bengali', 'English'],
    distance: '5 km away',
    onlineStatus: 'busy',
    verified: true,
    agencyId: 'ag-2',
    agencyName: 'Aura Creators Hub',
    bio: 'Storyteller & foodie. Let us make friends and share laughs!',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=480&q=80',
    videoMinToday: 140,
    audioMinToday: 45,
    giftsTodayInr: 350
  },
  {
    id: 'host-5',
    name: 'Ananya',
    languages: ['Kannada', 'Telugu', 'Tamil'],
    distance: '4 km away',
    onlineStatus: 'online',
    verified: true,
    agencyId: 'ag-2',
    agencyName: 'Aura Creators Hub',
    bio: 'Music, travel stories, and chill evening conversations.',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=480&q=80',
    videoMinToday: 72,
    audioMinToday: 55,
    giftsTodayInr: 150
  }
];

export const POPULAR_ROOMS = [
  {
    id: 'room-1',
    title: 'Vibing Together',
    onlineCount: '12.5K Online',
    category: 'Trending',
    image: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'room-2',
    title: 'Friends Forever',
    onlineCount: '8.7K Online',
    category: 'Popular',
    image: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=500&q=80'
  }
];

export const VIDEO_RANKS_DATA = [
  {
    rank: 1,
    name: 'Riya.Official Queen',
    views: '2.8M Views',
    viewsNum: 2800000,
    calls: '1,420 Calls',
    callsNum: 1420,
    followers: '842K Followers',
    category: 'Popular',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
  },
  {
    rank: 2,
    name: 'Neha Tiwari',
    views: '2.1M Views',
    viewsNum: 2100000,
    calls: '1,180 Calls',
    callsNum: 1180,
    followers: '620K Followers',
    category: 'Most Views',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=300&q=80'
  },
  {
    rank: 3,
    name: 'Calli Rehan',
    views: '1.9M Views',
    viewsNum: 1900000,
    calls: '1,590 Calls',
    callsNum: 1590,
    followers: '508K Followers',
    category: 'Most Calls',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80'
  },
  {
    rank: 4,
    name: 'Love & Life',
    views: '1.7M Views',
    viewsNum: 1700000,
    calls: '840 Calls',
    callsNum: 840,
    followers: '475K Followers',
    category: 'Popular',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80'
  }
];

export const INITIAL_CALLS = [
  {
    id: 'CALL-9041',
    caller: 'Shaik Muzammil',
    host: 'Sravani',
    callType: 'video',
    startTime: '07:10 AM',
    endTime: '07:18 AM',
    billableMinutes: 8,
    status: 'completed',
    chargeInr: 88,
    agencyCommissionInr: 13.2,
    hostEarningInr: 74.8
  },
  {
    id: 'CALL-9042',
    caller: 'Shaik Muzammil',
    host: 'Jenifer',
    callType: 'audio',
    startTime: '07:45 AM',
    endTime: '07:55 AM',
    billableMinutes: 10,
    status: 'completed',
    chargeInr: 50,
    agencyCommissionInr: 7.5,
    hostEarningInr: 42.5
  }
];

export const AGENCIES_DATA = [
  {
    id: 'ag-1',
    name: 'Starlight Talent Agency',
    code: 'MANASU-AG-104',
    owner: 'Vikram Rao',
    bdAssigned: 'South India BD Team',
    status: 'approved',
    hostsCount: 3,
    grossHostEarningsInr: 4650,
    commissionInr: 697.5,
    netPayableToHostsInr: 3952.5
  },
  {
    id: 'ag-2',
    name: 'Aura Creators Hub',
    code: 'MANASU-AG-209',
    owner: 'Ananya Verma',
    bdAssigned: 'West India BD Team',
    status: 'approved',
    hostsCount: 1,
    grossHostEarningsInr: 2115,
    commissionInr: 317.25,
    netPayableToHostsInr: 1797.75
  }
];

export const BDS_DATA = [
  {
    id: 'bd-1',
    name: 'Kiran Deshmukh',
    region: 'South India',
    assignedAgencies: 1,
    onboardedHosts: 18,
    status: 'approved'
  },
  {
    id: 'bd-2',
    name: 'Pooja Nair',
    region: 'West India',
    assignedAgencies: 1,
    onboardedHosts: 11,
    status: 'pending'
  }
];

export const MODERATION_REPORTS = [
  {
    id: 'REP-301',
    reporter: 'Jenifer (Host)',
    target: 'User #8821',
    reason: 'Inappropriate language',
    status: 'open',
    createdAt: '2026-12-09 07:30'
  },
  {
    id: 'REP-302',
    reporter: 'Shaik Muzammil',
    target: 'Room #14',
    reason: 'Spam links in chat',
    status: 'warning_issued',
    createdAt: '2026-12-08 21:15'
  }
];

export const WITHDRAWAL_REQUESTS = [
  {
    id: 'WDR-501',
    requester: 'Sravani (Host)',
    role: 'host',
    amountInr: 1200,
    bank: 'HDFC •••• 4821',
    status: 'pending',
    requestedAt: '2026-12-09 08:00'
  },
  {
    id: 'WDR-502',
    requester: 'Starlight Talent Agency',
    role: 'agency',
    amountInr: 3500,
    bank: 'ICICI •••• 9104',
    status: 'approved',
    requestedAt: '2026-12-08 18:20'
  }
];
