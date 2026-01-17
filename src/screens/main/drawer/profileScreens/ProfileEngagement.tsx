import { ScrollView, StyleSheet, View, ActivityIndicator } from 'react-native';
import React, { useMemo } from 'react';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { TProfileEngagementStackProps } from '@/interface/navigation.type';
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
import { useGetUserBadgesQuery, useGetOtherUserBadgesQuery, useGetLeaderboardByCategoryQuery } from '@/service/rtkQuery/endpoints/userEndpoints';

const ProfileEngagement = ({ route, navigation }: TProfileEngagementStackProps) => {
  const { category } = route.params || {};
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const { data: badgesData, isLoading: isBadgesLoading } = useGetUserBadgesQuery(category || '');
  const { data: leaderboardData, isLoading: isLeaderboardLoading } = useGetLeaderboardByCategoryQuery(category || '');

  console.log("leaderboardData", leaderboardData?.data?.users);


  const mappedBadges = useMemo(() => {
    if (badgesData?.data) {
      const data = badgesData.data;
      const list = [];
      if (data.currentBadgeName) {
        list.push({ id: 'current', badgeText: data.currentBadgeName });
      }
      // Only showing current badge as per user request (don't show next)
      return list;
    }
    return engagementBadgesData;
  }, [badgesData]);

  return (
    <SafeAreaWrapper
      useSafeArea
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={styles.mainContainer}
      statusBarColor={themeColor.primary}
    >
      <StackHeader
        title={category ? category.replace('_', ' ') : "Engagement"}
        titleColor={themeColor.text}
        secondaryText="Watch Video"
        secondaryTextStyle={{
          color: themeColor.secondery,
          textDecorationLine: 'underline',
        }}
      />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {isBadgesLoading ? (
          <ActivityIndicator size="small" color={themeColor.secondery} style={{ marginVertical: 20 }} />
        ) : (
          <MyBadges badges={mappedBadges} />
        )}
        <ProgressBarComponent
          data={engagementProgressData}
          dynamicData={badgesData?.data}
        />
        <PointsBreakdown points={engagementPointsBreakdownData} />
        <YourRanking rankings={leaderboardData?.data?.users} />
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
