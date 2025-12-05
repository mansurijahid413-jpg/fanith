import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useMemo } from 'react';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { fontSizes } from '@/utils/helper.utils';
import { PointsCategoryItem } from '@/utils/content.utils';
import Svg, { Path } from 'react-native-svg';
import { fontFamily } from '@/utils/fontIcon.utils';

interface PointsCategoryRowProps {
  item: PointsCategoryItem;
  onPress?: () => void;
}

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

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.leftSection}>
        <View style={[styles.colorDot, { backgroundColor: item.color }]} />
        <View style={styles.textSection}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.description}>{item.description}</Text>
        </View>
      </View>
      <View style={styles.rightSection}>
        <Text style={styles.pointsText}>{item.points}</Text>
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

