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
