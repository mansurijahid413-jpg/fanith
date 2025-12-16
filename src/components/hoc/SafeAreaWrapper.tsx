import React, { useMemo } from 'react';
import { View, StyleSheet, ViewStyle, StatusBar, Platform } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { LightThemeColors } from '../../utils/theme.utils';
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
  statusBarColor = LightThemeColors.primary,
  StatusBarStyle = 'dark-content',
}: SafeAreaWrapperProps) => {
  const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const Wrapper = useSafeArea ? SafeAreaView : View;

  return (
    <View style={{ flex: 1 }}>
      <StatusBar
        backgroundColor={statusBarColor}
        barStyle={StatusBarStyle}
        translucent={!useSafeArea}
      />
      <Wrapper style={[{ flex: 1, backgroundColor: themeColor.primary }, style]}>
        {children}
      </Wrapper>
    </View>
  );
};

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    outer: {
      flex: 1,
    },
    container: {
      flex: 1,
    },
  });

export default SafeAreaWrapper;
