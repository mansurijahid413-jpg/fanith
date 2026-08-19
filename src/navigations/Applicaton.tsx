import React, { useEffect, useRef } from 'react';
import { InteractionManager, AppState, Platform } from 'react-native';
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
import { trackScreen, routeToScreenName, FirebaseAnalytics } from '@/utils/analytics';
import { getUniqueId, getModel } from 'react-native-device-info';

const RootNavigator = createNativeStackNavigator<TRootStack>();

export default function Application() {
  const dispatch = useDispatch();
  const [navReady, setNavReady] = React.useState(false);
  const routeNameRef = React.useRef<string | undefined>(undefined);
  const { isLoading } = useSelector((state: RootState) => state.ConfigManager);
  const { user, isGuest, token: reduxToken } = useSelector((state: RootState) => state.AuthManager);

  // Ensure we fetch user data if we have a token but no user object, or always to refresh session
  const shouldFetchUser = !!reduxToken && !isGuest;
  const { data, isLoading: isLoadingUser } = useGetUserQuery(
    shouldFetchUser ? {} : skipToken
  );
  const [guestSignIn, { isLoading: isGuestSigningIn }] = useGuestOnboardingMutation();
  const navigationHandledRef = useRef(false);
  const lastOnboardingStepRef = useRef<number | undefined>(user?.onboardingStep);
  const lastTokenRef = useRef<string | null | undefined>(reduxToken);

  // Update user data when fetched
  useEffect(() => {
    if (data?.data) {
      const prevStep = user?.onboardingStep;
      dispatch(updateUser(data.data));
      // Only reset navigation flag if onboarding step changed or we don't have a user yet
      if (prevStep !== data.data.onboardingStep || !user || !user.id) {
        navigationHandledRef.current = false;
      }
    }
  }, [data, dispatch]);

  useEffect(() => {
    const handleNavigation = async () => {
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
            };
            if (fcmToken) {
              payload.fcmToken = fcmToken;
            }

            console.log("Guest First Flow : ", payload);
            const res = await guestSignIn(payload).unwrap();
            console.log("res-------------res-------------res", res);

            if (res?.success && res?.data) {
              dispatch(setUserData(res?.data));
              await setAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN, res?.data?.accessToken);
              dispatch(setGuest(true));
              FirebaseAnalytics.logLogin('guest');
              FirebaseAnalytics.logGuestLogin();
              navigateAndSimpleReset('MainStack');
            } else {
              navigateAndSimpleReset('AuthStack');
            }
          } catch (error) {
            console.log('Guest auto-login error:', error);
            navigateAndSimpleReset('AuthStack');
          }
        }
        return;
      }

      // Mark navigation as handled before navigating
      navigationHandledRef.current = true;
      lastOnboardingStepRef.current = user?.onboardingStep; // Update with current user's onboarding step
      lastTokenRef.current = reduxToken;

      if (isGuest) {
        navigateAndSimpleReset('MainStack');
        return;
      }

      const currentOnboardingStep = user?.onboardingStep;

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

      navigateAndSimpleReset('MainStack');
    };
    if (!navigationHandledRef.current || lastOnboardingStepRef.current !== user?.onboardingStep || lastTokenRef.current !== reduxToken) {
      handleNavigation();
    }
  }, [user, isLoadingUser, isGuest, reduxToken, navReady]);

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
