import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';
import React, { useMemo } from 'react';
import { navigateBack } from '@/utils/navigation.utils';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { BackArrow } from '@/assets/svg/AuthSvg';
import { fontFamily } from '@/utils/fontIcon.utils';
import { HeaderNavBackIcon } from '@/assets/svg/MainSvg';

interface StackHeaderProps {
  title: string;
  secondaryText?: string; // ✅ Right side text
  onBackPress?: () => void;
  onRightIconPress?: () => void; // ✅ Right icon press
  titleColor?: string;
  style?: StyleProp<ViewStyle>;
  titleStyle?: TextStyle;
  secondaryTextStyle?: TextStyle;
  showBackIcon?: boolean;
  RightIcon?: React.ReactNode; // ✅ Right side icon
}

export default function StackHeader({
  title,
  secondaryText,
  onBackPress,
  onRightIconPress,
  titleColor = '#333',
  style,
  titleStyle,
  secondaryTextStyle,
  showBackIcon = true,
  RightIcon,
}: StackHeaderProps) {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  return (
    <View style={[styles.headerContainer, style]}>
      {/* ✅ DEFAULT BACK ICON (LEFT) */}
      {showBackIcon && (
        <TouchableOpacity
          onPress={onBackPress ? onBackPress : () => navigateBack()}
          style={styles.backButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <HeaderNavBackIcon fill={themeColor.text} height={14} width={14} />
        </TouchableOpacity>
      )}

      {/* ✅ TITLE (LEFT) */}
      <Text
        numberOfLines={1}
        style={[styles.title, titleStyle, { color: titleColor }]}
      >
        {title}
      </Text>

      {/* ✅ SECONDARY TEXT (RIGHT, BEFORE ICON) */}
      {secondaryText && (
        <Text
          numberOfLines={1}
          style={[styles.secondaryText, secondaryTextStyle]}
        >
          {secondaryText}
        </Text>
      )}

      {/* ✅ RIGHT ICON */}
      {RightIcon && (
        <TouchableOpacity
          onPress={onRightIconPress}
          style={styles.rightButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          {RightIcon}
        </TouchableOpacity>
      )}
    </View>
  );
}

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    headerContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      height: 56,
      paddingHorizontal: 8,
      columnGap: 8,
      backgroundColor: themeColor.primary,
    },

    backButton: {
      justifyContent: 'center',
      alignItems: 'flex-start',
      marginRight: 8,
      padding: 8,
      borderWidth: 1,
      borderRadius: 50,
      borderColor: themeColor.secondery,
    },

    title: {
      flex: 1, // ✅ Pushes right content to the end
      fontSize: 20,
      fontFamily: fontFamily.boldfont,
      textAlign: 'left',
    },

    secondaryText: {
      fontSize: 14,
      fontFamily: fontFamily.normalfont,
      textAlign: 'right',
      opacity: 0.8,
      marginRight: 8,
    },

    rightButton: {
      width: 40,
      justifyContent: 'center',
      alignItems: 'flex-end',
    },
  });
