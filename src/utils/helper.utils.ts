import { RootState } from '@/store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Dimensions } from 'react-native';
import { useSelector } from 'react-redux';
import ShareModal from 'react-native-share'
import { BASE_URL, DEEP_LINK_URL } from '@/service/config';
import { useSharePostMutation } from '@/service/rtkQuery/endpoints/feedEndpoints';
import { MetaEvents } from '@/utils/metaEvents';

export const formatDateToDDMMYYYY = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;

  const day = String(dateObj.getDate()).padStart(2, '0');
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const year = dateObj.getFullYear();

  return `${year}-${month}-${day}`;
};

/**
 * Convert DD-MM-YYYY format to YYYY-MM-DD format for calendar
 * @param dateString - Date string in DD-MM-YYYY format
 * @returns Date string in YYYY-MM-DD format
 */
export const convertToCalendarFormat = (dateString: string): string => {
  if (!dateString) return '';

  const [day, month, year] = dateString.split('-');
  return `${year}-${month}-${day}`;
};

/**
 * Get maximum date (today)
 * @returns Date string in YYYY-MM-DD format
 */
export const getMaxDate = (): string => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

export const getMinDateForAdult = (): string => {
  const today = new Date();
  const minDate = new Date(
    today.getFullYear() - 100,
    today.getMonth(),
    today.getDate(),
  );

  const year = minDate.getFullYear();
  const month = String(minDate.getMonth() + 1).padStart(2, '0');
  const day = String(minDate.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

export const getMaxDateForAdult = (): string => {
  const today = new Date();
  const maxDate = new Date(
    today.getFullYear() - 0,
    today.getMonth(),
    today.getDate(),
  );

  const year = maxDate.getFullYear();
  const month = String(maxDate.getMonth() + 1).padStart(2, '0');
  const day = String(maxDate.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

export const getAsyncStorage = async (key: string) => {
  try {
    const data = await AsyncStorage.getItem(key);
    if (data === null || data === undefined || data === '') return null;
    return JSON.parse(data);
  } catch {
    // Corrupted or non-JSON value — treat as empty
    return null;
  }
};

export const setAsyncStorage = async (key: string, value: any) => {
  await AsyncStorage.setItem(key, JSON.stringify(value));
};

const SEEN_LEADERBOARD_ROOMS_KEY = 'SEEN_LEADERBOARD_ROOMS';

/**
 * Check if the user has already seen/dismissed the final leaderboard modal for a given room.
 */
export const hasSeenLeaderboardModal = async (roomId: string): Promise<boolean> => {
  try {
    const raw = await AsyncStorage.getItem(SEEN_LEADERBOARD_ROOMS_KEY);
    if (!raw) return false;
    const ids: string[] = JSON.parse(raw);
    return ids.includes(String(roomId));
  } catch {
    return false;
  }
};

/**
 * Mark the final leaderboard modal as seen/dismissed for a given room so it won't show again.
 */
export const markLeaderboardModalSeen = async (roomId: string): Promise<void> => {
  try {
    const raw = await AsyncStorage.getItem(SEEN_LEADERBOARD_ROOMS_KEY);
    const ids: string[] = raw ? JSON.parse(raw) : [];
    const roomIdStr = String(roomId);
    if (!ids.includes(roomIdStr)) {
      ids.push(roomIdStr);
      await AsyncStorage.setItem(SEEN_LEADERBOARD_ROOMS_KEY, JSON.stringify(ids));
    }
  } catch {
    // fail silently — worst-case: modal re-appears once more
  }
};

export const { width, height } = Dimensions.get('screen');

export const getToken = async () => {
  const { token } = useSelector((state: RootState) => state.AuthManager);
  return token;
};

export const fontSizes = {
  FONT10: 10,
  FONT12: 12,
  FONT14: 14,
  FONT16: 16,
  FONT18: 18,
  FONT20: 20,
  FONT22: 22,
  FONT24: 24,
  FONT26: 26,
  FONT28: 28,
  FONT30: 30,
};

/**
 * Format duration in seconds to a human readable string (e.g., 2d 5h, 5h 30m, 30m 15s, 15s)
 * @param seconds - Duration in seconds
 * @returns Formatted duration string
 */
export const formatDuration = (seconds: number): string => {
  if (seconds <= 0) return '0s';
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  if (d > 0) {
    return `${d}d ${h}h`;
  }
  if (h > 0) {
    return `${h}h ${m}m`;
  }
  if (m > 0) {
    return `${m}m ${s}s`;
  }
  return `${s}s`;
};

/**
 * Notification navigation types
 */
export enum NotificationType {
  DM_MESSAGE = 'dm_message',
  MATCH_WAITING_FOR_TOSS = 'MATCH_WAITING_FOR_TOSS',
  MATCH_LIVE = 'MATCH_LIVE',
  MATCH_REMINDER = 'MATCH_REMINDER',
  NEW_FOLLOWER = 'NEW_FOLLOWER',
  POST_LIKE = 'POST_LIKE',
  POST_COMMENT = 'POST_COMMENT',
  MESSAGE_REPLY = 'MESSAGE_REPLY',
  TAG_APPROVED = 'TAG_APPROVED',
  TAG_REJECTED = 'TAG_REJECTED',
  POST_REPORT_SUBMITTED = 'POST_REPORT_SUBMITTED',
  POST_REPORTED = 'POST_REPORTED',
  MOST_ENGAGED_POST = 'MOST_ENGAGED_POST',
  POST_STREAK = 'POST_STREAK',
  BADGE_EARNED = 'BADGE_EARNED',
  STREAK_REMINDER = 'STREAK_REMINDER',
  FIRST_SHOUT_STREAK = 'FIRST_SHOUT_STREAK',
  ADMIN_BROADCAST = 'ADMIN_BROADCAST',
  WELCOME_NOTIFICATION = 'WELCOME_NOTIFICATION',
}

/**
 * Navigation route information
 */
export interface NotificationNavigationRoute {
  screen: string;
  params?: any;
}

/**
 * Handle notification navigation based on notification type and data
 * @param notificationData - The notification data object
 * @returns Navigation route information or null if no navigation needed
 */
export const handleNotificationNavigation = (
  notificationData: any
): NotificationNavigationRoute | null => {
  try {
    const { type, senderId, senderUsername, senderPhoto, roomId } = notificationData;

    console.log('📍 Processing notification navigation:', { type, senderId, roomId });

    switch (type) {
      case NotificationType.DM_MESSAGE:
        if (!senderId) {
          console.warn('⚠️ DM notification missing senderId');
          return null;
        }

        return {
          screen: 'OneToOneChatScreen',
          params: {
            user: {
              id: senderId,
              username: senderUsername || 'User',
              profilePhoto: senderPhoto || null,
              roomId: roomId || null,
            },
          },
        };

      case NotificationType.MATCH_WAITING_FOR_TOSS:
      case NotificationType.MATCH_LIVE:
      case NotificationType.MATCH_REMINDER:
        if (!notificationData.matchId) {
          console.warn('⚠️ Match notification missing matchId');
          return null;
        }

        let roomData = null;
        try {
          if (notificationData.room) {
            roomData = typeof notificationData.room === 'string' ? JSON.parse(notificationData.room) : notificationData.room;
          }
        } catch (e) { }

        const teamA = roomData ? {
          id: roomData.homeTeamId,
          name: roomData.homeTeamName,
          shortName: roomData.homeTeamShortCode,
          logo: { uri: roomData.homeTeamLogo || notificationData.homeTeamLogo }
        } : undefined;

        const teamB = roomData ? {
          id: roomData.awayTeamId,
          name: roomData.awayTeamName,
          shortName: roomData.awayTeamShortCode,
          logo: { uri: roomData.awayTeamLogo || notificationData.awayTeamLogo }
        } : undefined;

        const matchTitle = roomData ? `${roomData.homeTeamShortCode} V/s ${roomData.awayTeamShortCode}` : '';

        return {
          screen: 'GameRoomRedirectScreen',
          params: {
            matchId: notificationData.matchId,
            matchTitle,
            teamA,
            teamB
          }
        };

      case NotificationType.NEW_FOLLOWER:
        return {
          screen: 'OtherUserProfileDetail',
          params: { userId: notificationData.followerId || notificationData.userId }
        };

      case NotificationType.POST_LIKE:
      case NotificationType.POST_COMMENT:
      case NotificationType.MESSAGE_REPLY:
      case NotificationType.TAG_APPROVED:
      case NotificationType.TAG_REJECTED:
      case NotificationType.POST_REPORT_SUBMITTED:
      case NotificationType.POST_REPORTED:
      case NotificationType.MOST_ENGAGED_POST:
        return {
          screen: 'PostDetailScreen',
          params: { postId: notificationData.postId }
        };

      case NotificationType.POST_STREAK:
      case NotificationType.BADGE_EARNED:
      case NotificationType.STREAK_REMINDER:
      case NotificationType.FIRST_SHOUT_STREAK:
      case NotificationType.ADMIN_BROADCAST:
        return {
          screen: 'ProfileDetailScreen',
          params: {}
        };

      case NotificationType.WELCOME_NOTIFICATION:
        return {
          screen: 'SettingScreen',
        };

      default:
        console.log('ℹ️ Unknown notification type:', type || 'none', '- Falling back to NotificationScreen');
        return {
          screen: 'NotificationScreen',
        };
    }
  } catch (error) {
    console.error('❌ Error processing notification navigation:', error);
    return null;
  }
};


export const useSharePost = () => {
  const [sharePostMutation] = useSharePostMutation();
  const sharePost = async (postId: string, postCaption: string) => {
    console.log("postId", postId);
    console.log("postCaption", postCaption);

    console.log("hereeee2");
    try {
      if (!postId) {
        console.log('sharePost: postId missing');
        return;
      }

      const postUrl = `${DEEP_LINK_URL}post/${postId}`;

      const message = postCaption
        ? `Check out this post: ${postCaption.substring(0, 100)}${postCaption.length > 100 ? '...' : ''
        }\n\nView it here: ${postUrl}`
        : `Check out this amazing post!\n\nView it here: ${postUrl}`;

      const result = await ShareModal.open({
        title: 'Share post',
        message,
        failOnCancel: false,
      });

      if (result?.success) {
        await sharePostMutation(postId).unwrap()
      }
    } catch (err: any) {
      if (err?.message !== 'User did not share') {
        console.log('Error sharing post ----->', err);
      }
    }
  };

  return { sharePost };
};

export const useShareReferral = () => {

  const shareReferral = async (referralCode: string) => {
    try {
      const shareUrl = `${DEEP_LINK_URL}ref?code=${referralCode}`;
      const message = `Join Fanith with my referral code: ${referralCode}\n\nJoin here: ${shareUrl}`;
      const result = await ShareModal.open({
        title: 'Share post',
        message,
        failOnCancel: false,
      });
    } catch (err: any) {
      console.log('Error sharing post ----->', err);
    }
  }
  return { shareReferral };

};

export const useShareLiveChat = () => {
  const shareLiveChat = async (matchId: string, team: string, supportedTeamId: string, teamAName?: string, teamBName?: string) => {
    try {
      const shareUrl = `${DEEP_LINK_URL}room/${matchId}`;
      const message = teamAName && teamBName
        ? `join live match of ${teamAName} vs ${teamBName} with me in Fanith\n\nView it here: ${shareUrl}`
        : `join live match with me in Fanith\n\nView it here: ${shareUrl}`;

      const result = await ShareModal.open({
        title: 'Share Live Chat',
        message,
        failOnCancel: false,
      });
    } catch (err: any) {
      if (err?.message !== 'User did not share') {
        console.log('Error sharing live chat ----->', err);
      }
    }
  };

  return { shareLiveChat };
};

const INSTALL_DATE_KEY = 'META_INSTALL_DATE';
const D1_LOGGED_KEY = 'META_D1_LOGGED';
const D7_LOGGED_KEY = 'META_D7_LOGGED';

export const checkRetentionEvents = async () => {
  const now = Date.now();
  const installDate = await AsyncStorage.getItem(INSTALL_DATE_KEY);

  if (!installDate) {
    await AsyncStorage.setItem(INSTALL_DATE_KEY, now.toString());
    return;
  }

  const installTimestamp = parseInt(installDate, 10);
  const daysSinceInstall = (now - installTimestamp) / (1000 * 60 * 60 * 24);

  const d1Logged = await AsyncStorage.getItem(D1_LOGGED_KEY);
  if (!d1Logged && daysSinceInstall >= 1 && daysSinceInstall < 2) {
    MetaEvents.logD1Retention();
    await AsyncStorage.setItem(D1_LOGGED_KEY, 'true');
  }

  const d7Logged = await AsyncStorage.getItem(D7_LOGGED_KEY);
  if (!d7Logged && daysSinceInstall >= 7 && daysSinceInstall < 8) {
    MetaEvents.logD7Retention();
    await AsyncStorage.setItem(D7_LOGGED_KEY, 'true');
  }
};