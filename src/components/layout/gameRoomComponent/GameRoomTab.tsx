import React, { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';

import { GameRoomTopTabSvg } from '@/assets/svg/GameRoomComponentSvg';
import type { themeType } from '@/interface/theme.type';
import type { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { ms, s } from '@/utils/responsive.utils';

const tabs = ['PREVIOUS', 'ONGOING', 'UPCOMING'] as const;

export type GameRoomTabName = typeof tabs[number];

interface GameRoomTabProps {
  selectedTab: GameRoomTabName;
  onSelectTab: (tab: GameRoomTabName) => void;
}

const GameRoomTab = ({ selectedTab, onSelectTab }: GameRoomTabProps) => {
  const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyles(themeColor, isDarkTheme), [themeColor, isDarkTheme]);

  return (
    <View accessibilityRole="tablist" style={styles.container}>
      <View pointerEvents="none" accessible={false} style={styles.frame}>
        <GameRoomTopTabSvg
          width="100%"
          height="100%"
          preserveAspectRatio="none"
          selectedIndex={tabs.indexOf(selectedTab)}
          surfaceColor={isDarkTheme ? '#171719' : themeColor.gameRoomTab}
          activeColor={themeColor.secondery}
        />
      </View>

      {tabs.map(tab => (
        <TouchableOpacity
          key={tab}
          accessibilityRole="tab"
          accessibilityState={{ selected: tab === selectedTab }}
          activeOpacity={0.8}
          onPress={() => onSelectTab(tab)}
          style={styles.tab}
        >
          <Text
            style={[styles.tabText, tab === selectedTab && styles.selectedTabText]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {tab}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default GameRoomTab;

const createStyles = (theme: themeType, isDarkTheme: boolean) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    height: Math.max(44, s(42)),
    paddingHorizontal: s(3),
  },
  frame: {
    ...StyleSheet.absoluteFillObject,
    top: s(2),
    bottom: s(2),
  },
  tab: {
    flex: 1,
    zIndex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: s(6),
  },
  tabText: {
    color: isDarkTheme ? '#B9B8BA' : '#484548',
    fontFamily: fontFamily.semifont,
    fontSize: ms(12),
    includeFontPadding: false,
  },
  selectedTabText: {
    color: theme.white,
    fontFamily: fontFamily.boldfont,
  },
});
