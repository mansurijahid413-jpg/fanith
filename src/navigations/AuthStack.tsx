import React, { useEffect, useRef } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';
import notifee, { AndroidImportance } from '@notifee/react-native';
import { RootState } from '../store';
import { TAuthStack } from '../interface/navigation.type';
import InitialAuthScreen from '../screens/auth/InitialAuthScreen';
import SignUpScreen from '../screens/auth/SignUpScreen';
import VerifyOtpSCreen from '../screens/auth/VerifyOtpSCreen';
import SetPasswordScreen from '../screens/auth/SetPasswordScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import LoginWithOtpScreen from '../screens/auth/LoginWithOtpScreen';
import UpdateProfilePhotoScreen from '../screens/auth/UpdateProfilePhotoScreen';
import ForgotPassOrUserNameScreen from '@/screens/auth/ForgotPassOrUserNameScreen';
import MainAuthScreen from '@/screens/auth/MainAuthScreen';
import TeamSelectionScreen from '@/screens/CommonScreen/TeamSelectionScreen';
import SetUsernameScreen from '@/screens/auth/SetUsernameScreen';
import CmsScreen from '@/screens/main/CmsScreen';

const AuthNavigator = createNativeStackNavigator<TAuthStack>();

export default function AuthStack() {
  const { token, isGuest, user } = useSelector((state: RootState) => state.AuthManager);
  const prevTokenRef = useRef<string | null | undefined>(token);
  const isInitialMount = useRef(true);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    // Trigger notification when token changes from null/undefined to a valid token
    if (!prevTokenRef.current && token && !isGuest && user) {
      let isSignup = false;
      if (user?.createdAt) {
        const diffMs = Math.abs(new Date().getTime() - new Date(user.createdAt).getTime());
        if (diffMs < 5 * 60 * 1000) isSignup = true;
      } else if (user?.isOnboarded === false && user?.onboardingStep === 0) {
        isSignup = true;
      }

      if (isSignup) {
        const triggerWelcomeNotification = async () => {
          try {
            await notifee.displayNotification({
              title: 'Welcome!',
              body: 'You can customize your profile, add a photo, and set your favorite teams in Settings anytime.',
              android: {
                channelId: 'default',
                importance: AndroidImportance.HIGH,
              },
              data: {
                type: 'WELCOME_NOTIFICATION',
              },
            });
          } catch (error) {
            console.error('Failed to trigger welcome notification', error);
          }
        };

        triggerWelcomeNotification();
      }
    }
    
    prevTokenRef.current = token;
  }, [token, isGuest, user]);
  return (
    <AuthNavigator.Navigator screenOptions={{ headerShown: false }}>
      <AuthNavigator.Screen
        component={InitialAuthScreen}
        name="InitialAuthScreen"
      />
      <AuthNavigator.Screen component={MainAuthScreen} name="MainAuthScreen" />
      <AuthNavigator.Screen component={SignUpScreen} name="SignUpScreen" />
      <AuthNavigator.Screen
        component={VerifyOtpSCreen}
        name="VerifyOtpSCreen"
      />
      <AuthNavigator.Screen
        component={SetPasswordScreen}
        name="SetPasswordScreen"
      />
      <AuthNavigator.Screen component={LoginScreen} name="LoginScreen" />
      <AuthNavigator.Screen component={LoginWithOtpScreen} name="LoginWithOtp" />
      <AuthNavigator.Screen
        component={UpdateProfilePhotoScreen}
        name="UpdateProfilePhotoScreen"
      />
      <AuthNavigator.Screen
        component={ForgotPassOrUserNameScreen}
        name="ForgotPassOrUserNameScreen"
      />
      <AuthNavigator.Screen component={TeamSelectionScreen} name="TeamSelectionScreen" />
      <AuthNavigator.Screen component={SetUsernameScreen} name="SetUsernameScreen" />
      <AuthNavigator.Screen component={CmsScreen} name="CmsScreen" />
    </AuthNavigator.Navigator>
  );
}
