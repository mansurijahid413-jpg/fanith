import { StyleSheet, View } from 'react-native';
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../HomeScreen';
import FeedScreen from '../FeedScreen';
import GameRoomScreen from '../GameRoomScreen';
import FanPediaScreen from '../FanPediaScreen';
import TeamPediaScreen from '../TeamPediaScreen';
import UserPediaScreen from '../UserPediaScreen';
import { TBottomTabStack } from '../../../interface/navigation.type';
import CustomTabBar from './CustomTabBar';
import FanithScreen from '../FanithScreen';
import NetworkBanner from '../../../components/NetworkBanner';

const Tab = createBottomTabNavigator<TBottomTabStack>();

export default function TabStack() {
  return (
    <View style={styles.root}>
      {/* Offline / reconnected banner — always rendered, animates itself */}
      <NetworkBanner />

      <Tab.Navigator
        tabBar={props => <CustomTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            display: 'none',
            shadowColor: 'transparent',
            borderTopWidth: 0,
          },
          tabBarItemStyle: {
            paddingVertical: 5,
          },
          tabBarHideOnKeyboard: true,
        }}
      >
        <Tab.Screen name="HomeScreen" component={HomeScreen} />
        <Tab.Screen name="FeedScreen" component={FeedScreen} />
        <Tab.Screen name="GameRoomScreen" component={GameRoomScreen} />
        <Tab.Screen name="FanPediaScreen" component={FanPediaScreen} />
        <Tab.Screen name="TeamPediaScreen" component={TeamPediaScreen} />
        <Tab.Screen name="UserPediaScreen" component={UserPediaScreen} />
        <Tab.Screen name="FanithScreen" component={FanithScreen} />
      </Tab.Navigator>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
