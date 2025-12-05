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
  },
  {
    id: 'engagement',
    label: 'Engagement',
    icon: EngegementIcon,
  },
  {
    id: 'streak-tracker',
    label: 'Streak Tracker',
    icon: StreakIcon,
  },
  {
    id: 'fan-pedia',
    label: 'Fan Pedia',
    icon: FanPidiaBookIcon,
  },
  {
    id: 'personalization',
    label: 'Personalization',
    icon: PersnalizationIcon,
  },
  {
    id: 'feed-viewer',
    label: 'Feed viewer',
    icon: FeedIcon,
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: SettingIcon,
  },
];

export const PUBLIC_PROFILE_ITEMS: DrawerMenuItem[] = [
  {
    id: 'social',
    label: 'Social',
    icon: SocialIcon,
  },
  {
    id: 'badges',
    label: 'Badges',
    icon: BadgeIcon,
  },
  {
    id: 'posts',
    label: 'Posts',
    icon: PostIcon,
  },
  {
    id: 'direct-messaging',
    label: 'Direct Messaging',
    icon: MessageIcon,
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
  teamBackgroundImg: IMAGES.teamBackgroundImg,
  status: 'testnkjb',
  fans: '275',
  posts: '27',
  iAmFan: '200',
};

export interface PointsCategoryItem {
  id: string;
  title: string;
  description: string;
  points: number;
  color: string;
}

export const fanithPointsData = {
  totalPoints: 1450,
  categories: [
    {
      id: 'engagement',
      title: 'Engagement',
      description: 'Likes, comments, posts.',
      points: 750,
      color: '#9E1D1D',
    },
    {
      id: 'streaks',
      title: 'Streaks',
      description: 'Login & activity streaks.',
      points: 450,
      color: '#3B82F6',
    },
    {
      id: 'fanpedia',
      title: 'FanPedia',
      description: 'Edits and contributions.',
      points: 250,
      color: '#FACC15',
    },
  ] as PointsCategoryItem[],
};
