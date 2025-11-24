import React, { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import { TRootStack } from '../interface/navigation.type';
import { navigationRef } from '../utils/navigation.utils';
import SplashScreen from '../screens/splash/SplashScreen';
import AuthStack from './AuthStack';
import MainStack from './MainStack';

const RootNavigator = createNativeStackNavigator<TRootStack>();

export default function Application() {
  return (
    <>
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
