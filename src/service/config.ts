// const IS_PROD = !__DEV__;
const IS_PROD = false

export const BASE_URL = IS_PROD
  ? 'https://live.fanith.com/api/v1/'
  : 'https://dev.fanith.com/api/v1/';

export const DEEP_LINK_URL = IS_PROD
  ? 'https://live.fanith.com/'
  : 'https://dev.fanith.com/';


// export const BASE_URL = IS_PROD
//   ? 'https://live.fanith.com/api/v1/'
//   : 'https://47xd5c27-4000.inc1.devtunnels.ms/api/v1/';

// console.log("BASE_URL------->", BASE_URL)

// export const DEEP_LINK_URL = IS_PROD
//   ? 'https://live.fanith.com/'
//   : 'https://47xd5c27-4000.inc1.devtunnels.ms/';


export const ENDPOINTS = {
  auth: {
    USER: 'user/profile',
    REGISTER: 'auth/register',
    VERIFY_OTP: 'auth/verify-otp',
    VERIFY_USERNAME: 'auth/verify-username-otp',
    VERIFY_PASSWORD: 'auth/verify-reset-otp',
    CONFIRM_PASSWORD: 'auth/set-password',
    LOGIN: 'auth/login',
    SEND_LOGIN_OTP: 'auth/send-login-otp',
    VERIFY_LOGIN_OTP: 'auth/verify-login-otp',
    SEND_MOBILE_OTP: 'auth/mobile/send-otp',
    VERIFY_MOBILE_OTP: 'auth/mobile/verify-otp',
    UPDATE_PROFILE_PHOTO: (id: string | any) => `users/${id}/profile-photo`,
    GET_PROFILE_PHOTO_PRESIGNED: (id: string) => `users/${id}/profile-photo/presigned-url`,
    CONFIRM_PROFILE_PHOTO: (id: string) => `users/${id}/profile-photo/confirm`,
    UPDATE_COVER_PHOTO: (id: string) => `users/${id}/cover-photo`,
    GET_COVER_PHOTO_PRESIGNED: (id: string) => `users/${id}/cover-photo/presigned-url`,
    CONFIRM_COVER_PHOTO: (id: string) => `users/${id}/cover-photo/confirm`,
    FORGOT_PASSWORD: 'auth/forgot-password',
    FORGOT_USERNAME: 'auth/forgot-username',
    RESET_PASSWORD: 'auth/reset-password',
    GUEST_ONBOARDING: 'auth/guest',
    GOOGLE_SIGNIN: 'auth/google-signin',
    APPLE_SIGNIN: 'auth/apple-signin',
    GET_TEAMS: 'sports/seasons/1624',
    ME: 'users/me',
    SELECT_TEAM: (id: string) => `users/${id}/preferred-teams`,
    GET_SELECTED_TEAM: (id: string) => `users/${id}/preferred-teams`,
    SKIP_STEP: 'users/skip-onboarding',
    UPDATE_USER: (id: string) => `users/${id}`,
    UPDATE_COVER_PHOTO_OLD: (id: string) => `users/${id}/cover-photo`,
    SEND_CONTACT_OTP: 'users/send-contact-otp',
    VERIFY_CONTACT_OTP: 'users/verify-contact-otp',
    SELECT_PLAYERS: (id: string) => `users/${id}/preferred-players`,
    GET_SELECTED_PLAYERS: (id: string) => `users/${id}/preferred-players`,
    GET_LEAGUES: 'users/leagues',
    GET_LEAGUE_TEAMS: (leagueId: string) => `users/leagues/${leagueId}/teams`,
    GET_INTERNATIONAL_TEAMS: 'users/default-league/teams',
    GET_PHASE_RANKINGS: (leagueId: string) => `users/leagues/${leagueId}/rankings`,
    CHANGE_PASSWORD: 'users/reset-password',
    SET_USERNAME: 'users/set-username',
    SUGGEST_USERNAME: 'auth/suggest-username',
    LOGOUT: 'auth/logout',
  },
  matches: {
    LIVE_MATCHES: 'sports/matches/live',
    UPCOMING_MATCHES: (id: string) => `sports/leagues/${id}/matches/upcoming`,
    // TEAM_PEDIA_STANDINGS: (seasonId: string) => `sports/seasons/${seasonId}/standings`,
    TEAM_PEDIA_STANDINGS: (seasonId: string) => `sports/leagues/${seasonId}/standings`,

    ALL_MATCHES: 'rooms',
    GET_MATCH_BY_ID: (roomId: string) => `rooms?roomId=${roomId}`,
  },
  gameRoom: {
    GET_ROOM_INFO: (matchId: string) => `rooms/match/${matchId}`,
    GET_ROOM_SCORECARD: (roomId: string) => `rooms/${encodeURIComponent(roomId)}/scorecard`,
    GET_ROOM_SQUAD: (roomId: string) => `rooms/${encodeURIComponent(roomId)}/squad`,
    GET_ROOM_TRIBE: (roomId: string, teamId: string) => `rooms/${encodeURIComponent(roomId)}/tribe/${encodeURIComponent(teamId)}`,
    JOIN_ROOM: (roomId: string) => `rooms/${roomId}/join`,
    GET_MESSAGES: (roomId: string) => `rooms/${roomId}/messages`,
    GET_STICKERS: (roomId: string) => `rooms/${roomId}/stickers`,
    ALL_POLLS: (roomId: string) => `rooms/${roomId}/polls`,
    ALL_TRIVIA: (roomId: string) => `rooms/${roomId}/trivias`,
    OLD_GAME_ROOM_MESSAGES: (roomId: string) => `rooms/${roomId}/messages`,
    GAME_ROOM_STICKERS: 'stickers',
    STICKER_CATEGORIES: 'sticker-categories',
    GET_TAGS: 'rooms/event-tags/search',
    ROOM_REMINDER: (roomId: string) => `rooms/${roomId}/reminder`,
    GET_MESSAGE_REACTIONS: (messageId: string) => `rooms/messages/${messageId}/reactions`,
    GET_ROOM_COUPONS: (roomId: string) => `public/coupons/rooms/${roomId}`,
  },
  feedUpload: {
    GET_AND_UPDATE_PRESIGNED_URL: 'posts/upload/presigned-url',
    UPLOAD_POST_AND_MEME: 'posts/upload/confirm',
    UPLOAD_POST_AND_MEME_WITHOUT_IMAGE: 'posts',
    GET_FEED: 'posts/feed',
    LIKE_POST: (postId: string) => `posts/${postId}/like`,
    UNLIKE_POST: (postId: string) => `posts/${postId}/unlike`,
    COMMENT_POST: (postId: string) => `posts/${postId}/comments`,
    DELETE_POST: (postId: string) => `posts/${postId}`,
    GET_COMMENTS: (postId: string) => `posts/${postId}/comments`,
    GET_COMMENT_REPLIES: (commentId: string) => `posts/comments/${commentId}/replies`,
    VIEW_POST: 'posts/views/record',
    GET_USER_POSTS: `posts/feed`,
    FLAG_POST: (postId: string) => `posts/${postId}/flag`,
    VOTE_POLL: (postId: string) => `posts/${postId}/vote`,
    CREATE_POLL: 'posts/polls',
    CREATE_TRIVIA: 'posts/trivias',
    VOTE_TRIVIA: (postId: string) => `posts/${postId}/vote-trivia`,
    SHARE_POST: (postId: string) => `posts/${postId}/share`,
    COMMENT_UPLOAD_PRESIGNED_URL: (postId: string) => `posts/${postId}/comments/upload/presigned-url`,
    COMMENT_UPLOAD_CONFIRM: (postId: string) => `posts/${postId}/comments/upload/confirm`,
    UPDATE_COMMENT: (commentId: string) => `posts/comments/${commentId}`,
    DELETE_COMMENT: (commentId: string) => `posts/comments/${commentId}`,
    LIKE_COMMENT: (commentId: string) => `posts/comments/${commentId}/like`,
    GET_POST_LIKES: (postId: string) => `posts/${postId}/likes`,
  },
  user: {
    GET_OTHER_USER_PROFILE: (userId: string) => `users/${userId}`,
    FOLLOW_USER_UNFOLLOW_USER: (userId: string) => `follow/${userId}`,
    ACCEPT_FOLLOW_REQUEST: (userId: string) => `follow/requests/${userId}/accept`,
    REJECT_FOLLOW_REQUEST: (userId: string) => `follow/requests/${userId}/reject`,
    CANCEL_FOLLOW_REQUEST: (userId: string) => `follow/requests/${userId}`,
    GET_FOLLOWERS: (userId: string) => `follow/${userId}/followers`,
    GET_FOLLOWING: (userId: string) => `follow/${userId}/following`,
    GET_ALL_FOLLOWING: 'follow/following/all',
    GET_FOLLOW_REQUESTS: 'follow/requests/pending',
    GET_USER_BADGES: (category: string) => `stats/category/${category}`,
    GET_OTHER_USER_BADGES: (userId: string, category: string) => `stats/user/${userId}/category/${category}`,
    GET_LEADERBOARD_BY_CATEGORY: (category: string) => `stats/leaderboard/${category}`,
    GET_STREAK_INFO: '/streaks',
    RECOVER_LOST_STREAKS: '/streaks/recover',
    RECOVER_POST_STREAKS: '/streaks/post/recover',
    GET_POINTS_BREAKDOWN: (userId?: string) => `stats/fanith-points?userId=${userId}`,
    GET_TEAM_LEADERBOARD: 'stats/teams/leaderboard',
    GET_PLAYER_LEADERBOARD: 'players/leaderboard',
    GET_GAMEROOM_LEADERBOARD: (roomId: string) => `rooms/${roomId}/leaderboard`,
    OTHER_USER_STREAK_INFO: (userId: string) => `streaks/user/${userId}`,
    CATOGERY_POINT_BREAKDOWN: (category: string, userId: string) =>
      `stats/points-breakdown/${category}?userId=${userId}`,
    GET_NOTIFICATION: 'notifications',
    UNREAD_COUNT: 'notifications/unread-count',
    MARK_ALL_READ: 'notifications/mark-all-read',
    PATCH_NOTIFICATION_PREFERENCES: 'notifications/preferences',
    GET_WEEKLY_CHALLENGE: (category: string) => `challenges/active?category=${category}`,
    GET_PREDICTIONS_TODAY: 'streaks/predictions/today',
    BLOCK_USER: (userId: string) => `users/${userId}/block`,
    UNBLOCK_USER: (userId: string) => `users/${userId}/block`,
    ME_REWARDS: 'users/me/rewards',
  },
  chat: {
    GET_ALL_CONVERSATIONS: 'dm/conversations',
    GET_CONVERSATION_BY_ID: (conversationId: string) => `dm/conversations/${conversationId}`,
    GET_DM_MESSAGES: (roomId: string) => `dm/messages/${roomId}`,
    DELETE_DM_MESSAGE: (messageId: string) => `dm/messages/${messageId}`,
  },
  common: {
    GLOBAL_SEARCH: 'posts/search',
    GET_PLAYER_DETAIL: (playerId: string) => `players/${playerId}`,
    SEARCH_PLAYERS: 'players/search',
    GET_PLAYER_POSTS: (playerId: string) => `players/${playerId}/posts`,
    GET_TEAM_DETAIL: (teamId: string) => `teams/${teamId}`,
    SEARCH_TEAMS: 'teams/search',
    GET_TEAM_POSTS: (teamId: string) => `teams/${teamId}/posts`,
    GET_TEAM_CONTRIBUTORS: (teamId: string) => `teams/${teamId}/contributors`,
    GET_TEAM_POST_COUNTS: (teamId: string) => `teams/${teamId}/post-counts`,
    FOLLOW_ENTITY: 'follow/entity',
    UNFOLLOW_ENTITY: 'follow/entity',
    SEARCH_TAGGING: 'posts/tagging/search',
    GET_PLAYERS_STATES: (playerId: string) => `players/${playerId}/career-stats`,
    GET_INTERNATIONAL_TEAMS_RANKING: 'sports/rankings',
    TERMS_AND_CONDITIONS: 'public/policies/terms',
    PRIVACY_POLICY: 'public/policies/privacy',
  },
  points: {
    GET_POINT_LEADERBOARD: 'points/leaderboard',
    GET_NEAR_ME_POINT_LEADERBOARD: 'points/leaderboard/near-me',
  },
  matchPredictions: {
    UPCOMING: 'match-predictions/upcoming',
    PENDING: 'match-predictions/pending',
    RESULTS: 'match-predictions/results',
    SUBMIT: (setId: string) => `match-predictions/${setId}/submit`,
    CREATE_CHALLENGE: (setId: string) => `match-predictions/${setId}/challenge`,
    CHALLENGE_TARGET: (challengeCode: string) =>
      `match-predictions/challenges/${challengeCode}`,
    CHALLENGE_LEADERBOARD: (challengeCode: string) =>
      `match-predictions/challenges/${challengeCode}/leaderboard`,
  },
};

export enum LeaderboardPeriod {
  OVERALL = 'overall',
  TODAY = 'today',
}

export enum PointCategory {
  STREAKS = 'STREAKS',
  GENERAL_FEED = 'GENERAL_FEED',
  FAN_PEDIA = 'FAN_PEDIA',
}

export class LeaderboardQueryDto {
  period?: LeaderboardPeriod;
}

export const SOCKET_EVENTS_ENDPOINT = {
  gameRoom: {
    namespace: 'game-room'
  }
};
