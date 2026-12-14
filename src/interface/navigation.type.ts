import {
  NavigatorScreenParams,
  CompositeScreenProps,
} from '@react-navigation/native';
import { StackScreenProps } from '@react-navigation/stack';
import type { Sport } from '@/service/rtkQuery/types/match.type';

export type TRootStack = {
  SplashScreen: undefined;
  CityList: undefined;
  MainStack: NavigatorScreenParams<TMainStack>;
  AuthStack: NavigatorScreenParams<TAuthStack>;
};

export type TBottomTabStack = {
  HomeScreen: undefined;
  FeedScreen: { initialPost?: any; activeFilter?: 'All Post' | 'Trending' | 'Stats' | 'Memes' | 'Polls' | 'Trivia' };
  GameRoomScreen: undefined;
  FanPediaScreen: { isFromHome?: boolean; initialMode?: 'team' | 'player'; sport?: Sport } | undefined;
  FanithScreen: undefined;
};

export type TDrawerStack = {
  TabStack: TBottomTabStack;
};

export type PredictionTeamContext = {
  id: string;
  name: string;
  shortName: string;
  colorCode?: string;
  logoUrl?: string;
};

export type PredictionScreenParams = {
  matchId?: string;
  submittedSetId?: string;
  challengeCode?: string;
  leagueName?: string;
  startTime?: string;
  homeTeam?: PredictionTeamContext;
  awayTeam?: PredictionTeamContext;
};

export type TMainStack = {
  TabStack: TBottomTabStack;
  DrawerStack: TDrawerStack;
  TeamPediaPointTableScreen: { data: any[] };
  TeamPediaDetailScreen: { teamId?: string, playerId?: string | undefined, item?: any, isFromHome?: boolean };
  ProfileDetailScreen: { isFromHome?: boolean };
  ProfileEngagement: { category?: 'STREAKS' | 'GENERAL_FEED' | 'FAN_PEDIA', userId?: string };
  SettingScreen: undefined;
  Personalization: undefined;
  NotificationsSettingScreen: undefined;
  UpdateProfileScreen: undefined;
  LiveChat: {
    matchId: string;
    team: 'teamA' | 'teamB';
    teamA: {
      id: string;
      name: string;
      shortName: string;
      logo: any;
    };
    teamB: {
      id: string;
      name: string;
      shortName: string;
      logo: any;
    };
    matchTitle: string;
    supportedTeamId: string;
    isHome?: boolean;
    isFromNotification?: boolean;
  };
  AllMessageScreen: undefined;
  OneToOneChatScreen: {
    user: {
      id: string;
      username?: string;
      profilePhoto?: string;
      roomId?: string;
      fullName?: string;
      name?: string;
    };
  };
  FeedUploadScreen: {
    uploadType: string;
    isLiveChat?: boolean;
    roomId?: string;
    replyToId?: string;
  };
  TeamSelectionScreen: { isFromMain?: boolean, isFromPersonalization?: boolean };
  AllPollAndTrivia: { roomId?: string }
  SearchScreen: undefined
  OtherUserProfileDetail: { userId: string, isFromHome?: boolean };
  FollowList: { userId: string; initialTab: number; username?: string };
  PlayerSelectionScreen: undefined;
  NotificationScreen: undefined;
  ThemeScreen: undefined;
  ChangePasswordScreen: undefined;
  PostDetailScreen: {
    postId: string;
    isHome?: boolean;
    /** Present only when the post was opened by tapping a feed image. */
    initialPost?: any;
    heroImageUri?: string;
    heroSourceFrame?: { x: number; y: number; width: number; height: number };
  };
  CmsScreen: { type: 'TERMS_AND_CONDITIONS' | 'PRIVACY_POLICY' };
  AllPredictionScreen: undefined;
  PredictionScreen: PredictionScreenParams;
  ForgotPassOrUserNameScreen: { type: string };
  SetPasswordScreen: { userId?: string; isForgot?: boolean, verificationToken?: string };
  GameRoomRedirectScreen: {
    matchId: string;
    teamA?: any;
    teamB?: any;
    matchTitle?: string;
  };
  ContributorsList: { teamId: string };
  MyRewardsScreen: undefined;
  ReferralScreen: undefined;
  WeeklyChallengeScreen: undefined;
};

export type TAuthStack = {
  InitialAuthScreen: undefined;
  MainAuthScreen: undefined;
  VerifyMobileOtpScreen: { mobile: string; referralCode?: string; resendAt: number; expiresAt: number };
  SignUpScreen: { referralCode?: string } | undefined;
  VerifyOtpSCreen: { identifier?: string; type: string };
  SetPasswordScreen: { userId?: string; isForgot?: boolean, verificationToken?: string };
  LoginScreen: undefined;
  LoginWithOtp: undefined;
  UpdateProfilePhotoScreen: { userId?: string, profilePhoto?: string };
  ForgotPassOrUserNameScreen: { type: string };
  TeamSelectionScreen: { userId?: string, isFromMain?: boolean, isFromPersonalization?: boolean };
  SetUsernameScreen: undefined;
  CmsScreen: { type: 'TERMS_AND_CONDITIONS' | 'PRIVACY_POLICY' };
};

/* ---------------------- Auth Stacks ------------------------------ */

export type TInitialAuthScreenStackProps = StackScreenProps<
  TAuthStack,
  'InitialAuthScreen'
>;
export type TMainAuthScreenStackProps = StackScreenProps<
  TAuthStack,
  'MainAuthScreen'
>;
export type TVerifyMobileOtpScreenProps = StackScreenProps<TAuthStack, 'VerifyMobileOtpScreen'>;
export type TSignUpScreenStackProps = StackScreenProps<
  TAuthStack,
  'SignUpScreen'
>;
export type TVerifyOtpSCreenStackProps = StackScreenProps<
  TAuthStack,
  'VerifyOtpSCreen'
>;

export type TSetPasswordScreenStackProps = StackScreenProps<
  TAuthStack,
  'SetPasswordScreen'
>;
export type TLoginScreenStackProps = StackScreenProps<
  TAuthStack,
  'LoginScreen'
>;
export type TLoginWithOtpStackProps = StackScreenProps<
  TAuthStack,
  'LoginWithOtp'
>;

export type TUpdateProfilePhotoScreenStackProps = StackScreenProps<
  TAuthStack,
  'UpdateProfilePhotoScreen'
>;
export type TForgotPassOrUserNameScreenStackProps = StackScreenProps<
  TAuthStack,
  'ForgotPassOrUserNameScreen'
>;
export type TTeamPediaPointTableScreenStackProps = StackScreenProps<
  TMainStack,
  'TeamPediaPointTableScreen'
>;
export type TTeamPediaDetailScreenStackProps = StackScreenProps<
  TMainStack,
  'TeamPediaDetailScreen'
>;
export type TProfileDetailScreenStackProps = StackScreenProps<
  TMainStack,
  'ProfileDetailScreen'
>;
export type TProfileEngagementStackProps = StackScreenProps<
  TMainStack,
  'ProfileEngagement'
>;
export type TSettingScreenStackProps = StackScreenProps<
  TMainStack,
  'SettingScreen'
>;
export type TPersonalizationStackProps = StackScreenProps<
  TMainStack,
  'Personalization'
>;
export type TNotificationsSettingScreenStackProps = StackScreenProps<
  TMainStack,
  'NotificationsSettingScreen'
>;
export type TUpdateProfileScreenStackProps = StackScreenProps<
  TMainStack,
  'UpdateProfileScreen'
>;
export type TLiveChatStackProps = StackScreenProps<TMainStack, 'LiveChat'>;
export type TAllMessageStackProps = StackScreenProps<TMainStack, 'AllMessageScreen'>;
export type TOneToOneChatStackProps = StackScreenProps<TMainStack, 'OneToOneChatScreen'>;
export type TFeedUploadStackProps = StackScreenProps<TMainStack, 'FeedUploadScreen'>;
export type TTeamSelectionStackProps = StackScreenProps<TMainStack, 'TeamSelectionScreen'>;
export type TSearchStackProps = StackScreenProps<TMainStack, 'SearchScreen'>;
export type TOtherUserProfileDetailStackProps = StackScreenProps<TMainStack, 'OtherUserProfileDetail'>
export type TFollowListStackProps = StackScreenProps<TMainStack, 'FollowList'>
export type TNotificationScreenStackProps = StackScreenProps<TMainStack, 'NotificationScreen'>
export type TCmsScreenStackProps = StackScreenProps<TMainStack, 'CmsScreen'>
export type TAllPredictionScreenStackProps = StackScreenProps<TMainStack, 'AllPredictionScreen'>
export type TMyRewardsScreenStackProps = StackScreenProps<TMainStack, 'MyRewardsScreen'>
export type TReferralScreenStackProps = StackScreenProps<TMainStack, 'ReferralScreen'>
export type TWeeklyChallengeScreenStackProps = StackScreenProps<TMainStack, 'WeeklyChallengeScreen'>
