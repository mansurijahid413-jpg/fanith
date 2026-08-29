import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppDispatch } from '../store';
import { resetUser } from '../store/AuthSlice';
import { baseApi } from '../service/rtkQuery/baseApi';
import { disconnectSocket } from '../service/socket/socketService';
import { navigateAndSimpleReset } from './navigation.utils';
import { ASYNC_KEYS } from './content.utils';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { authEndpoints } from '../service/rtkQuery/endpoints/authEndpoints';
import { clearPredictionChallenges } from '../store/ConfigSlice';
import { clearStoredPredictionChallenges } from './predictionChallenge.utils';

/** Prefix used by our offline cache — must match baseApi.tsx */
const RTK_CACHE_PREFIX = '@rtk_offline:';
/** Prefix used by useOfflineCache hook — must match useOfflineCache.ts */
const SCREEN_CACHE_PREFIX = '@offline_cache:';

/**
 * Clears ALL offline cache entries (both RTK-level and screen-level) from AsyncStorage.
 * Call this on logout so stale authenticated data never leaks to the next user.
 */
async function clearAllOfflineCaches(): Promise<void> {
    try {
        const allKeys = await AsyncStorage.getAllKeys();
        const cacheKeys = allKeys.filter(
            k => k.startsWith(RTK_CACHE_PREFIX) || k.startsWith(SCREEN_CACHE_PREFIX),
        );
        if (cacheKeys.length > 0) {
            await AsyncStorage.multiRemove(cacheKeys);
            console.log(`[Logout] Cleared ${cacheKeys.length} offline cache entries.`);
        }
    } catch (err) {
        console.warn('[Logout] Failed to clear offline caches:', err);
    }
}

/**
 * Centralized, production-ready logout utility.
 *
 * Order of operations (important):
 *  0. Call logout API (best effort)
 *  1. Disconnect socket immediately (stops new events)
 *  2. Reset Redux auth state (marks user as logged out in memory)
 *  3. Clear the access token from AsyncStorage (prevents re-auth on next launch)
 *  4. Clear all offline cache entries (prevents stale data leaking to next user)
 *  5. Reset RTK Query API state (cancels subscriptions, clears in-memory cache)
 *  6. Sign out of Google (best effort, non-blocking)
 *  7. Navigate to AuthStack (last step so everything is cleaned up first)
 */
export async function logoutUser(dispatch: AppDispatch): Promise<void> {
    try {
        // 0. Call logout API (best effort, don't block if it fails)
        try {
            await dispatch(authEndpoints.endpoints.logout.initiate()).unwrap();
        } catch (apiError) {
            console.warn('[Logout] API call failed, continuing with local cleanup:', apiError);
        }

        // 1. Stop socket connection immediately
        disconnectSocket();

        // 2. Reset Redux auth state
        dispatch(resetUser());

        // 3. Clear token from AsyncStorage
        await AsyncStorage.removeItem(ASYNC_KEYS.ACCESS_TOKEN);
        await clearStoredPredictionChallenges();
        dispatch(clearPredictionChallenges());

        // 4. Clear all offline caches (both RTK and screen-level)
        await clearAllOfflineCaches();

        // 5. Reset RTK Query in-memory cache (do AFTER clearing token so
        //    any triggered refetches instantly fail auth and don't repopulate cache)
        dispatch(baseApi.util.resetApiState());

        // 6. Sign out of Google (best-effort — never block navigation on this)
        GoogleSignin.revokeAccess().catch(() => { });
        GoogleSignin.signOut().catch(() => { });

        // 7. Navigate to AuthStack
        navigateAndSimpleReset('AuthStack');
    } catch (error) {
        console.error('[Logout] Error during logout:', error);
        // Even if something fails, force-navigate to auth screen
        navigateAndSimpleReset('AuthStack');
    }
}
