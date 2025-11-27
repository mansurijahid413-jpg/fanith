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
