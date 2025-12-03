import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { TProfileDetailScreenStackProps } from '@/interface/navigation.type';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { useMemo } from 'react';
import { RootState } from '@/store';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import StackHeader from '@/components/headers/StackHeader';
import ProfileDetailHeader from '@/components/layout/profileCopmponent/ProfileDetailHeader';
import { staticUserdata, teamDetailData } from '@/utils/content.utils';

const ProfileDetailScreen = ({
  navigation,
}: TProfileDetailScreenStackProps) => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  return (
    <SafeAreaWrapper
      useSafeArea
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={styles.mainContainer}
      statusBarColor={themeColor.primary}
    >
      <StackHeader
        title="My Profile"
        titleColor={themeColor.text}
        titleStyle={{ textAlign: 'left' }}
      />
      <ProfileDetailHeader item={staticUserdata} />
    </SafeAreaWrapper>
  );
};

export default ProfileDetailScreen;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    mainContainer: {
      flex: 1,
      backgroundColor: themeColor.primary,
      rowGap: 10,
    },
  });
