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

const RootNavigator = createNativeStackNavigator<TRootStack>();

export default function Application() {
  const dispatch = useDispatch();
  const { isLoading } = useSelector((state: RootState) => state.ConfigSlice);
  const { user , isGuest } = useSelector((state: RootState) => state.AuthManager);

  console.log('isGuest------>', isGuest);
  
  
  const shouldFetchUser = (!user || !user.id) && !isGuest;
  const { data, isLoading: isLoadingUser } = useGetUserQuery(
    shouldFetchUser ? {} : skipToken
  );

  const navigationHandledRef = useRef(false);
  const lastOnboardingStepRef = useRef<number | undefined>(user?.onboardingStep);

  // Update user data when fetched
  useEffect(() => {
    if (data?.data) {
      dispatch(updateUser(data.data));
      navigationHandledRef.current = false;
    }
  }, [data, dispatch]);

  useEffect(() => {
    if (isLoadingUser || !user || !user.id) {
      return;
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
    const currentOnboardingStep = user.onboardingStep;
    if (
      navigationHandledRef.current &&
      lastOnboardingStepRef.current === currentOnboardingStep
    ) {
      return;
    }

    const handleNavigation = async () => {
      const token = await getAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN);
      if (!token) {
        navigationHandledRef.current = true;
        navigateAndSimpleReset('AuthStack');
        return;
      }

      // Mark navigation as handled before navigating
      navigationHandledRef.current = true;
      lastOnboardingStepRef.current = currentOnboardingStep;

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
  }, [user, isLoadingUser, isGuest]);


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
