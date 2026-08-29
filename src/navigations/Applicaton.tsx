import React, { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import { TRootStack } from '../interface/navigation.type';
import {
  navigateAndSimpleReset,
  navigationRef,
} from '../utils/navigation.utils';
import SplashScreen from '../screens/splash/SplashScreen';
import AuthStack from './AuthStack';
import MainStack from './MainStack';
import { getAsyncStorage, setAsyncStorage } from '../utils/helper.utils';
import { ASYNC_KEYS } from '../utils/content.utils';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import Loading from '@/components/layout/Loading';
import { useGetUserQuery, useGuestOnboardingMutation } from '@/service/rtkQuery/endpoints/authEndpoints';
import { skipToken } from '@reduxjs/toolkit/query/react';
import { updateUser, setGuest, setUserData } from '@/store/AuthSlice';
import { processPendingNotification, getNotificationPermissionStatus, getFCMToken } from '@/utils/notificationSrevice';
import { trackEvent, trackScreen, routeToScreenName } from '@/utils/analytics';
import { getUniqueId, getModel } from 'react-native-device-info';
import {
  setJoinedPredictionChallenges,
  setPendingPredictionChallenge,
} from '@/store/ConfigSlice';
import {
  loadPredictionChallenges,
  updateStoredPredictionChallenges,
} from '@/utils/predictionChallenge.utils';

const RootNavigator = createNativeStackNavigator<TRootStack>();

export default function Application() {
  const dispatch = useDispatch();
  const [navReady, setNavReady] = React.useState(false);
  const routeNameRef = React.useRef<string | undefined>(undefined);
  const {
    isLoading,
    pendingPredictionChallenge,
  } = useSelector((state: RootState) => state.ConfigManager);
  const { user, isGuest, token: reduxToken } = useSelector((state: RootState) => state.AuthManager);
  const userId = user?.id;
  const userOnboardingStep = user?.onboardingStep;
  const [isChallengeStateHydrated, setIsChallengeStateHydrated] = React.useState(false);

  // Ensure we fetch user data if we have a token but no user object, or always to refresh session
  const shouldFetchUser = !!reduxToken && !isGuest;
  const { data, isLoading: isLoadingUser } = useGetUserQuery(
    shouldFetchUser ? {} : skipToken
  );
  const [guestSignIn] = useGuestOnboardingMutation();
  const navigationHandledRef = useRef(false);
  const lastOnboardingStepRef = useRef<number | undefined>(user?.onboardingStep);
  const lastTokenRef = useRef<string | null | undefined>(reduxToken);
  const lastChallengeCodeRef = useRef<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    loadPredictionChallenges()
      .then(state => {
        if (!isMounted) {
          return;
        }
        dispatch(setPendingPredictionChallenge(state.pendingPredictionChallenge));
        dispatch(setJoinedPredictionChallenges(state.joinedPredictionChallenges));
      })
      .finally(() => {
        if (isMounted) {
          setIsChallengeStateHydrated(true);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [dispatch]);

  // Update user data when fetched
  useEffect(() => {
    if (data?.data) {
      const prevStep = userOnboardingStep;
      dispatch(updateUser(data.data));
      // Only reset navigation flag if onboarding step changed or we don't have a user yet
      if (prevStep !== data.data.onboardingStep || !userId) {
        navigationHandledRef.current = false;
      }
    }
  }, [data, dispatch, userId, userOnboardingStep]);

  useEffect(() => {
    const handleNavigation = async () => {
      if (!isChallengeStateHydrated) {
        return;
      }

      // If a deep link is being handled by App.tsx, skip the default navigation
      // to avoid resetting the stack to the home screen.
      if ((globalThis as any).__isDeepLinkHandling) {
        console.log('📍 Deep link handling detected, skipping default navigation');
        navigationHandledRef.current = true;
        return;
      }

      // Check if navigation is ready
      // if (!navReady || !navigationRef.isReady()) {
      //   console.log('⏳ Navigation not ready yet...');
      //   return;
      // }

      const token = reduxToken || await getAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN);
      const challengeCode = pendingPredictionChallenge?.challengeCode;
      const clearPendingChallenge = async () => {
        if (!challengeCode) {
          return;
        }

        lastChallengeCodeRef.current = challengeCode;
        dispatch(setPendingPredictionChallenge(null));
        try {
          await updateStoredPredictionChallenges(current => ({
            ...current,
            pendingPredictionChallenge: null,
          }));
        } catch {
          if (__DEV__) {
            console.warn('[Application] prediction_challenge_pending_clear_failed');
          }
        }
      };
      const navigateToMain = () => {
        navigateAndSimpleReset('MainStack');
        if (!challengeCode) {
          return;
        }

        setTimeout(() => {
          navigationRef.navigate('MainStack', {
            screen: 'PredictionScreen',
            params: { challengeCode },
          } as never);
        }, 0);
      };

      // If we are waiting for user data but have a token, don't navigate yet
      if (token && (isLoadingUser || !user || !user.id) && !isGuest) {
        return;
      }

      if (!token && !isGuest) {
        if (!navigationHandledRef.current) {
          navigationHandledRef.current = true;

          // Auto-login as guest for "Guest First Flow"
          try {
            const hasPermission = await getNotificationPermissionStatus();
            const fcmToken = hasPermission ? await getFCMToken() : null;
            const deviceId = await getUniqueId();
            const deviceModel = getModel();

            const payload: any = {
              platform: Platform.OS,
              deviceId,
              deviceModel,
              ...(challengeCode ? { challengeCode } : {}),
            };
            if (fcmToken) {
              payload.fcmToken = fcmToken;
            }

            const res = await guestSignIn(payload).unwrap();

            if (res?.success && res?.data) {
              dispatch(setUserData(res?.data));
              await setAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN, res?.data?.accessToken);
              dispatch(setGuest(true));
              trackEvent('auth_guest_auto_login_event');
              await clearPendingChallenge();
              navigateToMain();
            } else {
              navigateAndSimpleReset('AuthStack');
            }
          } catch {
            if (__DEV__) {
              console.warn('[Application] guest_auto_login_failed');
            }
            navigateAndSimpleReset('AuthStack');
          }
        }
        return;
      }

      // Mark navigation as handled before navigating
      navigationHandledRef.current = true;
      lastOnboardingStepRef.current = user?.onboardingStep; // Update with current user's onboarding step
      lastTokenRef.current = reduxToken;
      if (challengeCode) {
        await clearPendingChallenge();
      }

      if (isGuest) {
        navigateToMain();
        return;
      }

      // NOTE: Backend now auto-generates username — SetUsernameScreen redirect is disabled.
      // To re-enable this flow, uncomment the block below:
      // if (!user?.username || user?.username.trim() === '') {
      //   navigateAndSimpleReset('AuthStack');
      //   InteractionManager.runAfterInteractions(() => {
      //     navigationRef.current?.navigate('AuthStack', {
      //       screen: 'SetUsernameScreen',
      //     } as never);
      //   });
      // } else if (currentOnboardingStep === 0) {
      //   navigateAndSimpleReset('AuthStack');
      //   InteractionManager.runAfterInteractions(() => {
      //     navigationRef.current?.navigate('AuthStack', {
      //       screen: 'UpdateProfilePhotoScreen',
      //     } as never);
      //   });
      // } else if (currentOnboardingStep === 1) {
      //   navigateAndSimpleReset('AuthStack');
      //   InteractionManager.runAfterInteractions(() => {
      //     navigationRef.current?.navigate('AuthStack', {
      //       screen: 'TeamSelectionScreen',
      //     } as never);
      //   });
      // } else {
      //   navigateAndSimpleReset('MainStack');
      // }

      navigateToMain();
    };
    const hasNewPendingChallenge = Boolean(
      pendingPredictionChallenge?.challengeCode &&
        pendingPredictionChallenge.challengeCode !== lastChallengeCodeRef.current,
    );
    if (
      !navigationHandledRef.current ||
      lastOnboardingStepRef.current !== user?.onboardingStep ||
      lastTokenRef.current !== reduxToken ||
      hasNewPendingChallenge
    ) {
      handleNavigation();
    }
  }, [
    user,
    isLoadingUser,
    isGuest,
    reduxToken,
    navReady,
    isChallengeStateHydrated,
    pendingPredictionChallenge,
    dispatch,
    guestSignIn,
  ]);

  useEffect(() => {
    if (navReady) {
      processPendingNotification();
    }
  }, [navReady]);


  return (
    <>
      {isLoading && <Loading />}
      <NavigationContainer
        ref={navigationRef}
        onReady={() => {
          console.log('✅ Navigation Container is ready');
          setNavReady(true);
          const routeName = navigationRef.getCurrentRoute()?.name;
          routeNameRef.current = routeName;
          if (routeName) {
            // trackScreen fires to both Firebase Analytics & Clarity
            trackScreen(routeToScreenName(routeName));
          }
        }}
        onStateChange={async () => {
          const previousRouteName = routeNameRef.current;
          const currentRouteName = navigationRef.getCurrentRoute()?.name;

          if (previousRouteName !== currentRouteName && currentRouteName) {
            // Automatic screen tracking on every navigation event
            await trackScreen(routeToScreenName(currentRouteName));
          }
          routeNameRef.current = currentRouteName;
        }}
      >
        <RootNavigator.Navigator screenOptions={{ headerShown: false }}>
          <RootNavigator.Screen component={SplashScreen} name="SplashScreen" />
          <RootNavigator.Screen component={AuthStack} name="AuthStack" />
          <RootNavigator.Screen component={MainStack} name="MainStack" />
        </RootNavigator.Navigator>
      </NavigationContainer>
    </>
  );
}
