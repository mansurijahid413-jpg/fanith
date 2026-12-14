import { createApi, fetchBaseQuery, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { BASE_URL } from '../config';
import type { RootState } from '@/store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';

/** Prefix for RTK Query offline response cache */
const RTK_CACHE_PREFIX = '@rtk_offline:';

/** How long RTK-level cache entries stay valid (ms) — 10 minutes */
const RTK_CACHE_TTL_MS = 10 * 60 * 1000;

/** Build a deterministic storage key from the request args */
function buildCacheKey(args: any, scope: string): string {
  try {
    const str = typeof args === 'string' ? args : JSON.stringify(args);
    return `${RTK_CACHE_PREFIX}${scope}:${str}`;
  } catch {
    return `${RTK_CACHE_PREFIX}${scope}:unknown`;
  }
}

const getRequestUrl = (args: unknown): string => {
  if (typeof args === 'string') {
    return args;
  }

  if (args && typeof args === 'object' && 'url' in args) {
    const url = (args as { url?: unknown }).url;
    return typeof url === 'string' ? url : '';
  }

  return '';
};

const isPredictionChallengeRequest = (args: unknown): boolean => {
  const requestUrl = getRequestUrl(args);
  const isChallengePath =
    /(^|\/)match-predictions\/challenges\//.test(requestUrl) ||
    /(^|\/)match-predictions\/[^/]+\/challenge$/.test(requestUrl);
  const body =
    args && typeof args === 'object' && 'body' in args
      ? (args as { body?: unknown }).body
      : undefined;
  const includesChallengeCode = Boolean(
    body && typeof body === 'object' && 'challengeCode' in body,
  );

  return isChallengePath || includesChallengeCode;
};

/**
 * Enhanced base query with offline-first caching:
 *
 * ONLINE  → fetch from network → persist response to AsyncStorage → return data
 * OFFLINE → return last cached AsyncStorage response (stale-while-revalidate)
 *
 * This sits below RTK Query's in-memory cache, providing persistence across
 * app restarts so screens always have data when the device is offline.
 */
const rawBaseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
  prepareHeaders: (headers, { endpoint, getState }) => {
    if (endpoint === 'sendMobileOtp' || endpoint === 'guestOnboarding') {
      headers.delete('authorization');
      return headers;
    }

    const session = (getState() as RootState).AuthManager;
    const guestUpgrade = endpoint === 'verifyMobileOtp' ||
      endpoint === 'googleSignIn' || endpoint === 'appleSignIn';
    const token = guestUpgrade
      ? (session.isGuest ? session.token : null)
      : session.token;
    headers.delete('authorization');
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

const baseQueryWithOfflineCache: typeof rawBaseQuery = async (args, api, extraOptions) => {
  const requestUrl = getRequestUrl(args);
  const isAuthRequest = /^\/?auth\//.test(requestUrl);
  const session = (api.getState() as RootState).AuthManager;
  const requestToken = session.token;
  const scope = requestToken && session.user?.id
    ? `${session.isGuest ? 'guest' : 'member'}:${session.user.id}`
    : 'anonymous';
  const isSensitiveChallengeRequest = isPredictionChallengeRequest(args);
  const canCache = !isAuthRequest && !isSensitiveChallengeRequest;
  const cacheKey = canCache ? buildCacheKey(args, scope) : '';

  // Check network state
  const netState = await NetInfo.fetch();
  const isOnline = netState.isConnected && netState.isInternetReachable !== false;

  if (!isOnline) {
    if (!canCache) {
      return {
        error: {
          status: 'CUSTOM_ERROR',
          error: isAuthRequest
            ? 'Connect to the internet to continue.'
            : 'An internet connection is required to load this challenge.',
        } as FetchBaseQueryError,
      };
    }

    // --- OFFLINE PATH: serve from AsyncStorage cache ---
    try {
      const raw = await AsyncStorage.getItem(cacheKey);
      if (raw) {
        const { data, expiresAt } = JSON.parse(raw);
        const isExpired = Date.now() > expiresAt;
        if (__DEV__) {
          console.debug('[OfflineCache] cache_hit', { isExpired, endpoint: api.endpoint });
        }
        // Return cached data — RTK Query treats this as a successful response
        return { data };
      }
    } catch (err) {
      console.warn('[OfflineCache] Failed to read RTK cache:', err);
    }

    // No cache at all offline
    return {
      error: {
        status: 'CUSTOM_ERROR',
        error: 'No internet connection and no cached data available.',
      } as FetchBaseQueryError,
    };
  }

  // --- ONLINE PATH: fetch from network ---
  const startTime = Date.now();
  const result = await rawBaseQuery(args, api, extraOptions);
  const duration = Date.now() - startTime;
  if (__DEV__) {
    console.debug('[Api] request_completed', {
      endpoint: isSensitiveChallengeRequest
        ? 'match-predictions/challenges/[redacted]'
        : api.endpoint,
      duration,
      status: result.error?.status ?? 'success',
    });
  }
  const currentToken = (api.getState() as RootState).AuthManager.token;
  const sessionChanged = requestToken !== currentToken;
  if (
    !isAuthRequest && requestToken && !sessionChanged &&
    result?.error &&
    result.error.status === 401 &&
    ((result.error.data as any)?.message === 'Session has been logged out' ||
      (result.error.data as any)?.message === 'User no longer exists')
  ) {
    const { logoutUser } = require('../../utils/logout.utils');
    logoutUser(api.dispatch as any);
  }

  // Persist a successful response to AsyncStorage
  if (result.data && !result.error && canCache && !sessionChanged) {
    try {
      const payload = {
        data: result.data,
        storedAt: Date.now(),
        expiresAt: Date.now() + RTK_CACHE_TTL_MS,
      };
      await AsyncStorage.setItem(cacheKey, JSON.stringify(payload));
    } catch (err) {
      console.warn('[OfflineCache] Failed to persist RTK cache:', err);
    }
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithOfflineCache,
  endpoints: () => ({}),
  refetchOnMountOrArgChange: true,
  refetchOnReconnect: true,
  tagTypes: [
    'Posts',
    'Comments',
    'User',
    'PlayerDetail',
    'TeamDetail',
    'Notifications',
    'NotificationCount',
    'Leaderboard',
    'Matches',
    'MatchPredictions',
  ],
});
