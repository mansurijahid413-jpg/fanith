import { StyleSheet, View } from 'react-native';
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../HomeScreen';
import FeedScreen from '../FeedScreen';
import GameRoomScreen from '../GameRoomScreen';
import FanPediaScreen from '../FanPediaScreen';
import { TBottomTabStack } from '../../../interface/navigation.type';
import CustomTabBar from './CustomTabBar';
import FanithScreen from '../FanithScreen';
import NetworkBanner from '../../../components/NetworkBanner';
import { vs } from '@/utils/responsive.utils';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

const Tab = createBottomTabNavigator<TBottomTabStack>();

export default function TabStack() {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);

  return (
    <View style={styles.root}>
      {/* Offline / reconnected banner — always rendered, animates itself */}
      <NetworkBanner />

      <Tab.Navigator
        initialRouteName="HomeScreen"
        tabBar={props => <CustomTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            display: 'none',
            shadowColor: 'transparent',
            borderTopWidth: 0,
          },
          tabBarItemStyle: {
            paddingVertical: vs(5),
          },
          tabBarHideOnKeyboard: true,
        }}
      >
        <Tab.Screen name="HomeScreen" component={HomeScreen} />
        <Tab.Screen name="FeedScreen" component={FeedScreen} />
        <Tab.Screen name="GameRoomScreen" component={GameRoomScreen} />
        <Tab.Screen name="FanPediaScreen" component={FanPediaScreen} />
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
