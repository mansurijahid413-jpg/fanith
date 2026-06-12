/**
 * ─────────────────────────────────────────────────────────────────────────────
 * analytics.ts
 * Central analytics module for the Social Sport app.
 *
 * Wraps:
 *   - @react-native-firebase/analytics  (Firebase)
 *   - @microsoft/react-native-clarity   (Microsoft Clarity)
 *
 * Naming convention (STRICT):
 *   [category]_[screen/action]_[type]
 *   e.g. auth_signup_view | feed_home_view | nav_tab_switched_action
 *
 * Data Privacy:
 *   ✅ Send: enums, feature names, screen names
 *   ❌ Never send: email, phone, password, raw user input
 * ─────────────────────────────────────────────────────────────────────────────
 */

import analytics from '@react-native-firebase/analytics';
import * as Clarity from '@microsoft/react-native-clarity';

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

/** Safe analytics params — no PII allowed */
export type SafeParams = Record<string, string | number | boolean>;

/** User type for the app */
export type UserType = 'Guest' | 'Registered';

/** Features gated for registered users */
export type GatedFeature = 'Chat' | 'Poll' | 'Trivia' | 'GameRoom' | 'Upload';

/** Feed filter categories */
export type FeedFilterType =
  | 'stat'
  | 'analysis'
  | 'meme'
  | 'video'
  | 'poll'
  | 'trivia'
  | 'all';

/** Scroll depth checkpoints */
export type ScrollDepth = 25 | 50 | 75;

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────

/** App version — update on each release */
const APP_VERSION = '1.0.0';

/**
 * PII field names to strip from any params object before logging.
 * This is a defence-in-depth guard — callers should never pass these anyway.
 */
const PII_KEYS: ReadonlySet<string> = new Set([
  'email',
  'phone',
  'password',
  'name',
  'user_input',
  'message',
  'username',
]);

// ─────────────────────────────────────────────────────────────────────────────
// PRIVATE HELPERS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Strip PII keys and convert all values to strings safe for Firebase / Clarity.
 * Firebase logEvent only accepts string | number | boolean values.
 */
function sanitizeParams(params: SafeParams): SafeParams {
  const safe: SafeParams = {};
  for (const [key, value] of Object.entries(params)) {
    if (PII_KEYS.has(key.toLowerCase())) {
      // Silently drop any PII key
      continue;
    }
    safe[key] = value;
  }
  return safe;
}

/**
 * Safely call an analytics method without ever crashing the app.
 * All analytics errors are swallowed after logging to console in __DEV__.
 */
async function safeCall(fn: () => Promise<void>): Promise<void> {
  try {
    await fn();
  } catch (error) {
    if (__DEV__) {
      console.warn('[Analytics] Error:', error);
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// CORE FUNCTIONS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * trackEvent
 * ──────────
 * Fire a custom event to BOTH Firebase Analytics and Microsoft Clarity.
 *
 * @param name   Event name — must follow [category]_[screen/action]_[type]
 * @param params Optional safe params (no PII)
 *
 * @example
 *   trackEvent('feed_filter_applied_event', { filter_type: 'meme' });
 */
export async function trackEvent(
  name: string,
  params?: SafeParams,
): Promise<void> {
  const clean = params ? sanitizeParams(params) : undefined;

  await safeCall(async () => {
    // Firebase: logEvent supports string | number | boolean param values
    await analytics().logEvent(name, clean);
  });

  await safeCall(async () => {
    // Clarity: only event name (no payload support in sendCustomEvent)
    Clarity.sendCustomEvent(name);
  });

  if (__DEV__) {
    console.log(`[Analytics] trackEvent: ${name}`, clean ?? '');
  }
}

/**
 * trackScreen
 * ───────────
 * Log a screen view to Firebase and set the current screen name in Clarity.
 * Call this on every navigation state change.
 *
 * @param screenName  e.g. 'feed_home_view' | 'profile_main_view'
 *
 * @example
 *   trackScreen('feed_home_view');
 */
export async function trackScreen(screenName: string): Promise<void> {
  await safeCall(async () => {
    await analytics().logScreenView({
      screen_name: screenName,
      screen_class: screenName,
    });
  });

  await safeCall(async () => {
    // Clarity: label the current screen for session replays
    Clarity.setCurrentScreenName(screenName);
  });

  if (__DEV__) {
    console.log(`[Analytics] trackScreen: ${screenName}`);
  }
}

/**
 * setUserProperties
 * ─────────────────
 * Tag the user type in both Firebase and Clarity.
 * Call after login / guest entry / auth state change.
 *
 * @param userType 'Guest' | 'Registered'
 */
export async function setUserProperties(userType: UserType): Promise<void> {
  await safeCall(async () => {
    await analytics().setUserProperties({ user_type: userType });
  });

  await safeCall(async () => {
    Clarity.setCustomTag('UserType', userType);
  });

  if (__DEV__) {
    console.log(`[Analytics] setUserProperties: user_type=${userType}`);
  }
}

/**
 * setClarityTags
 * ──────────────
 * Set one or many custom tags on the Clarity session.
 * Use for non-PII session metadata (e.g. AppVersion, LastFeatureAttempted).
 *
 * @param tags  key-value map of safe string tags
 *
 * @example
 *   setClarityTags({ AppVersion: '1.0.0', LastFeatureAttempted: 'Poll' });
 */
export function setClarityTags(tags: Record<string, string>): void {
  for (const [key, value] of Object.entries(tags)) {
    try {
      Clarity.setCustomTag(key, value);
    } catch (error) {
      if (__DEV__) {
        console.warn(`[Analytics] setClarityTags error for key "${key}":`, error);
      }
    }
  }

  if (__DEV__) {
    console.log('[Analytics] setClarityTags:', tags);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// SCREEN NAME FORMATTER
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Convert a React Navigation route name to the analytics screen name convention.
 *
 * Mapping examples:
 *   GeneralFeedScreen  → feed_home_view
 *   ProfileDetailScreen → profile_main_view
 *   SplashScreen       → splash_view
 *
 * Falls back to snake_casing the raw route name with '_view' suffix.
 */
const SCREEN_NAME_MAP: Record<string, string> = {
  SplashScreen: 'splash_view',
  AuthStack: 'auth_stack_view',
  MainStack: 'main_stack_view',
  DrawerStack: 'drawer_view',

  // Auth
  LoginScreen: 'auth_login_view',
  SignUpScreen: 'auth_signup_view',
  OTPScreen: 'auth_otp_view',
  SetUsernameScreen: 'auth_set_username_view',
  UpdateProfilePhotoScreen: 'auth_profile_photo_view',
  TeamSelectionScreen: 'auth_team_selection_view',
  ForgotPassOrUserNameScreen: 'auth_forgot_password_view',
  SetPasswordScreen: 'auth_set_password_view',

  // Main / Feed
  GeneralFeedScreen: 'feed_home_view',
  FanBoardScreen: 'feed_fan_board_view',
  FeedUploadScreen: 'feed_upload_view',
  PostDetailScreen: 'feed_post_detail_view',

  // Game Room
  GameRoomScreen: 'gameroom_main_view',
  GameRoomRedirectScreen: 'gameroom_redirect_view',
  LiveChat: 'gameroom_live_chat_view',
  AllPollAndTrivia: 'gameroom_poll_trivia_view',

  // Profile
  ProfileDetailScreen: 'profile_main_view',
  OtherUserProfileDetail: 'profile_other_user_view',
  UpdateProfileScreen: 'profile_edit_view',
  ProfileEngagement: 'profile_engagement_view',
  FollowList: 'profile_follow_list_view',
  AllPredictionScreen: 'profile_predictions_view',

  // Settings
  SettingScreen: 'settings_main_view',
  Personalization: 'settings_personalization_view',
  NotificationsSettingScreen: 'settings_notifications_view',
  ChangePasswordScreen: 'settings_change_password_view',
  ThemeScreen: 'settings_theme_view',

  // Social
  SearchScreen: 'social_search_view',
  AllMessageScreen: 'social_messages_view',
  OneToOneChatScreen: 'social_dm_view',
  NotificationScreen: 'notifications_view',

  // Rewards
  MyRewardsScreen: 'rewards_main_view',
  ReferralScreen: 'rewards_referral_view',
  WeeklyChallengeScreen: 'rewards_weekly_challenge_view',

  // Team Pedia
  TeamPediaPointTableScreen: 'teampedia_points_view',
  TeamPediaDetailScreen: 'teampedia_detail_view',
  ContributorsList: 'teampedia_contributors_view',

  // Misc
  PlayerSelectionScreen: 'player_selection_view',
  CmsScreen: 'cms_view',
};

/**
 * Convert a route name to its analytics screen name.
 * Unknown routes fallback to snake_case with _view suffix.
 */
export function routeToScreenName(routeName: string): string {
  if (SCREEN_NAME_MAP[routeName]) {
    return SCREEN_NAME_MAP[routeName];
  }
  // Fallback: PascalCase → snake_case + _view
  return (
    routeName
      .replace(/([A-Z])/g, '_$1')
      .toLowerCase()
      .replace(/^_/, '') + '_view'
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ENGAGEMENT HELPERS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * trackTabSwitch
 * ──────────────
 * Fire when user switches between bottom tabs.
 * Event: nav_tab_switched_action
 *
 * @param fromTab  Tab being left  (e.g. 'GeneralFeed')
 * @param toTab    Tab being entered (e.g. 'FanBoard')
 */
export async function trackTabSwitch(
  fromTab: string,
  toTab: string,
): Promise<void> {
  await trackEvent('nav_tab_switched_action', {
    from_tab: fromTab,
    to_tab: toTab,
  });
}

/**
 * trackFilterApplied
 * ──────────────────
 * Fire when user applies a content filter on the feed.
 * Event: feed_filter_applied_event
 *
 * @param filterType  One of FeedFilterType values
 */
export async function trackFilterApplied(
  filterType: FeedFilterType,
): Promise<void> {
  await trackEvent('feed_filter_applied_event', {
    filter_type: filterType,
  });
}

/**
 * trackScrollDepth
 * ────────────────
 * Fire when user reaches a scroll depth milestone.
 * Events: feed_scroll_25 | feed_scroll_50 | feed_scroll_75
 *
 * @param depth  25 | 50 | 75
 */
export async function trackScrollDepth(depth: ScrollDepth): Promise<void> {
  await trackEvent(`feed_scroll_${depth}`);
}

// ─────────────────────────────────────────────────────────────────────────────
// AUTH STATE TRACKING
// ─────────────────────────────────────────────────────────────────────────────

/**
 * trackAuthStateChange
 * ────────────────────
 * Fire when user authentication state changes (login / guest / logout).
 * Also updates both Firebase user properties and Clarity tags.
 * Event: auth_state_change_event
 *
 * @param newState 'Guest' | 'Registered'
 */
export async function trackAuthStateChange(newState: UserType): Promise<void> {
  await trackEvent('auth_state_change_event', { user_type: newState });
  await setUserProperties(newState);
}

// ─────────────────────────────────────────────────────────────────────────────
// CONVERSION TRACKING
// ─────────────────────────────────────────────────────────────────────────────

/**
 * trackConversion
 * ───────────────
 * Fire when a guest hits a restricted feature and is prompted to register.
 * Also tags the last attempted feature in Clarity for session replay filtering.
 * Event: conversion_triggered_event
 *
 * @param featureName  e.g. 'Chat' | 'Poll' | 'Trivia' | 'GameRoom'
 */
export async function trackConversion(featureName: GatedFeature): Promise<void> {
  await trackEvent('conversion_triggered_event', {
    feature_name: featureName,
  });

  // Tag in Clarity so you can filter session replays by last attempted feature
  setClarityTags({ LastFeatureAttempted: featureName });
}

// ─────────────────────────────────────────────────────────────────────────────
// INITIALIZATION
// ─────────────────────────────────────────────────────────────────────────────

/**
 * initAnalytics
 * ─────────────
 * Call ONCE on app start (inside ThemeInitializer useEffect).
 * Sets baseline Clarity custom tags that are constant across the session.
 *
 * @param userType  Initial user type — pass 'Guest' until auth is confirmed
 */
export function initAnalytics(userType: UserType = 'Guest'): void {
  setClarityTags({
    // AppVersion: APP_VERSION,
    UserType: userType,
    LastFeatureAttempted: 'None',
  });

  if (__DEV__) {
    console.log('[Analytics] Initialized with UserType:', userType);
  }
}
