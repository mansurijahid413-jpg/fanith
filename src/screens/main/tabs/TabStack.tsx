import { StyleSheet, View, ActivityIndicator } from 'react-native';
import React, { useState, useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../HomeScreen';
import FeedScreen from '../FeedScreen';
import GameRoomScreen from '../GameRoomScreen';
import FanPediaScreen from '../FanPediaScreen';
import { TBottomTabStack } from '../../../interface/navigation.type';
import CustomTabBar from './CustomTabBar';
import FanithScreen from '../FanithScreen';
import NetworkBanner from '../../../components/NetworkBanner';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';
import { useGetAllMatchesQuery, MatchStatusFilter } from '@/service/rtkQuery/endpoints/matchEndpoints';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

const Tab = createBottomTabNavigator<TBottomTabStack>();

export default function TabStack() {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const { data: liveData, isLoading } = useGetAllMatchesQuery({
    matchStatus: MatchStatusFilter.ONGOING,
  });

  const [initialRoute, setInitialRoute] = useState<keyof TBottomTabStack | undefined>(undefined);

  useEffect(() => {
    if (!isLoading) {
      if (Array.isArray(liveData) && liveData.length > 0) {
        setInitialRoute('GameRoomScreen');
      } else {
        setInitialRoute('FeedScreen');
      }
    }
  }, [liveData, isLoading]);

  if (initialRoute === undefined) {
    return (
      <View style={[styles.root, { backgroundColor: themeColor.primary, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={themeColor.secondery} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {/* Offline / reconnected banner — always rendered, animates itself */}
      <NetworkBanner />

      <Tab.Navigator
        initialRouteName={initialRoute}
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

