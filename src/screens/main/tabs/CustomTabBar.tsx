import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import React, { useEffect } from 'react';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { RootState } from '../../../store';
import { useNetworkStatus } from '../../../hooks/useNetworkStatus';
import { fontFamily } from '../../../utils/fontIcon.utils';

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

const CENTER_BUTTON_SIZE = 48;
const CENTER_BUTTON_LIFT = 19;
const NOTCH_DEPTH = 36;
const TAB_LABEL_LINE_HEIGHT = 16;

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

export default function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  const { themeColor } = useSelector((store: RootState) => store.ThemeManager);
  const { isTabBarVisible } = useSelector(
    (store: RootState) => store.UIManager,
  );
  const { bottom, left, right } = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const { isOnline } = useNetworkStatus();
  const translateY = useSharedValue(0);
  const dotOpacity = useSharedValue(1);
  const currentRoute = state.routes[state.index].name;
  const barColor = themeColor.secondery;
  const horizontalPadding = Math.max(left, right) + 6;
  const rowHeight =
    NOTCH_DEPTH + TAB_LABEL_LINE_HEIGHT * Math.max(1, fontScale) + 7;
  const barHeight = rowHeight + bottom;
  const centerX = width / 2;
  const barPath = `
    M 0 0 H ${centerX - 52}
    C ${centerX - 40} 0 ${centerX - 31} 6 ${centerX - 28} 16
    C ${centerX - 23} 28 ${
    centerX - 12
  } ${NOTCH_DEPTH} ${centerX} ${NOTCH_DEPTH}
    C ${centerX + 12} ${NOTCH_DEPTH} ${centerX + 23} 28 ${centerX + 28} 16
    C ${centerX + 31} 6 ${centerX + 40} 0 ${centerX + 52} 0
    H ${width} V ${barHeight} H 0 Z
  `;

  useEffect(() => {
    translateY.value = withTiming(
      isTabBarVisible ? 0 : barHeight + CENTER_BUTTON_LIFT,
      {
        duration: 150,
        easing: Easing.out(Easing.ease),
      },
    );
  }, [barHeight, isTabBarVisible, translateY]);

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
  }, [dotOpacity, isOnline]);

  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const animatedDotStyle = useAnimatedStyle(() => ({
    opacity: dotOpacity.value,
  }));

  return (
    <Animated.View
      pointerEvents={isTabBarVisible ? 'box-none' : 'none'}
      accessibilityElementsHidden={!isTabBarVisible}
      importantForAccessibility={
        isTabBarVisible ? 'auto' : 'no-hide-descendants'
      }
      style={[
        styles.container,
        animatedContainerStyle,
        { paddingBottom: bottom },
      ]}
    >
      <Svg
        pointerEvents="none"
        width="100%"
        height={barHeight}
        viewBox={`0 0 ${width} ${barHeight}`}
        preserveAspectRatio="none"
        style={styles.background}
      >
        <Path d={barPath} fill={barColor} />
      </Svg>
      {!isOnline && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.offlinePill,
            animatedDotStyle,
            { end: horizontalPadding },
          ]}
        >
          <View style={styles.offlineDot} />
          <Text style={styles.offlineLabel}>Offline</Text>
        </Animated.View>
      )}

      <View
        pointerEvents="box-none"
        style={[
          styles.tabRow,
          {
            height: rowHeight + CENTER_BUTTON_LIFT,
            paddingHorizontal: horizontalPadding,
          },
        ]}
      >
        {mainTabs.map(tab => {
          const isFocused = currentRoute === tab.name;
          const isCenter = tab.name === 'GameRoomScreen';
          const Icon = isFocused ? tab.activeIcon : tab.Icon;

          const onPress = () => {
            if (__DEV__) {
              console.debug('[BottomTabBar] tab_pressed', { tab: tab.name });
            }
            navigation.navigate(tab.name);
          };

          return (
            <Pressable
              key={tab.name}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: isFocused }}
              style={[
                styles.tabItem,
                isCenter ? styles.centerTab : styles.sideTab,
              ]}
            >
              {isCenter ? (
                <View
                  style={[styles.centerButton, { backgroundColor: barColor }]}
                >
                  <Icon width={34} height={23} />
                </View>
              ) : (
                <Icon />
              )}
              {isFocused && (
                <Text numberOfLines={1} style={styles.tabLabel}>
                  {tab.label}
                </Text>
              )}
            </Pressable>
          );
        })}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 1,
  },
  background: {
    position: 'absolute',
    bottom: 0,
    left: 0,
  },
  tabRow: {
    flexDirection: 'row',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
  },
  sideTab: {
    marginTop: CENTER_BUTTON_LIFT,
    justifyContent: 'center',
    gap: 4,
  },
  centerTab: {
    justifyContent: 'space-between',
    paddingBottom: 4,
  },
  centerButton: {
    width: CENTER_BUTTON_SIZE,
    height: CENTER_BUTTON_SIZE,
    borderRadius: CENTER_BUTTON_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    color: '#FFFFFF',
    fontFamily: fontFamily.semifont,
    fontSize: 12,
    lineHeight: TAB_LABEL_LINE_HEIGHT,
    includeFontPadding: false,
    textAlign: 'center',
  },
  offlinePill: {
    position: 'absolute',
    top: 0,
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
