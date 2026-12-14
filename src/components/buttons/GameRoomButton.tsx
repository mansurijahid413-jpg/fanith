import { LockIcon } from '@/assets/svg/AuthSvg';
import { GameRoomButtonSvg } from '@/assets/svg/GameRoomComponentSvg';
import { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import React, { useMemo } from 'react';
import { TouchableOpacity, Text, View, StyleSheet, StyleProp, TextStyle, ViewStyle } from 'react-native';
import { useSelector } from 'react-redux';

interface Props {
  title: string;
  onPress?: () => void;
  isLocked?: boolean;
  inlineLock?: boolean;
  width?: string | number;
  height?: string | number;
  style?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
}

const GameRoomButton = ({
  title,
  onPress,
  isLocked = false,
  inlineLock = false,
  width = '100%',
  height = 60,
  style,
  titleStyle,
}: Props) => {
  const { themeColor } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const buttonStyle = [styles.button, style];
  const lock = isLocked ? <LockIcon fill="white" width={20} height={20} fillOpacity={1} /> : null;
  const content = (
    <>
      <GameRoomButtonSvg
        width={width}
        height={height}
        style={StyleSheet.absoluteFillObject}
      />

      <View style={[styles.contentContainer, inlineLock && styles.inlineContent]}>
        {inlineLock && lock}
        <Text
          style={[
            styles.title,
            titleStyle,
            isLocked && !inlineLock && styles.lockedTitle,
            inlineLock && styles.inlineTitle,
          ]}
          numberOfLines={inlineLock ? 1 : undefined}
          adjustsFontSizeToFit={inlineLock}
        >
          {title}
        </Text>

        {lock && !inlineLock && (
          <View style={styles.lockContainer}>{lock}</View>
        )}
      </View>
    </>
  );

  if (!onPress) {
    return <View style={buttonStyle}>{content}</View>;
  }

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ disabled: isLocked }}
      activeOpacity={0.8}
      disabled={isLocked}
      onPress={onPress}
      style={buttonStyle}
    >
      {content}
    </TouchableOpacity>
  );
};

export default GameRoomButton;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    contentContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      color: themeColor.white,
      fontSize: 16,
      fontFamily: fontFamily.normalfont,
    },
    lockedTitle: {
      opacity: 0.4,
    },
    inlineContent: {
      flexDirection: 'row',
      columnGap: 6,
      paddingHorizontal: 16,
    },
    inlineTitle: {
      flexShrink: 1,
    },
    lockContainer: {
      position: 'absolute',
      alignItems: 'center',
      justifyContent: 'center',
    },
    button: {
      width: '90%',
      height: '28%',
      borderColor: 'blue',
      alignSelf: 'center',
    },
  });
