import { Pressable, StyleSheet, Text, View } from 'react-native';
import React, { useMemo, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootState } from '../../../store';
import { themeType } from '../../../interface/theme.type';
import { width } from '../../../utils/helper.utils';
import { useNetworkStatus } from '../../../hooks/useNetworkStatus';

import Animated, {
  useSharedValue,
  withTiming,
  withRepeat,
  withSequence,
  useAnimatedStyle,
  Easing,
} from 'react-native-reanimated';

import {
  HomeIcon,
  FeedIcon,
  GameRoomIcon,
  FanPidiaIcon,
  TeamIcon,
  UserIcon,
  BackIcon,
  HomeActiveIcon,
  FeedActiveIcon,
  GameRoomActiveIcon,
  FanithIcon,
  FanithActiveIcon,
} from '../../../assets/svg/MainSvg';

export default function CustomTabBar({ state, navigation }: any) {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const { isTabBarVisible } = useSelector((state: RootState) => state.UIManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const { bottom } = useSafeAreaInsets();

  /* ------------------- Network status ------------------- */
  const { isOnline } = useNetworkStatus();

  const currentRoute = state?.routes[state?.index]?.name;

  const isFanPediaMode =
    currentRoute === 'TeamPediaScreen' || currentRoute === 'UserPediaScreen';

  /* ------------------- Animation ------------------- */
  const slideX = useSharedValue(0);
  const translateY = useSharedValue(0);
  // Pulse the offline dot
  const dotOpacity = useSharedValue(1);

  useEffect(() => {
    slideX.value = withTiming(isFanPediaMode ? -width : 0, {
      duration: 350,
      easing: Easing.out(Easing.ease),
    });
  }, [isFanPediaMode]);

  useEffect(() => {
    translateY.value = withTiming(isTabBarVisible ? 0 : 150, {
      duration: 150,
      easing: Easing.out(Easing.ease),
    });
  }, [isTabBarVisible]);

  /* Pulse animation for the offline indicator dot.
   * withRepeat + withSequence run fully on the UI thread — no JS callbacks,
   * so no Worklets "non-worklet function" error. */
  useEffect(() => {
    if (!isOnline) {
      dotOpacity.value = withRepeat(
        withSequence(
          withTiming(0.3, { duration: 700, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 700, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,   // -1 = repeat forever
        false, // don't reverse (sequence handles it)
      );
    } else {
      dotOpacity.value = withTiming(1, { duration: 200 });
    }
  }, [isOnline]);

  const animatedTabsStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: slideX.value }],
  }));

  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const animatedDotStyle = useAnimatedStyle(() => ({
    opacity: dotOpacity.value,
  }));

  /* ------------------- Tab Lists ------------------- */
  const mainTabs = [
    {
      name: 'HomeScreen',
      label: 'Hub',
      Icon: HomeIcon,
      activeIcon: HomeActiveIcon,
    },
    {
      name: 'FeedScreen',
      label: 'Fanboard',
      Icon: FeedIcon,
      activeIcon: FeedActiveIcon,
    },
    {
      name: 'GameRoomScreen',
      label: 'Fan Room',
      Icon: GameRoomIcon,
      activeIcon: GameRoomActiveIcon,
    },
    {
      name: 'FanPediaScreen',
      label: 'Fan Pedia',
      Icon: FanPidiaIcon,
      activeIcon: FanPidiaIcon,
    },
    {
      name: 'FanithScreen',
      label: 'F Points',
      Icon: FanithIcon,
      activeIcon: FanithActiveIcon,
    },
  ];

  const fanPediaTabs = [
    { name: 'TeamPediaScreen', label: 'Team', Icon: TeamIcon },
    { name: 'UserPediaScreen', label: 'User', Icon: UserIcon },
  ];

  const handleBackPress = () => {
    navigation.navigate('HomeScreen');
  };

  return (
    <Animated.View
      style={[
        styles.container,
        animatedContainerStyle,
        { marginBottom: -bottom, paddingBottom: bottom * 1.5 },
      ]}
    >
      {/* ---- Offline indicator pill inside the tab bar ---- */}
      {!isOnline && (
        <Animated.View style={[styles.offlinePill, animatedDotStyle]}>
          <View style={styles.offlineDot} />
          <Text style={styles.offlineLabel}>Offline</Text>
        </Animated.View>
      )}

      <Animated.View style={[styles.sliderWrapper, animatedTabsStyle]}>
        {/* ---------- MAIN TABS ---------- */}
        <View style={styles.tabRow}>
          {mainTabs.map((tab, index) => {
            const isFocused = currentRoute === tab.name;

            const onPress = () => {
              navigation.navigate(tab.name);
              if (tab.name === 'FanPediaScreen') {
                navigation.navigate('TeamPediaScreen');
              }
            };

            const Icon = isFocused ? tab.activeIcon : tab.Icon;

            return (
              <Pressable
                key={index}
                onPress={onPress}
                style={styles.tabItem}
                hitSlop={20}
              >
                {isFocused && <View style={styles.bottomLine} />}
                <Icon />
                {isFocused && <Text style={styles.tabLabel}>{tab.label}</Text>}
              </Pressable>
            );
          })}
        </View>

        {/* ---------- FANPEDIA TABS ---------- */}
        <View
          style={[styles.tabRow, { columnGap: 5, justifyContent: 'space-evenly' }]}
        >
          <Pressable onPress={handleBackPress} style={styles.fixedButton}>
            <BackIcon width={24} height={24} />
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('HomeScreen')}
            style={[styles.fixedButton, { marginRight: 10 }]}
          >
            <HomeActiveIcon width={24} height={24} />
          </Pressable>

          <View style={styles.divider} />

          {fanPediaTabs.map((tab, index) => {
            const isFocused = currentRoute === tab.name;

            return (
              <Pressable
                key={index}
                onPress={() => navigation.navigate(tab.name)}
                style={styles.tabItem}
                hitSlop={20}
              >
                <tab.Icon width={24} height={24} />
                {isFocused && <Text style={styles.tabLabel}>{tab.label}</Text>}
                {isFocused && <View style={styles.bottomLine} />}
              </Pressable>
            );
          })}
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const createStyle = (theme: themeType) =>
  StyleSheet.create({
    container: {
      position: 'absolute',
      bottom: 0,
      width: width,
      backgroundColor: theme.secondery,
      borderTopLeftRadius: 30,
      borderTopRightRadius: 30,
      overflow: 'hidden',
      zIndex: 1,
    },

    sliderWrapper: {
      flexDirection: 'row',
      width: width * 2,
    },

    tabRow: {
      width: width,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 10,
      height: 60,
    },

    tabItem: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      height: 60,
    },

    tabLabel: {
      color: theme.white,
      fontSize: 12,
      marginTop: 4,
    },

    bottomLine: {
      position: 'absolute',
      top: 0,
      height: 3,
      width: '60%',
      backgroundColor: theme.white,
    },

    fixedButton: {
      width: 30,
      alignItems: 'center',
      justifyContent: 'center',
      height: 60,
    },

    divider: {
      width: 1,
      height: 60,
      backgroundColor: theme.white,
      opacity: 0.8,
      marginRight: 20,
    },

    /* ---- Offline pill styles ---- */
    offlinePill: {
      position: 'absolute',
      top: 6,
      alignSelf: 'center',
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(192, 57, 43, 0.92)',
      borderRadius: 20,
      paddingHorizontal: 10,
      paddingVertical: 3,
      zIndex: 10,
      gap: 5,
    },

    offlineDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: '#FF6B6B',
    },

    offlineLabel: {
      color: '#FFFFFF',
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 0.5,
    },
  });
