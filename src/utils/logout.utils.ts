import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import type { AppDispatch } from '../store';
import { resetUser } from '../store/AuthSlice';
import { clearPredictionChallenges, setReferralCode } from '../store/ConfigSlice';
import { baseApi } from '../service/rtkQuery/baseApi';
import { authEndpoints } from '../service/rtkQuery/endpoints/authEndpoints';
import { disconnectSocket } from '../service/socket/socketService';
import { disconnectDMSocket } from '../service/socket/dmSocketService';
import { navigateAndSimpleReset } from './navigation.utils';
import { ASYNC_KEYS } from './content.utils';
import { clearStoredPredictionChallenges } from './predictionChallenge.utils';

let logoutInFlight: Promise<void> | undefined;

async function clearOfflineCaches() {
  const keys = await AsyncStorage.getAllKeys();
  const cacheKeys = keys.filter(key => key.startsWith('@rtk_offline:') || key.startsWith('@offline_cache:'));
  if (cacheKeys.length) await AsyncStorage.multiRemove(cacheKeys);
}

export function logoutUser(dispatch: AppDispatch): Promise<void> {
  logoutInFlight ??= (async () => {
    try {
      await dispatch(authEndpoints.endpoints.logout.initiate(undefined, { track: false })).unwrap();
    } catch {
      if (__DEV__) console.warn('[Auth] logout_request_failed');
    }

    disconnectSocket();
    disconnectDMSocket();
    const cleanup = await Promise.allSettled([
      AsyncStorage.removeItem(ASYNC_KEYS.ACCESS_TOKEN),
      clearStoredPredictionChallenges(),
      clearOfflineCaches(),
    ]);
    if (__DEV__ && cleanup.some(result => result.status === 'rejected')) {
      console.warn('[Auth] logout_storage_cleanup_failed');
    }
    dispatch(clearPredictionChallenges());
    dispatch(setReferralCode(null));
    dispatch(resetUser());
    dispatch(baseApi.util.resetApiState());
    navigateAndSimpleReset('MainStack');
    void GoogleSignin.signOut().catch(() => {});
  })().finally(() => {
    logoutInFlight = undefined;
  });

  return logoutInFlight;
}
