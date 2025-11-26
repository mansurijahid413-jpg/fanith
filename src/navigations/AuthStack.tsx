import { StyleSheet } from 'react-native';
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TAuthStack } from '../interface/navigation.type';
import InitialAuthScreen from '../screens/auth/InitialAuthScreen';
import MianAuthScreen from '../screens/auth/MianAuthScreen';
import SignUpScreen from '../screens/auth/SignUpScreen';
import VerifyOtpSCreen from '../screens/auth/VerifyOtpSCreen';
import SetPasswordScreen from '../screens/auth/SetPasswordScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import UpdateProfilePhotoScreen from '../screens/auth/UpdateProfilePhotoScreen';
import ForgotPassOrUserNameScreen from '@/screens/auth/ForgotPassOrUserNameScreen';

const AuthNavigator = createNativeStackNavigator<TAuthStack>();

export default function AuthStack() {
  return (
    <AuthNavigator.Navigator screenOptions={{ headerShown: false }}>
      <AuthNavigator.Screen
        component={InitialAuthScreen}
        name="InitialAuthScreen"
      />
      <AuthNavigator.Screen component={MianAuthScreen} name="MianAuthScreen" />
      <AuthNavigator.Screen component={SignUpScreen} name="SignUpScreen" />
      <AuthNavigator.Screen component={VerifyOtpSCreen} name="VerifyOtpSCreen" />
      <AuthNavigator.Screen component={SetPasswordScreen} name="SetPasswordScreen" />
      <AuthNavigator.Screen component={LoginScreen} name="LoginScreen" />
      <AuthNavigator.Screen component={UpdateProfilePhotoScreen} name="UpdateProfilePhotoScreen" />
      <AuthNavigator.Screen component={ForgotPassOrUserNameScreen} name="ForgotPassOrUserNameScreen" />
    </AuthNavigator.Navigator>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
