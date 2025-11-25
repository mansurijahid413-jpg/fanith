import { StyleSheet, Text, View } from 'react-native';
import React, { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TMainStack } from '../interface/navigation.type';
import DrawerStack from '../screens/main/drawer/DrawerStack';


const MainNavigator = createNativeStackNavigator<TMainStack>();

export default function MainStack() {



  return (
    <MainNavigator.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'fade_from_bottom',
        // animationDuration: 600,
      }}
    >
      <MainNavigator.Screen component={DrawerStack} name="DrawerStack" />

    </MainNavigator.Navigator>
  );
}

const styles = StyleSheet.create({});
