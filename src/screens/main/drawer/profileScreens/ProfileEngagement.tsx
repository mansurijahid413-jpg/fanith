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
import { useGetUserBadgesQuery, useGetLeaderboardByCategoryQuery, useGetStreakInfoQuery, useRecoverLostStreaksMutation, useGetOtherUserBadgesQuery } from '@/service/rtkQuery/endpoints/userEndpoints';
import StreakComponent from '@/components/layout/profileCopmponent/StreakComponent';
import { useToast } from 'react-native-toast-notifications';

const ProfileEngagement = ({ route, navigation }: TProfileEngagementStackProps) => {
  const { category, userId } = route.params || {};
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const toast = useToast();

  const { data: badgesData, isLoading: isBadgesLoading } = useGetUserBadgesQuery(category || '');
  const { data: leaderboardData, isLoading: isLeaderboardLoading } = useGetLeaderboardByCategoryQuery(category || '');
  const { data: streakInfoData, isLoading: isStreakInfoLoading } = useGetStreakInfoQuery();
  const [recoverStreaks, { isLoading: isRecovering }] = useRecoverLostStreaksMutation();
  const { data: otherUserBadgesData, isLoading: isOtherUserBadgesLoading } = useGetOtherUserBadgesQuery({ userId: userId || '', category: category || '' });

  console.log("category------>", category);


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
        {category?.toUpperCase() === 'STREAKS' && (
          <StreakComponent
            streakData={streakInfoData}
            isLoading={isRecovering}
            onAction={async () => {
              try {
                const res = await recoverStreaks().unwrap();
                if (res?.success) {
                  toast.show(res?.message || 'Streak recovered successfully!', { type: 'success' });
                } else {
                  toast.show(res?.message || 'Failed to recover streak', { type: 'danger' });
                }
              } catch (error: any) {
                toast.show(error?.data?.message || 'Something went wrong', { type: 'danger' });
              }
            }}
          />
        )}
        <PointsBreakdown points={engagementPointsBreakdownData} />
        {!userId &&
          <YourRanking rankings={leaderboardData?.data?.users} />
        }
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
