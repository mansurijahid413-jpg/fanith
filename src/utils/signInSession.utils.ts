import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { getModel, getUniqueId } from 'react-native-device-info';
import { store } from '@/store';
import { setUserData } from '@/store/AuthSlice';
import { setReferralCode } from '@/store/ConfigSlice';
import { baseApi } from '@/service/rtkQuery/baseApi';
import { authEndpoints } from '@/service/rtkQuery/endpoints/authEndpoints';
import type { AuthResponse, AuthSession } from '@/service/rtkQuery/types/auth.type';
import { disconnectSocket } from '@/service/socket/socketService';
import { disconnectDMSocket } from '@/service/socket/dmSocketService';
import { getFCMToken, getNotificationPermissionStatus } from './notificationSrevice';
import { ASYNC_KEYS } from './content.utils';
import { setAsyncStorage } from './helper.utils';
import { navigateAndSimpleReset } from './navigation.utils';
import { FirebaseAnalytics } from './firebaseAnalytics';
import { MetaEvents } from './metaEvents';

let guestBootstrap: Promise<void> | undefined;
let committingSignIn = false;

export async function getOptionalPushToken() {
  return (await getNotificationPermissionStatus())
    ? (await getFCMToken()) ?? undefined
    : undefined;
}

export function waitForGuestBootstrap() {
  return guestBootstrap;
}

export function ensureGuestSession(challengeCode?: string): Promise<void> {
  if (committingSignIn || store.getState().AuthManager.token) return Promise.resolve();

  guestBootstrap ??= (async () => {
    const [deviceId, fcmToken] = await Promise.all([getUniqueId(), getOptionalPushToken()]);
    if (store.getState().AuthManager.token) return;

    const response = await store.dispatch(authEndpoints.endpoints.guestOnboarding.initiate({
      platform: Platform.OS,
      deviceId,
      deviceModel: getModel(),
      fcmToken,
      challengeCode,
    }, { track: false })).unwrap();

    if (!response.success || !response.data?.accessToken || !response.data.user?.id) {
      throw new Error('Could not start a guest session.');
    }
    if (store.getState().AuthManager.token) return;

    await setAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN, response.data.accessToken);
    store.dispatch(setUserData({ ...response.data, isGuest: true }));
    store.dispatch(baseApi.util.resetApiState());
  })().finally(() => {
    guestBootstrap = undefined;
  });

  return guestBootstrap;
}

export async function completeSignIn(
  response: AuthResponse<AuthSession>,
  method: 'phone' | 'google' | 'apple',
  isCurrent: () => boolean,
) {
  if (!response.success || !response.data?.accessToken || !response.data.user?.id) {
    throw new Error(response.message || 'Could not complete sign-in.');
  }
  committingSignIn = true;
  const { accessToken, isNewUser } = response.data;
  try {
    await waitForGuestBootstrap()?.catch(() => {});
    if (!isCurrent()) return;
    await setAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN, accessToken);
    disconnectSocket();
    disconnectDMSocket();
    store.dispatch(setUserData(response.data));
    store.dispatch(setReferralCode(null));
    store.dispatch(baseApi.util.resetApiState());
    navigateAndSimpleReset('MainStack');
  } finally {
    committingSignIn = false;
  }

  if (isNewUser) {
    void FirebaseAnalytics.logSignUp(method).catch(() => {});
    MetaEvents.logRegistration();
  } else {
    void FirebaseAnalytics.logLogin(method).catch(() => {});
  }
  if (__DEV__) {
    console.debug('[Auth] sign_in_completed', { method, isNewUser: Boolean(isNewUser) });
  }
}

export async function clearLegacyAuthCache() {
  const keys = await AsyncStorage.getAllKeys();
  const authKeys = keys.filter(key =>
    key.startsWith('@rtk_offline:') && /"url"\s*:\s*"\/?auth\//.test(key),
  );
  if (authKeys.length) await AsyncStorage.multiRemove(authKeys);
}
