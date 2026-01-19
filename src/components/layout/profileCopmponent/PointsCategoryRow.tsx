import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useMemo } from 'react';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { fontSizes } from '@/utils/helper.utils';
import Svg, { Path } from 'react-native-svg';
import { fontFamily } from '@/utils/fontIcon.utils';

interface ApiCategoryItem {
  category: string;
  lifetimePoints: number;
  currentTier: number;
  currentBadgeName: string;
}

interface PointsCategoryRowProps {
  item: ApiCategoryItem;
  onPress?: () => void;
}

/* 🔹 Category UI config */
const CATEGORY_UI: Record<
  string,
  { title: string; color: string }
> = {
  GAME_ROOM: { title: 'Game Room', color: '#4CAF50' },
  STREAKS: { title: 'Streaks', color: '#FF9800' },
  GENERAL_FEED: { title: 'General Feed', color: '#2196F3' },
  FAN_PEDIA: { title: 'Fan Pedia', color: '#9C27B0' },
};

const RightArrowIcon = ({ color }: { color: string }) => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9 18L15 12L9 6"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const PointsCategoryRow = ({ item, onPress }: PointsCategoryRowProps) => {
  const { themeColor } = useSelector(
    (state: RootState) => state.ThemeManager,
  );

  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const ui = CATEGORY_UI[item.category] ?? {
    title: item.category,
    color: '#999',
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.leftSection}>
        <View
          style={[styles.colorDot, { backgroundColor: ui.color }]}
        />

        <View style={styles.textSection}>
          <Text style={styles.title}>{ui.title}</Text>
          <Text style={styles.description}>
            Tier {item.currentTier} • {item.currentBadgeName}
          </Text>
        </View>
      </View>

      <View style={styles.rightSection}>
        <Text style={styles.pointsText}>{item.lifetimePoints}</Text>
        <RightArrowIcon color={themeColor.text} />
      </View>
    </TouchableOpacity>
  );
};

export default PointsCategoryRow;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 16,
      paddingHorizontal: 16,
      backgroundColor: themeColor.primary,
      borderRadius: 12,
      marginBottom: 12,
    },
    leftSection: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    colorDot: {
      width: 12,
      height: 12,
      borderRadius: 6,
      marginRight: 12,
    },
    textSection: {
      flex: 1,
    },
    title: {
      color: themeColor.text,
      fontSize: fontSizes.FONT16,
      fontFamily: fontFamily.semifont,
      marginBottom: 4,
    },
    description: {
      color: themeColor.lightBlack,
      fontSize: fontSizes.FONT14,
      fontWeight: '400',
    },
    rightSection: {
      flexDirection: 'row',
      alignItems: 'center',
      columnGap: 8,
    },
    pointsText: {
      color: themeColor.text,
      fontSize: fontSizes.FONT16,
      fontWeight: '600',
    },
  });
