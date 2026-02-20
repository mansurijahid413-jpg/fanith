import { StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import SafeAreaWrapper from '../hoc/SafeAreaWrapper';
import AuthHeader from '../headers/AuthHeader';
import { themeType } from '../../interface/theme.type';

interface AuthWrapperProps {
  title: string;
  subtitle: string;
  onBack: () => void;
  headerTitle?: string;
  children: React.ReactNode;
  titleStyle?: TextStyle;
  mainStyle?: ViewStyle;
  showBack?: boolean;
  showSkip?: boolean;
  onSkip?: () => void;
  topSectionStyle?: ViewStyle;
}

const AuthWrapper = ({
  title,
  subtitle,
  onBack,
  headerTitle = 'Fanith',
  children,
  mainStyle,
  showBack = false,
  showSkip = false,
  onSkip,
  topSectionStyle,
  titleStyle
}: AuthWrapperProps) => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );

  const styles = useMemo(() => createStyles(themeColor), [themeColor]);

  return (
    <SafeAreaWrapper
      useSafeArea
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={[styles.mainContainer, mainStyle]}
      statusBarColor={themeColor.primary}
    >
      <AuthHeader
        onBack={onBack}
        title={headerTitle}
        showBack={showBack}
        showSkip={showSkip}
        onSkip={onSkip}
      />

      {/* Logo + Heading */}
      <View style={[styles.topSection, topSectionStyle]}>
        <Text style={[styles.title, titleStyle]}>{title}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>

      {children}
    </SafeAreaWrapper>
  );
};

export default AuthWrapper;

const createStyles = (theme: themeType) =>
  StyleSheet.create({
    mainContainer: {
      flex: 1,
      backgroundColor: theme.primary,
      rowGap: 10,
    },
    topSection: {
      alignItems: 'center',
      marginTop: 20,
    },
    title: {
      fontSize: 30,
      fontWeight: '700',
      marginTop: 20,
      color: theme.text,
    },
    subtitle: {
      marginTop: 3,
      color: theme.gray,
      fontSize: 14,
      textAlign: 'center',
    },
  });
