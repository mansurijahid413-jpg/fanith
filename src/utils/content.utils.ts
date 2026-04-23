import { IMAGES } from '@/assets';
import {
  FanDomIcon,
  EngegementIcon,
  StreakIcon,
  FanPidiaBookIcon,
  PersnalizationIcon,
  SettingIcon,
  SocialIcon,
  BadgeIcon,
  PostIcon,
  MessageIcon,
} from '@/assets/svg/DrawerIcon';
import { FeedIcon } from '@/assets/svg/MainSvg';
import { PROFILE_FEED, SING_SCREEN_SVG } from '@/assets/svg/SettingScreenSvg';

export const ASYNC_KEYS = Object.freeze({
  ACCESS_TOKEN: 'ACCESS_TOKEN',
  IS_LOGGEDIN: 'IS_LOGGEDIN',
  FIRST_ON_APP: 'FRIST_ON_APP',
  LANGUAGE: 'LANGUAGE',
});

export interface DrawerMenuItem {
  id: string;
  label: string;
  icon: any;
  route?: string;
}

export const PRIVATE_PROFILE_ITEMS: DrawerMenuItem[] = [
  {
    id: 'fandom',
    label: 'Fandom',
    icon: FanDomIcon,
    route: 'ProfileDetailScreen',
  },
  {
    id: 'engagement',
    label: 'Engagement',
    icon: EngegementIcon,
    route: 'ProfileDetailScreen',

  },
  {
    id: 'streak-tracker',
    label: 'Streak Tracker',
    icon: StreakIcon,
    route: 'ProfileDetailScreen',

  },
  {
    id: 'fan-pedia',
    label: 'Fan Pedia',
    icon: FanPidiaBookIcon,
    route: 'ProfileDetailScreen',

  },
  // {
  //   id: 'personalization',
  //   label: 'Personalization',
  //   icon: PersnalizationIcon,
  //   route: 'TeamSelectionScreen',

  // },
  {
    id: 'feed-viewer',
    label: 'Feed viewer',
    icon: FeedIcon,
    route: 'ProfileDetailScreen',

  },
  {
    id: 'settings',
    label: 'Settings',
    icon: SettingIcon,
    route: 'SettingScreen',

  },
];

export const PUBLIC_PROFILE_ITEMS: DrawerMenuItem[] = [
  {
    id: 'social',
    label: 'Social',
    icon: SocialIcon,
    route: 'ProfileDetailScreen',

  },
  {
    id: 'badges',
    label: 'Badges',
    icon: BadgeIcon,
    route: 'ProfileDetailScreen',

  },
  {
    id: 'posts',
    label: 'Posts',
    icon: PostIcon,
    route: 'ProfileDetailScreen',

  },
  {
    id: 'direct-messaging',
    label: 'Direct Messaging',
    icon: MessageIcon,
    route: 'AllMessageScreen',
  },
];

export const matches = [
  {
    id: '1',
    teamA: {
      logo: IMAGES.rcb,
      runs: 98,
      wickets: 4,
      oversPlayed: '10.4 / 20',
    },
    teamB: {
      logo: IMAGES.mi,
      runs: 152,
      wickets: 0,
      oversPlayed: '20 / 20',
    },
    leagueName: 'Premier League',
    weekday: 'Weekday 28',
    isLive: true,
  },
  {
    id: '2',
    teamA: {
      logo: IMAGES.rcb,
      runs: 98,
      wickets: 4,
      oversPlayed: '10.4 / 20',
    },
    teamB: {
      logo: IMAGES.mi,
      runs: 152,
      wickets: 0,
      oversPlayed: '20 / 20',
    },
    leagueName: 'Premier League',
    weekday: 'Weekday 28',
    isLive: true,
  },
  {
    id: '3',
    teamA: {
      logo: IMAGES.rcb,
      runs: 98,
      wickets: 4,
      oversPlayed: '10.4 / 20',
    },
    teamB: {
      logo: IMAGES.mi,
      runs: 152,
      wickets: 0,
      oversPlayed: '20 / 20',
    },
    leagueName: 'Premier League',
    weekday: 'Weekday 28',
    isLive: true,
  },
  {
    id: '4',
    teamA: {
      logo: IMAGES.rcb,
      runs: 98,
      wickets: 4,
      oversPlayed: '10.4 / 20',
    },
    teamB: {
      logo: IMAGES.mi,
      runs: 152,
      wickets: 0,
      oversPlayed: '20 / 20',
    },
    leagueName: 'Premier League',
    weekday: 'Weekday 28',
    isLive: true,
  },
];

export const hotFeedData = [
  {
    id: '1',
    image: IMAGES.playerImage,
    description: '"Kohli\'s average in run-chases this 68.5.....',
    hashtags: ['#viratkohli', '#RCB'],
    user: {
      name: 'Virat Kohli',
      handle: '@virat.kohli',
      avatar: IMAGES.rcb,
      time: '2h ago',
    },
  },
  {
    id: '2',
    image: IMAGES.playerImage,
    description: 'Mumbai Indians are ready for the next challenge...',
    hashtags: ['#OneFamily', '#MumbaiIndians'],
    user: {
      name: 'Rohit Sharma',
      handle: '@rohit.sharma',
      avatar: IMAGES.mi,
      time: '5h ago',
    },
  },
  {
    id: '3',
    image: IMAGES.playerImage,
    description: 'Another intense training session before the big game.',
    hashtags: ['#PlayBold', '#IPL2024'],
    user: {
      name: 'RCB Official',
      handle: '@rcbtweets',
      avatar: IMAGES.rcb,
      time: '1d ago',
    },
  },
];

export const fanTribeLeaderBoardData = [
  {
    id: '1',
    teamName: 'Mumbai Indians',
    teamLogo: IMAGES.mi,
    fanTribePoints: 10,
    iplPoints: 20,
  },
  {
    id: '2',
    teamName: 'Mumbai Indians',
    teamLogo: IMAGES.mi,
    fanTribePoints: 10,
    iplPoints: 20,
  },
  {
    id: '3',
    teamName: 'Mumbai Indians',
    teamLogo: IMAGES.mi,
    fanTribePoints: 10,
    iplPoints: 20,
  },
];

export const gameRoomData = [
  {
    id: '1',
    status: 'ONGOING',
    teamA: {
      name: 'RCB',
      logo: IMAGES.rcb,
      score: '98/4',
      overs: '(10.4 / 20)',
    },
    teamB: {
      name: 'MI',
      logo: IMAGES.mi,
      score: '238/20',
      overs: '(20 / 20)',
    },
    matchTitle: 'RCB V/S MI',
    timer: '3',
  },
  {
    id: '2',
    status: 'ONGOING',
    teamA: {
      name: 'RCB',
      logo: IMAGES.rcb,
      score: '98/4',
      overs: '(10.4 / 20)',
    },
    teamB: {
      name: 'MI',
      logo: IMAGES.mi,
      score: '238/20',
      overs: '(20 / 20)',
    },
    matchTitle: 'RCB V/S MI',
    timer: '3',
  },
  {
    id: '3',
    status: 'UPCOMING',
    teamA: {
      name: 'RCB',
      logo: IMAGES.rcb,
      score: '-',
      overs: '-',
    },
    teamB: {
      name: 'MI',
      logo: IMAGES.mi,
      score: '-',
      overs: '-',
    },
    matchTitle: 'RCB V/S MI',
    timer: '24h',
  },
  {
    id: '4',
    status: 'PREVIOUS',
    teamA: {
      name: 'RCB',
      logo: IMAGES.rcb,
      score: '150/8',
      overs: '(20 / 20)',
    },
    teamB: {
      name: 'MI',
      logo: IMAGES.mi,
      score: '152/4',
      overs: '(18.2 / 20)',
    },
    matchTitle: 'RCB V/S MI',
    timer: 'Ended',
  },
  {
    id: '5',
    status: 'ONGOING',
    teamA: {
      name: 'RCB',
      logo: IMAGES.rcb,
      score: '98/4',
      overs: '(10.4 / 20)',
    },
    teamB: {
      name: 'MI',
      logo: IMAGES.mi,
      score: '238/20',
      overs: '(20 / 20)',
    },
    matchTitle: 'RCB V/S MI',
    timer: '3',
  },
  {
    id: '6',
    status: 'ONGOING',
    teamA: {
      name: 'RCB',
      logo: IMAGES.rcb,
      score: '98/4',
      overs: '(10.4 / 20)',
    },
    teamB: {
      name: 'MI',
      logo: IMAGES.mi,
      score: '238/20',
      overs: '(20 / 20)',
    },
    matchTitle: 'RCB V/S MI',
    timer: '3',
  },
  {
    id: '7',
    status: 'UPCOMING',
    teamA: {
      name: 'RCB',
      logo: IMAGES.rcb,
      score: '-',
      overs: '-',
    },
    teamB: {
      name: 'MI',
      logo: IMAGES.mi,
      score: '-',
      overs: '-',
    },
    matchTitle: 'RCB V/S MI',
    timer: '24h',
  },
  {
    id: '8',
    status: 'PREVIOUS',
    teamA: {
      name: 'RCB',
      logo: IMAGES.rcb,
      score: '150/8',
      overs: '(20 / 20)',
    },
    teamB: {
      name: 'MI',
      logo: IMAGES.mi,
      score: '152/4',
      overs: '(18.2 / 20)',
    },
    matchTitle: 'RCB V/S MI',
    timer: 'Ended',
  },
];

export const topFanithData = [
  {
    id: '1',
    name: 'John Deo',
    points: '22pts',
    image: IMAGES.normalUser,
  },
  {
    id: '2',
    name: 'John Deo',
    points: '22pts',
    image: IMAGES.normalUser,
  },
  {
    id: '3',
    name: 'John Deo',
    points: '22pts',
    image: IMAGES.normalUser,
  },
  {
    id: '4',
    name: 'John Deo',
    points: '22pts',
    image: IMAGES.normalUser,
  },
];

export const trendingPlayerData = [
  {
    id: '1',
    image: IMAGES.viratKohliImg,
    name: 'Virat Kohli',
    teamName: 'Royal Challengers Bengaluru',
    isCapHolder: true,
    capColor: 'orange',
    runs: 102,
    strikeRate: 168.4,
    fantasyPoints: 102,
  },
  {
    id: '2',
    image: IMAGES.viratKohliImg,
    name: 'Virat Kohli',
    teamName: 'Royal Challengers Bengaluru',
    isCapHolder: true,
    capColor: 'purple',
    wickets: 3,
    average: 12.5,
    fantasyPoints: 85,
  },
  {
    id: '3',
    image: IMAGES.viratKohliImg,
    name: 'Virat Kohli',
    teamName: 'Royal Challengers Bengaluru',
    isCapHolder: false,
    runs: 50,
    strikeRate: 140.2,
    fantasyPoints: 60,
  },
];

export const teamPointTableData = [
  {
    id: '1',
    sr: 1,
    teamShort: 'RCB',
    teamFull: 'Royal Challengers Bengaluru',
    logo: IMAGES.rcb,
    m: 20,
    w: 14,
    l: 6,
    nrr: '+0.38',
    pts: 36,
  },
  {
    id: '2',
    sr: 2,
    teamShort: 'DC',
    teamFull: 'Delhi Capitals',
    logo: IMAGES.mi,
    m: 20,
    w: 14,
    l: 6,
    nrr: '+0.38',
    pts: 36,
  },
  {
    id: '3',
    sr: 3,
    teamShort: 'KKR',
    teamFull: 'Kolkata Knight Riders',
    logo: IMAGES.rcb,
    m: 20,
    w: 14,
    l: 6,
    nrr: '+0.38',
    pts: 36,
  },
  {
    id: '4',
    sr: 4,
    teamShort: 'CSK',
    teamFull: 'Chennai Super Kings',
    logo: IMAGES.mi,
    m: 20,
    w: 14,
    l: 6,
    nrr: '+0.38',
    pts: 36,
  },
  {
    id: '5',
    sr: 5,
    teamShort: 'RCB',
    teamFull: 'Royal Challengers Bengaluru',
    logo: IMAGES.rcb,
    m: 20,
    w: 14,
    l: 6,
    nrr: '+0.38',
    pts: 36,
  },
  {
    id: '6',
    sr: 6,
    teamShort: 'DC',
    teamFull: 'Delhi Capitals',
    logo: IMAGES.mi,
    m: 20,
    w: 14,
    l: 6,
    nrr: '+0.38',
    pts: 36,
  },
  {
    id: '7',
    sr: 7,
    teamShort: 'KKR',
    teamFull: 'Kolkata Knight Riders',
    logo: IMAGES.rcb,
    m: 20,
    w: 14,
    l: 6,
    nrr: '+0.38',
    pts: 36,
  },
  {
    id: '8',
    sr: 8,
    teamShort: 'CSK',
    teamFull: 'Chennai Super Kings',
    logo: IMAGES.mi,
    m: 20,
    w: 14,
    l: 6,
    nrr: '+0.38',
    pts: 36,
  },
];

export const fanTribeTabBoardData = [
  {
    id: '1',
    sr: 1,
    teamShort: 'RCB',
    teamFull: 'Royal Challengers Bengaluru',
    logo: IMAGES.rcb,
    pts: 36,
    teamColor: '#9E1D1D',
  },
  {
    id: '2',
    sr: 2,
    teamShort: 'DC',
    teamFull: 'Delhi Capitals',
    logo: IMAGES.mi,
    teamColor: '#003776',
    pts: 36,
  },
  {
    id: '3',
    sr: 3,
    teamShort: 'KKR',
    teamFull: 'Kolkata Knight Riders',
    logo: IMAGES.rcb,
    teamColor: '#F0DE84',
    pts: 36,
  },
  {
    id: '4',
    sr: 4,
    teamShort: 'CSK',
    teamFull: 'Chennai Super Kings',
    logo: IMAGES.mi,
    pts: 36,
  },
  {
    id: '5',
    sr: 5,
    teamShort: 'RCB',
    teamFull: 'Royal Challengers Bengaluru',
    logo: IMAGES.rcb,
    pts: 36,
  },
  {
    id: '6',
    sr: 6,
    teamShort: 'DC',
    teamFull: 'Delhi Capitals',
    logo: IMAGES.mi,
    pts: 36,
  },
  {
    id: '7',
    sr: 7,
    teamShort: 'KKR',
    teamFull: 'Kolkata Knight Riders',
    logo: IMAGES.rcb,
    pts: 36,
  },
  {
    id: '8',
    sr: 8,
    teamShort: 'CSK',
    teamFull: 'Chennai Super Kings',
    logo: IMAGES.mi,
    pts: 36,
  },
];

export const playerPediaBoardData = [
  {
    id: '1',
    rank: 1,
    name: 'Virat Kohli',
    team: 'RCB',
    points: 480,
    image: IMAGES.viratKohliImg,
    position: 'Batsman',
  },
  {
    id: '2',
    rank: 2,
    name: 'MS Dhoni',
    team: 'CSK',
    points: 450,
    image: IMAGES.normalUser,
    position: 'Wicket Keeper',
  },
  {
    id: '3',
    rank: 3,
    name: 'Rohit Sharma',
    team: 'MI',
    points: 440,
    image: IMAGES.viratKohliImg,
    position: 'Batsman',
  },
  {
    id: '4',
    rank: 4,
    name: 'Hardik Pandya',
    team: 'GT',
    points: 410,
    image: IMAGES.normalUser,
    position: 'All Rounder',
  },
  {
    id: '5',
    rank: 5,
    name: 'KL Rahul',
    team: 'LSG',
    points: 400,
    image: IMAGES.viratKohliImg,
    position: 'Batsman',
  },
  {
    id: '6',
    rank: 6,
    name: 'Jasprit Bumrah',
    team: 'MI',
    points: 390,
    image: IMAGES.normalUser,
    position: 'Bowler',
  },
  {
    id: '7',
    rank: 7,
    name: 'Rishabh Pant',
    team: 'DC',
    points: 375,
    image: IMAGES.viratKohliImg,
    position: 'Wicket Keeper',
  },
  {
    id: '8',
    rank: 8,
    name: 'Andre Russell',
    team: 'KKR',
    points: 370,
    image: IMAGES.normalUser,
    position: 'All Rounder',
  },
  {
    id: '9',
    rank: 9,
    name: 'Faf du Plessis',
    team: 'RCB',
    points: 350,
    image: IMAGES.normalUser,
    position: 'Batsman',
  },
  {
    id: '10',
    rank: 10,
    name: 'Shubman Gill',
    team: 'GT',
    points: 340,
    image: IMAGES.normalUser,
    position: 'Batsman',
  },
];

export const teamDetailData = {
  teamName: 'Royal Challanger Bengluru',
  teamLogo: IMAGES.rcb,
  teamBackgroundImg: IMAGES.teamBackgroundImg,
  status: 'Winner of IPL 2025.',
  shortName: 'RCB',
  fans: '275K',
  posts: '27',
};

export const fandomLeaderBoardData = {
  topThree: [
    {
      id: '1',
      name: 'Bryan Wolf',
      points: '43 pts',
      rank: 1,
      image: IMAGES.normalUser,
    },
    {
      id: '2',
      name: 'Meghan Jes',
      points: '40 pts',
      rank: 2,
      image: IMAGES.normalUser,
    },
    {
      id: '3',
      name: 'Alex Turner',
      points: '38 pts',
      rank: 3,
      image: IMAGES.normalUser,
    },
  ],
  list: [
    {
      id: '4',
      name: 'Marsha Fisher',
      points: '36 pts',
      rank: 4,
      image: IMAGES.normalUser,
    },
    {
      id: '5',
      name: 'Juanita Cormier',
      points: '35 pts',
      rank: 5,
      image: IMAGES.normalUser,
    },
    {
      id: '6',
      name: 'Juanita Cormier',
      points: '35 pts',
      rank: 6,
      image: IMAGES.normalUser,
    },
    {
      id: '7',
      name: 'Tamara Schmidt',
      points: '33 pts',
      rank: 7,
      image: IMAGES.normalUser,
    },
    {
      id: '8',
      name: 'Ricardo Veum',
      points: '32 pts',
      rank: 8,
      image: IMAGES.normalUser,
    },
    {
      id: '9',
      name: 'Gary Sanford',
      points: '31 pts',
      rank: 9,
      image: IMAGES.normalUser,
    },
    {
      id: '10',
      name: 'Becky Bartell',
      points: '30 pts',
      rank: 10,
      image: IMAGES.normalUser,
    },
  ],
};

export const staticUserdata = {
  teamName: 'test name',
  teamLogo: IMAGES.normalUser,
  teamBackgroundImg: '',
  status: 'testnkjb',
  fans: '300',
  posts: '27',
  iAmFan: '150',
};

export interface PointsCategoryItem {
  id: string;
  title: string;
  description: string;
  points: number;
  color: string;
  navigation: string;
  category?: 'STREAKS' | 'GENERAL_FEED' | 'FAN_PEDIA';
}

export const fanithPointsData = {
  totalPoints: 1450,
  categories: [
    {
      id: 'engagement',
      title: 'Fanboard',
      description: 'points that users will get from General Feed',
      points: 750,
      color: '#9E1D1D',
      navigation: 'ProfileEngagement',
      category: 'GENERAL_FEED',
    },
    {
      id: 'streaks',
      title: 'Fandom',
      description: 'points for maintaining streaks',
      points: 450,
      color: '#3B82F6',
      navigation: 'ProfileEngagement',
      category: 'STREAKS',
    },
    {
      id: 'fanpedia',
      title: 'FanPedia',
      description: 'Edits and contributions.',
      points: 250,
      color: '#FACC15',
      navigation: 'ProfileEngagement',
      category: 'FAN_PEDIA',
    },
    {
      id: 'gameRoom',
      title: 'Game Room',
      description: 'Edits and contributions.',
      points: 250,
      color: 'green',
      navigation: 'ProfileEngagement',
      category: 'GAME_ROOM',
    },

  ] as PointsCategoryItem[],
};

// Profile Engagement Screen Data
export interface BadgeItem {
  id: string;
  badgeText: string;
  currentBadgeImageUrl?: string;
}

export interface ProgressBarData {
  userName: string;
  userImage: any;
  level: string;
  currentPoints: number;
  nextLevelPoints: number;
}

export interface PointBreakdownItem {
  id: string;
  title: string;
  points: number;
}

export interface RankingUser {
  id: string;
  rank: number;
  username: string;
  lifetimePoints: number;
  profileImage: string;
  userId?: string;

}

export const engagementBadgesData: BadgeItem[] = [
  {
    id: '1',
    badgeText: 'Badge 1',
  },
  {
    id: '2',
    badgeText: 'Badge 2',
  },
  {
    id: '3',
    badgeText: 'Badge 3',
  },
  {
    id: '4',
    badgeText: 'Badge 4',
  },
];

export const engagementProgressData: ProgressBarData = {
  userName: 'Alex_madison',
  userImage: IMAGES.normalUser,
  level: 'Level 5 Fan',
  currentPoints: 2500,
  nextLevelPoints: 3000,
};

export const engagementPointsBreakdownData: PointBreakdownItem[] = [
  {
    id: '1',
    title: 'Friend Referrals',
    points: 36,
  },
  {
    id: '2',
    title: 'Trivia Wins',
    points: 36,
  },
  {
    id: '3',
    title: 'Match Wins',
    points: 36,
  },
  {
    id: '4',
    title: 'Friend Referrals',
    points: 36,
  },
];

export const engagementRankingData: RankingUser[] = [
  // {
  //   id: '1',
  //   rank: 1234,
  //   name: 'Marsha Fisher',
  //   points: 12000,
  //   image: IMAGES.normalUser,
  // },
  // {
  //   id: '2',
  //   rank: 1235,
  //   name: 'Tamara Schmidt',
  //   points: 11500,
  //   image: IMAGES.normalUser,
  // },
  // {
  //   id: '3',
  //   rank: 1236,
  //   name: 'You',
  //   points: 11000,
  //   image: IMAGES.normalUser,
  //   isCurrentUser: true,
  // },
  // {
  //   id: '4',
  //   rank: 1237,
  //   name: 'Becky Bartell',
  //   points: 10000,
  //   image: IMAGES.normalUser,
  // },
];

// Settings Screen Data
export interface SettingItem {
  id: string;
  title: string;
  subtitle?: string;
  rightText?: string;
  onPress?: () => void;
  icon?: any;
}

export interface SettingSection {
  id: string;
  sectionTitle: string;
  data: SettingItem[];
}

export const settingsData: SettingSection[] = [
  {
    id: 'personalization',
    sectionTitle: 'Personalization',
    data: [
      {
        id: 'personalization-option',
        title: 'Personalization option',
        icon: SING_SCREEN_SVG.persnalizationIcon,
      },
    ],
  },
  {
    id: 'referral',
    sectionTitle: 'Referral',
    data: [
      {
        id: 'referral-code',
        title: 'Referral Code',
        subtitle: 'ALEXD-2834',
        rightText: 'Share',
        icon: SING_SCREEN_SVG.RafferarlIcon,
      },
      {
        id: 'successful-referral',
        title: 'Successful Referral',
        rightText: '5',
        icon: SING_SCREEN_SVG.SuccessRafferal,
      },
    ],
  },
  {
    id: 'account',
    sectionTitle: 'Account',
    data: [
      {
        id: 'update-profile',
        title: 'Update Profile',
        icon: SING_SCREEN_SVG.ProfileUpdate,
      },
      {
        id: 'change-password',
        title: 'Change Password',
        icon: SING_SCREEN_SVG.ChangePassword,
      },
    ],
  },
  {
    id: 'notification',
    sectionTitle: 'Notification',
    data: [
      {
        id: 'notifications-setting',
        title: 'Notifications Setting',
        icon: SING_SCREEN_SVG.notificationIcon,
      },
    ],
  },
  {
    id: 'rewards',
    sectionTitle: 'Rewards and challenges',
    data: [
      {
        id: 'my-rewards',
        title: 'My Rewards',
        icon: SING_SCREEN_SVG.RafferarlIcon,
      },
      {
        id: 'weekly-challenge',
        title: 'Weekly Challenge',
        icon: SING_SCREEN_SVG.RafferarlIcon,
      },
    ],
  },
  {
    id: 'help-support',
    sectionTitle: 'Help & Support',
    data: [
      {
        id: 'help-centre',
        title: 'Help Centre',
        icon: SING_SCREEN_SVG.helpCenterIcon,
      },
      {
        id: 'terms-service',
        title: 'Terms & Service',
        icon: SING_SCREEN_SVG.TermsAndService,
      },
      {
        id: 'privacy-policy',
        title: 'Privacy Policy',
        icon: SING_SCREEN_SVG.privacyPolicyIcon,
      },
      {
        id: 'delete-account',
        title: 'Delete Account',
        icon: SING_SCREEN_SVG.DeleteAccountIcon,
      },
    ],
  },
];

export const PersonalizationData: SettingSection[] = [
  {
    id: 'personalization',
    sectionTitle: 'Personalization',
    data: [
      // {
      //   id: 'sports',
      //   title: 'Sports',
      //   icon: SING_SCREEN_SVG.SpportIcon,
      // },
      {
        id: 'TeamSelectionScreen',
        title: 'Tribes',
        icon: SING_SCREEN_SVG.TeamsIcon,
      },
      {
        id: 'athletes',
        title: 'Athletes',
        icon: SING_SCREEN_SVG.ProfileUpdate,
      },
      {
        id: 'theme',
        title: 'Theme',
        icon: SING_SCREEN_SVG.ThemeIcon,
      },
    ],
  },
];

// Notifications Settings Data
export interface NotificationSettingItem {
  id: string;
  title: string;
  icon: any;
  enabled: boolean;
}

export const notificationSettingsData: NotificationSettingItem[] = [
  {
    id: 'email-notifications',
    title: 'Email Notifications',
    icon: SING_SCREEN_SVG.MailIcon,
    enabled: false,
  },
  {
    id: 'game-start-notifications',
    title: 'Game Start Notifications',
    icon: SING_SCREEN_SVG.GamestartIcon,
    enabled: false,
  },
  {
    id: 'engagement-notifications',
    title: 'Engagement Notifications',
    icon: SING_SCREEN_SVG.notificationIcon,
    enabled: false,
  },
];

export const profileFeedIcons = [
  { Icon: PROFILE_FEED.AllFeed },
  { Icon: PROFILE_FEED.PhotoFeed },
  { Icon: PROFILE_FEED.TextFeed },
  { Icon: PROFILE_FEED.VideoFeed },
  { Icon: PROFILE_FEED.PollFeed },
];

// Profile Feed Posts Data
export type PostType = 'text' | 'photo' | 'video';

export interface PostUser {
  name: string;
  username: string;
  avatar: any;
  badge?: string;
}

export interface PostStats {
  likes: number;
  comments: number;
  views: number;
  shares: number;
}

export interface ProfilePost {
  id: string;
  type: PostType;
  user: PostUser;
  author?: {
    id: string;
    username: string;
    profilePhoto: string;
    fullName: string;
  };
  postType?: string;
  caption?: string;
  mediaUrl?: string | null;
  mediaType?: 'VIDEO' | 'IMAGE' | 'GIF' | null;
  poll?: {
    question: string;
    option1: string;
    option2: string;
    option3: string | null;
    option4: string | null;
    option1Votes: number;
    option2Votes: number;
    option3Votes: number;
    option4Votes: number;
    totalVotes: number;
    expiresAt: string | null;
    isClosed: boolean;
    hasVoted: boolean;
    userVote: number | null;
  };
  trivia?: {
    question: string;
    option1: string;
    option2: string;
    option3: string | null;
    option4: string | null;
    option1Votes: number;
    option2Votes: number;
    option3Votes: number;
    option4Votes: number;
    totalVotes: number;
    correctOption: number;
    expiresAt: string | null;
    isClosed: boolean;
    hasVoted: boolean;
    userVote: number | null;
    isCorrect?: boolean;
  };
  likeCount?: number;
  commentCount?: number;
  shareCount?: number;
  viewCount?: number;
  isLikedByUser?: boolean;
  timestamp: string;
  createdAt?: string;
  updatedAt?: string;
  text?: string;
  image?: any;
  video?: string;
  hashtags?: string[];
  stats: PostStats;
}

export const profileFeedPosts: ProfilePost[] = [
  {
    id: '1',
    type: 'text',
    user: {
      name: 'Name',
      username: '@username',
      avatar: IMAGES.normalUser,
    },
    timestamp: '1m',
    text: "What's happening?",
    stats: {
      likes: 12000,
      comments: 1500,
      views: 890,
      shares: 1000,
    },
  },
  {
    id: '2',
    type: 'text',
    user: {
      name: 'Name',
      username: '@username',
      avatar: IMAGES.normalUser,
    },
    timestamp: '1m',
    text: "What's happening?",
    stats: {
      likes: 12000,
      comments: 1500,
      views: 890,
      shares: 1000,
    },
  },
  {
    id: '3',
    type: 'photo',
    user: {
      name: 'Virat Kohli',
      username: '@virat.kohli',
      avatar: IMAGES.rcb,
      badge: 'STAT',
    },
    timestamp: '2h ago',
    text: "Kohli's average in run-chases this season: 68.5. His impact on strike rotation and anchoring is paramount for IND's middle-order stability. Key stat: conversion rate...Read more",
    image: IMAGES.playerImage,
    hashtags: ['#viratkohli', '#RCB'],
    stats: {
      likes: 12000,
      comments: 1500,
      views: 890,
      shares: 1000,
    },
  },
  {
    id: '4',
    type: 'photo',
    user: {
      name: 'Rohit Sharma',
      username: '@rohit.sharma',
      avatar: IMAGES.mi,
    },
    timestamp: '5h ago',
    text: 'Great practice session today! Ready for the upcoming match. 💪🏏',
    image: IMAGES.viratKohliImg2,
    hashtags: ['#MumbaiIndians', '#IPL'],
    stats: {
      likes: 15000,
      comments: 2000,
      views: 1200,
      shares: 1500,
    },
  },
  {
    id: '5',
    type: 'video',
    user: {
      name: 'MS Dhoni',
      username: '@msdhoni',
      avatar: IMAGES.normalUser,
    },
    timestamp: '1d ago',
    text: 'Behind the scenes from our latest training session. Watch till the end! 🎥',
    video: require('@/assets/video/authVideo.mp4'),
    hashtags: ['#CSK', '#Dhoni', '#Cricket'],
    stats: {
      likes: 25000,
      comments: 3500,
      views: 5000,
      shares: 2500,
    },
  },
  {
    id: '6',
    type: 'text',
    user: {
      name: 'KL Rahul',
      username: '@klrahul',
      avatar: IMAGES.normalUser,
    },
    timestamp: '3h ago',
    text: 'Excited for the next match! The team is in great spirits and ready to give our best performance. Thank you for all the support! 🙌',
    stats: {
      likes: 8000,
      comments: 900,
      views: 650,
      shares: 750,
    },
  },
  {
    id: '7',
    type: 'video',
    user: {
      name: 'RCB Official',
      username: '@rcbtweets',
      avatar: IMAGES.rcb,
    },
    timestamp: '6h ago',
    text: 'Match highlights from yesterday! What a game! 🔥',
    video: require('@/assets/video/authVideo.mp4'),
    hashtags: ['#RCB', '#PlayBold', '#IPL2024'],
    stats: {
      likes: 30000,
      comments: 4000,
      views: 8000,
      shares: 3500,
    },
  },
  {
    id: '8',
    type: 'photo',
    user: {
      name: 'Hardik Pandya',
      username: '@hardikpandya',
      avatar: IMAGES.normalUser,
    },
    timestamp: '12h ago',
    text: 'Training hard, playing harder! 💯',
    image: IMAGES.viratKohliImg2,
    hashtags: ['#Fitness', '#Cricket'],
    stats: {
      likes: 18000,
      comments: 2200,
      views: 1500,
      shares: 1800,
    },
  },
];

export const FEED_CATEGORIES = [
  { id: '0', label: 'All' },
  { id: '1', label: 'Trending' },
  // { id: '2', label: 'Stats' },
  { id: '3', label: 'Memes' },
  { id: '4', label: 'Polls' },
  { id: '5', label: 'Trivia' },
  // { id: '6', label: 'Match Moments' },
];

export const PROFILE_FEED_CATEGORIES = [
  { id: '0', label: 'All' },
  { id: '1', label: 'Meme' },
  { id: '2', label: 'Polls' },
  { id: '3', label: 'Trivia' },
];

export interface UploadOption {
  id: string;
  label: string;
  icon: any;
}

export const UPLOAD_OPTIONS: UploadOption[] = [
  { id: '1', label: 'General Post', icon: 'GenralIcon' },
  // { id: '2', label: 'Stats', icon: 'StatsIcon' },
  { id: '3', label: 'Polls', icon: 'PollIcon' },
  { id: '4', label: 'Trivia', icon: 'TriviaIcon' },
  { id: '5', label: 'Memes', icon: 'MemeIcon' },
  { id: '6', label: 'News', icon: 'NewsIcon' },
  { id: '7', label: 'Analysis', icon: 'Analysis' },
];
export const feedData = [
  {
    id: '1',
    type: 'MEMES',
    user: {
      name: 'IPL Memes',
      handle: '@ipl.memes',
      avatar: IMAGES.rcb,
    },
    content: 'Chris Gayle to MS Dhoni: Thank God your team didn’t qualify, warna final mein phir se tu hi hota boss 😂🤍',
    image: IMAGES.playerImage, // Placeholder for meme image
    stats: {
      likes: '1.2k',
      comments: '1.5k',
      views: '890',
      shares: '1000',
    },
  },
  {
    id: '2',
    type: 'POLLS',
    user: {
      name: 'T20 World Cup Analytics',
      handle: '@t20worldcup.data',
      avatar: IMAGES.mi,
    },
    content: 'Pre-match Poll: Which team has the highest probability of winning based on recent form (last 5 matches)?',
    poll: {
      options: [
        { id: '1', label: 'India', percentage: 68, logo: IMAGES.rcb },
        { id: '2', label: 'Australia', percentage: 32, logo: IMAGES.mi },
      ],
      totalVotes: '21,430',
      endsIn: '3 hours',
    },
    stats: {
      likes: '1.2k',
      comments: '1.5k',
      views: '890',
      shares: '1000',
    },
  },
  {
    id: '3',
    type: 'POST',
    user: {
      name: 'Cricket Updates',
      handle: '@cricket.updates',
      avatar: IMAGES.rcb,
    },
    content: 'Huge victory for India today! The performance was absolutely clinical in all departments. What a match!',
    image: null, // Should trigger an Ad
    stats: {
      likes: '500',
      comments: '200',
      views: '1.2k',
      shares: '50',
    },
  },
];

// IPL Team Selection Data
import * as IPLJerseys from '@/assets/images/iplTeamJerseyImg';

export interface IPLTeam {
  id: string;
  name: string;
  shortName: string;
  jersey: any;
  gradientColors: {
    primary: string;
    secondary: string;
  };
}

export const IPL_TEAMS: IPLTeam[] = [
  {
    id: '1',
    name: 'Chennai Super Kings',
    shortName: 'CSK',
    jersey: IPLJerseys.CSKTeam,
    gradientColors: {
      primary: '#FFFF00',
      secondary: '#0081CC',
    },
  },
  {
    id: '8',
    name: 'Royal Challengers Bengaluru',
    shortName: 'RCB',
    jersey: IPLJerseys.RCBTeam,
    gradientColors: {
      primary: '#EC1C24',
      secondary: '#000000',
    },
  },
  {
    id: '2',
    name: 'Delhi Capitals',
    shortName: 'DD',
    jersey: IPLJerseys.DDTeam,
    gradientColors: {
      primary: '#2561AE',
      secondary: '#E41B23',
    },
  },
  {
    id: '3',
    name: 'Gujarat Titans',
    shortName: 'GT',
    jersey: IPLJerseys.GTTeam,
    gradientColors: {
      primary: '#0B4971',
      secondary: '#1B75BB',
    },
  },
  {
    id: '4',
    name: 'Kolkata Knight Riders',
    shortName: 'KKR',
    jersey: IPLJerseys.KKRTeam,
    gradientColors: {
      primary: '#3A225D',
      secondary: '#D4AF37',
    },
  },
  {
    id: '5',
    name: 'Lucknow Super Giants',
    shortName: 'LSG',
    jersey: IPLJerseys.LSGTeam,
    gradientColors: {
      primary: '#1a52b2ff',
      secondary: '#E74A3B',
    },
  },
  {
    id: '6',
    name: 'Mumbai Indians',
    shortName: 'MI',
    jersey: IPLJerseys.MITeam,
    gradientColors: {
      primary: '#004BA0',
      secondary: '#D1AB3E',
    },
  },
  {
    id: '7',
    name: 'Punjab Kings',
    shortName: 'PK',
    jersey: IPLJerseys.PKTeam,
    gradientColors: {
      primary: '#ED1B24',
      secondary: '#FFFFFF',
    },
  },

  {
    id: '9',
    name: 'Rajasthan Royals',
    shortName: 'RR',
    jersey: IPLJerseys.RRTeam,
    gradientColors: {
      primary: '#FF1C5C',
      secondary: '#004BA0',
    },
  },
  {
    id: '10',
    name: 'Sunrisers Hyderabad',
    shortName: 'SRH',
    jersey: IPLJerseys.SRHTeam,
    gradientColors: {
      primary: '#FF822A',
      secondary: '#000000',
    },
  },
];
