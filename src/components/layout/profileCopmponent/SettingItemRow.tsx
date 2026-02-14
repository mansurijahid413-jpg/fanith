import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useMemo } from 'react';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { fontSizes } from '@/utils/helper.utils';
import { SettingItem } from '@/utils/content.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import { RafferarlIcon, RIghtArrowIcon } from '@/assets/svg/SettingScreenSvg';
import { vs } from '@/utils/responsive.utils';

interface SettingItemRowProps {
  item: SettingItem;
  onPress?: () => void;
}

const SettingItemRow = ({ item, onPress }: SettingItemRowProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else if (item.onPress) {
      item.onPress();
    }
  };

  const IconComponent = item?.icon;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <View style={styles.leftSection}>
        <View style={styles.iconContainer}>
          {IconComponent && <IconComponent width={24} height={24} />}
        </View>
        <View style={styles.textSection}>
          <Text style={styles.title}>{item.title}</Text>
          {item.subtitle && (
            <Text style={styles.subtitle}>{item.subtitle}</Text>
          )}
        </View>
      </View>
      <View style={styles.rightSection}>
        {item.rightText ? (
          <Text style={styles.rightText}>{item.rightText}</Text>
        ) : (
          <RIghtArrowIcon fill={themeColor.text} width={12} height={16} />
        )}
      </View>
    </TouchableOpacity>
  );
};

export default SettingItemRow;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: vs(10),
      paddingLeft: 8,
      paddingRight: 16,
      backgroundColor: themeColor.primary,
      borderRadius: 12,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: themeColor.lightBlack + '30',
    },
    leftSection: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    iconContainer: {
      width: 40,
      height: 40,
      borderRadius: 8,
      backgroundColor: themeColor.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    textSection: {
      flex: 1,
    },
    title: {
      color: themeColor.text,
      fontSize: fontSizes.FONT16,
      fontFamily: fontFamily.semifont,
    },
    subtitle: {
      color: themeColor.lightBlack,
      fontSize: fontSizes.FONT14,
      fontWeight: '400',
      marginTop: 2,
    },
    rightSection: {
      flexDirection: 'row',
      alignItems: 'center',
      columnGap: 8,
    },
    rightText: {
      color: themeColor.secondery,
      fontSize: fontSizes.FONT16,
      fontWeight: '600',
    },
  });
