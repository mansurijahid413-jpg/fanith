import React, { useMemo } from 'react';
import { View, ViewStyle, StatusBar, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';

interface SafeAreaWrapperProps {
  children: React.ReactNode;
  useSafeArea?: boolean;
  style?: ViewStyle | any;
  statusBarColor?: string;
  StatusBarStyle?: 'default' | 'light-content' | 'dark-content';
}

const SafeAreaWrapper = ({
  children,
  useSafeArea = true,
  style,
  statusBarColor,
  StatusBarStyle,
}: SafeAreaWrapperProps) => {
  const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const Wrapper = useSafeArea ? SafeAreaView : View;
  const resolvedStatusBarColor = statusBarColor ?? themeColor.primary;
  const resolvedStatusBarStyle =
    StatusBarStyle ?? (isDarkTheme ? 'light-content' : 'dark-content');

  return (
    <View style={styles.root}>
      <StatusBar
        backgroundColor={resolvedStatusBarColor}
        barStyle={resolvedStatusBarStyle}
        translucent={useSafeArea}
      />
      <Wrapper style={[styles.wrapper, style]}>
        {children}
      </Wrapper>
    </View>
  );
};

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    root: {
      flex: 1,
    },
    wrapper: {
      flex: 1,
      backgroundColor: themeColor.primary,
    },
  });

export default SafeAreaWrapper;
