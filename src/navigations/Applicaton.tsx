import React, { useEffect, useRef } from 'react';
import { InteractionManager } from 'react-native';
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
import { getAsyncStorage } from '../utils/helper.utils';
import { ASYNC_KEYS } from '../utils/content.utils';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import Loading from '@/components/layout/Loading';
import { useGetUserQuery } from '@/service/rtkQuery/endpoints/authEndpoints';
import { skipToken } from '@reduxjs/toolkit/query/react';
import { updateUser } from '@/store/AuthSlice';
import { processPendingNotification } from '@/utils/notificationSrevice';

const RootNavigator = createNativeStackNavigator<TRootStack>();

export default function Application() {
  const dispatch = useDispatch();
  const { isLoading } = useSelector((state: RootState) => state.ConfigSlice);
  const { user, isGuest, token: reduxToken } = useSelector((state: RootState) => state.AuthManager);

  console.log('isGuest------>', reduxToken);
  console.log('user------>', user);


  // const shouldFetchUser = reduxToken && (!user || !user.id) && !isGuest;
  const shouldFetchUser = reduxToken && !isGuest;
  const { data, isLoading: isLoadingUser } = useGetUserQuery(
    shouldFetchUser ? {} : skipToken
  );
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
    if (isLoadingUser || !user || !user.id) {
      // If we don't have a user but we HAVE a token, we might be waiting for useGetUserQuery
      // to populate the user data.
      if (reduxToken && !isGuest) {
        return;
      }

      // If we don't have a user and NO token/isGuest, we need to show AuthStack
      if (!reduxToken && !isGuest) {
        const handleAuthNav = async () => {
          const token = await getAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN);
          if (!token && !navigationHandledRef.current) {
            navigationHandledRef.current = true;
            navigateAndSimpleReset('AuthStack');
          }
        };
        handleAuthNav();
      }
      return;
    }

    // If token changed from null to something, or something to null, reset navigation handled flag
    if ((!lastTokenRef.current && reduxToken) || (lastTokenRef.current && !reduxToken)) {
      navigationHandledRef.current = false;
      lastTokenRef.current = reduxToken;
    }

    // If user is a guest, always navigate to MainStack (skip onboarding)
    if (isGuest) {
      if (!navigationHandledRef.current) {
        navigationHandledRef.current = true;
        navigateAndSimpleReset('MainStack');
      }
      return;
    }

    // Don't navigate if onboardingStep hasn't changed and we've already handled navigation
    const currentOnboardingStep = user?.onboardingStep;
    if (
      navigationHandledRef.current &&
      lastOnboardingStepRef.current === currentOnboardingStep &&
      lastTokenRef.current === reduxToken
    ) {
      return;
    }

    const handleNavigation = async () => {
      // If a deep link is being handled by App.tsx, skip the default navigation
      // to avoid resetting the stack to the home screen.
      if ((global as any).__isDeepLinkHandling) {
        console.log('📍 Deep link handling detected, skipping default navigation');
        navigationHandledRef.current = true;
        return;
      }

      const token = reduxToken || await getAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN);
      if (!token) {
        navigationHandledRef.current = true;
        navigateAndSimpleReset('AuthStack');
        return;
      }

      // Mark navigation as handled before navigating
      navigationHandledRef.current = true;
      lastOnboardingStepRef.current = currentOnboardingStep;
      lastTokenRef.current = reduxToken;

      if (currentOnboardingStep === 0) {
        navigateAndSimpleReset('AuthStack');
        // Use InteractionManager for smoother navigation after interactions complete
        InteractionManager.runAfterInteractions(() => {
          navigationRef.current?.navigate('AuthStack', {
            screen: 'UpdateProfilePhotoScreen',
          } as never);
        });
      } else if (currentOnboardingStep === 1) {
        navigateAndSimpleReset('AuthStack');
        InteractionManager.runAfterInteractions(() => {
          navigationRef.current?.navigate('AuthStack', {
            screen: 'TeamSelectionScreen',
          } as never);
        });
      } else {
        navigateAndSimpleReset('MainStack');
      }
    };

    handleNavigation();
  }, [user, isLoadingUser, isGuest, reduxToken]);

  // Process pending notifications after navigation is ready
  useEffect(() => {
    const timer = setTimeout(() => {
      processPendingNotification();
    }, 1000); // Small delay to ensure navigation is fully ready

    return () => clearTimeout(timer);
  }, []);


  return (
    <>
      {isLoading && <Loading />}
      <NavigationContainer ref={navigationRef}>
        <RootNavigator.Navigator screenOptions={{ headerShown: false }}>
          {/* <RootNavigator.Screen component={SplashScreen} name="SplashScreen" /> */}
          <RootNavigator.Screen component={AuthStack} name="AuthStack" />
          <RootNavigator.Screen component={MainStack} name="MainStack" />
        </RootNavigator.Navigator>
      </NavigationContainer>
    </>
  );
}
