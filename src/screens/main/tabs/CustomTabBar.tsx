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
  HomeActiveIcon,
  FanPidiaActiveIcon,
  FeedActiveIcon,
  GameRoomActiveIcon,
  FanithIcon,
  FanithActiveIcon,
} from '../../../assets/svg/MainSvg';
import { ms, s, vs } from '@/utils/responsive.utils';

export default function CustomTabBar({ state, navigation }: any) {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const { isTabBarVisible } = useSelector((state: RootState) => state.UIManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const { bottom } = useSafeAreaInsets();

  /* ------------------- Network status ------------------- */
  const { isOnline } = useNetworkStatus();

  const currentRoute = state?.routes[state?.index]?.name;

  /* ------------------- Animation ------------------- */
  const translateY = useSharedValue(0);
  // Pulse the offline dot
  const dotOpacity = useSharedValue(1);

  useEffect(() => {
    translateY.value = withTiming(isTabBarVisible ? 0 : 150, {
      duration: 150,
      easing: Easing.out(Easing.ease),
    });
  }, [isTabBarVisible]);

  /* Pulse animation for the offline indicator dot. */
  useEffect(() => {
    if (!isOnline) {
      dotOpacity.value = withRepeat(
        withSequence(
          withTiming(0.3, { duration: 700, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 700, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      );
    } else {
      dotOpacity.value = withTiming(1, { duration: 200 });
    }
  }, [isOnline]);

  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const animatedDotStyle = useAnimatedStyle(() => ({
    opacity: dotOpacity.value,
  }));

  /* ------------------- Tab List ------------------- */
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
      activeIcon: FanPidiaActiveIcon,
    },
    {
      name: 'FanithScreen',
      label: 'F Points',
      Icon: FanithIcon,
      activeIcon: FanithActiveIcon,
    },
  ];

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

      {/* ---------- MAIN TABS ---------- */}
      <View style={styles.tabRow}>
        {mainTabs.map((tab, index) => {
          const isFocused = currentRoute === tab.name;

          const onPress = () => {
            navigation.navigate(tab.name);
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
    </Animated.View>
  );
}

const createStyle = (theme: themeType) =>
  StyleSheet.create({
    container: {
      position: 'absolute',
      bottom: vs(0),
      width: width,
      backgroundColor: theme.secondery,
      borderTopLeftRadius: 30,
      borderTopRightRadius: 30,
      overflow: 'hidden',
      zIndex: 1,
    },

    tabRow: {
      width: width,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: s(10),
      height: vs(60),
    },

    tabItem: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      height: vs(60),
    },

    tabLabel: {
      color: theme.white,
      fontSize: ms(12),
      marginTop: vs(4),
    },

    bottomLine: {
      position: 'absolute',
      top: vs(0),
      height: vs(3),
      width: '60%',
      backgroundColor: theme.white,
    },

    /* ---- Offline pill styles ---- */
    offlinePill: {
      position: 'absolute',
      top: vs(6),
      alignSelf: 'center',
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(192, 57, 43, 0.92)',
      borderRadius: s(20),
      paddingHorizontal: s(10),
      paddingVertical: vs(3),
      zIndex: 10,
      gap: 5,
    },

    offlineDot: {
      width: s(6),
      height: vs(6),
      borderRadius: s(3),
      backgroundColor: '#FF6B6B',
    },

    offlineLabel: {
      color: '#FFFFFF',
      fontSize: ms(10),
      fontWeight: '700',
      letterSpacing: 0.5,
    },
  });
