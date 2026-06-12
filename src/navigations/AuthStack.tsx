import React, { useCallback } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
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
import { FirebaseAnalytics } from '@/utils/firebaseAnalytics';

const AuthNavigator = createNativeStackNavigator<TAuthStack>();

export default function AuthStack() {
  // Automatically log every auth screen view to Firebase Analytics
  const handleScreenFocus = useCallback((screenName: string) => {
    FirebaseAnalytics.logScreenView(screenName, `AuthStack/${screenName}`);
  }, []);

  const screenListeners = useCallback(
    ({ route }: any) => ({
      focus: () => handleScreenFocus(route.name),
    }),
    [handleScreenFocus],
  );

  return (
    <AuthNavigator.Navigator
      screenOptions={{ headerShown: false }}
      screenListeners={screenListeners}
    >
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
