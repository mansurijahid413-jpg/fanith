import React, { useCallback } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { TAuthStack } from '@/interface/navigation.type';
import MainAuthScreen from '@/screens/auth/MainAuthScreen';
import VerifyMobileOtpScreen from '@/screens/auth/VerifyMobileOtpScreen';
import CmsScreen from '@/screens/main/CmsScreen';
import { FirebaseAnalytics } from '@/utils/firebaseAnalytics';

const AuthNavigator = createNativeStackNavigator<TAuthStack>();

export default function AuthStack() {
  const screenListeners = useCallback(({ route }: { route: { name: string } }) => ({
    focus: () => void FirebaseAnalytics.logScreenView(route.name, `AuthStack/${route.name}`),
  }), []);

  return (
    <AuthNavigator.Navigator
      initialRouteName="MainAuthScreen"
      screenOptions={{ headerShown: false }}
      screenListeners={screenListeners}
    >
      <AuthNavigator.Screen component={MainAuthScreen} name="MainAuthScreen" />
      <AuthNavigator.Screen component={VerifyMobileOtpScreen} name="VerifyMobileOtpScreen" />
      <AuthNavigator.Screen component={CmsScreen} name="CmsScreen" />
    </AuthNavigator.Navigator>
  );
}
