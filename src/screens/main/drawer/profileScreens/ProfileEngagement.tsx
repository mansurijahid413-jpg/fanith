import { ScrollView, StyleSheet, View } from 'react-native';
import React, { useMemo } from 'react';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { TProfileDetailScreenStackProps } from '@/interface/navigation.type';
import MyBadges from '@/components/layout/profileCopmponent/MyBadges';
import ProgressBarComponent from '@/components/layout/profileCopmponent/ProgressBarComponent';
import PointsBreakdown from '@/components/layout/profileCopmponent/PointsBreakdown';
import YourRanking from '@/components/layout/profileCopmponent/YourRanking';
import {
  engagementBadgesData,
  engagementProgressData,
  engagementPointsBreakdownData,
  engagementRankingData,
} from '@/utils/content.utils';
import StackHeader from '@/components/headers/StackHeader';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';

const ProfileEngagement = ({ navigation }: TProfileDetailScreenStackProps) => {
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
        title="Engagement"
        titleColor={themeColor.text}
        secondaryText="Watch Video"
        secondaryTextStyle={{
          color: themeColor.secondery,
          textDecorationLine: 'underline',
        }}
      />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <MyBadges badges={engagementBadgesData} />
        <ProgressBarComponent data={engagementProgressData} />
        <PointsBreakdown points={engagementPointsBreakdownData} />
        <YourRanking rankings={engagementRankingData} />
      </ScrollView>
    </SafeAreaWrapper>
  );
};

export default ProfileEngagement;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: themeColor.primary,
    },
    mainContainer: {
      flex: 1,
      backgroundColor: themeColor.primary,
    },
  });
