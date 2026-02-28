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
import WeeklyChallengeComponent from '@/components/layout/profileCopmponent/WeeklyChallengeComponent';
import {
  engagementBadgesData,
  engagementProgressData,
  engagementPointsBreakdownData,
} from '@/utils/content.utils';
import StackHeader from '@/components/headers/StackHeader';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import {
  useGetUserBadgesQuery,
  useGetLeaderboardByCategoryQuery,
  useGetStreakInfoQuery,
  useRecoverLostStreaksMutation,
  useRecoverPostStreaksMutation,
  useGetOtherUserBadgesQuery,
} from '@/service/rtkQuery/endpoints/userEndpoints';
import StreakComponent from '@/components/layout/profileCopmponent/StreakComponent';
import PredictionStreakComponent from '@/components/layout/profileCopmponent/PredictionStreakComponent';
import { useToast } from 'react-native-toast-notifications';
import { useGetCategoryPointBreakdownQuery, useGetOtherUserStreakInfoQuery, useGetWeeklyChallengeQuery } from '@/service/rtkQuery/endpoints/gameRoomEndpoints';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';

const formatCategory = (cat: string) => {
  if (!cat) return '';
  const mappings: { [key: string]: string } = {
    GAME_ROOM: 'Fan Room',
    FAN_PEDIA: 'Fan Pedia',
    GENERAL_FEED: 'Fan Board',
    STREAKS: 'Fan Pulse',
    STREAK: 'Fan Pulse',
  };

  const upperCat = cat.toUpperCase();
  if (mappings[upperCat]) {
    return mappings[upperCat];
  }

  return cat
    .split('_')
    .map(word => {
      if (word.toLowerCase() === 'fan') return 'Fan';
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
};

const ProfileEngagement = ({ route, navigation }: TProfileEngagementStackProps) => {
  const { category, userId } = route.params || {};
  const { user } = useSelector((state: RootState) => state.AuthManager);

  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );

  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const toast = useToast();

  const isOtherUser = Boolean(userId) && user?.id !== userId;


  // -------------------- BADGES API --------------------
  const {
    data: badgesData,
    isLoading: isBadgesLoading,
  } = useGetUserBadgesQuery(category || '', {
    skip: isOtherUser,
  });

  console.log("badgesData--->", badgesData);


  const {
    data: otherUserBadgesData,
    isLoading: isOtherUserBadgesLoading,
  } = useGetOtherUserBadgesQuery(
    { userId: userId || '', category: category || '' },
    { skip: !isOtherUser },
  );

  const finalBadgesData = isOtherUser ? otherUserBadgesData : badgesData;
  const finalBadgesLoading = isOtherUser
    ? isOtherUserBadgesLoading
    : isBadgesLoading;

  // -------------------- OTHER APIs --------------------
  const { data: leaderboardData } =
    useGetLeaderboardByCategoryQuery(category || '');

  const { data: streakInfoData } = useGetStreakInfoQuery();

  console.log("streakInfoDatjja---->", streakInfoData);



  const {
    data: otherUserStreakInfoData,
    isLoading: isOtherUserStreakInfoLoading,
  } = useGetOtherUserStreakInfoQuery({ userId: userId || '' });

  const finalStreakData = isOtherUser
    ? otherUserStreakInfoData
    : streakInfoData;


  const [recoverStreaks, { isLoading: isRecovering }] =
    useRecoverLostStreaksMutation();

  const [recoverPostStreaks, { isLoading: isRecoveringPost }] =
    useRecoverPostStreaksMutation();

  // -------------------- MAPPED BADGES --------------------
  const mappedBadges = useMemo(() => {
    if (finalBadgesData?.data) {
      const data = finalBadgesData.data;

      // If history exists, map all badges from history
      if (data.badgeHistory && Array.isArray(data.badgeHistory) && data.badgeHistory.length > 0) {
        return data.badgeHistory.map((item: any) => ({
          id: item.id,
          badgeText: item.badgeName,
          currentBadgeImageUrl: item.badgeImageUrl,
        }));
      }

      const list: { id: string; badgeText: string; currentBadgeImageUrl?: string }[] = [];

      if (data.currentBadgeName) {
        list.push({
          id: 'current',
          badgeText: data.currentBadgeName,
          currentBadgeImageUrl: data.currentBadgeImageUrl,
        });
      }

      return list;
    }

    return engagementBadgesData;
  }, [finalBadgesData]);


  // console.log("finalBadgesData", finalBadgesData);


  // ------------------ POINT BREAKDOWN ------------------

  const { data: pointBreakdownData } = useGetCategoryPointBreakdownQuery(
    { category: category as string, userId: userId as string },
    { skip: !userId || !category }
  );



  // ------------- WEEKLY CHALLENGE -------------

  const { data: weeklyChallengeData } = useGetWeeklyChallengeQuery(
    { category: category as string },
    { skip: !category }
  );


  console.log("weeklyChallengeData----->", weeklyChallengeData);



  return (
    <SafeAreaWrapper
      useSafeArea
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={styles.mainContainer}
      statusBarColor={themeColor.primary}
    >
      <StackHeader
        title={category ? formatCategory(category) : 'Engagement'}
        titleColor={themeColor.text}
        secondaryText="Watch Video"
        secondaryTextStyle={{
          color: themeColor.secondery,
          textDecorationLine: 'underline',
        }}
      />

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {finalBadgesLoading ? (
          <ActivityIndicator
            size="small"
            color={themeColor.secondery}
            style={{ marginVertical: vs(20) }}
          />
        ) : (
          <MyBadges badges={mappedBadges} />
        )}

        <ProgressBarComponent
          data={engagementProgressData}
          dynamicData={finalBadgesData?.data}
        />


        {category?.toUpperCase() === 'STREAKS' && (
          <>
            <StreakComponent
              title="Daily Check In Streak"
              streakData={finalStreakData?.data?.checkInStreak}
              isLoading={isRecovering}
              onAction={async () => {
                try {
                  const res = await recoverStreaks().unwrap();
                  if (res?.success) {
                    toast.show(res?.message || 'Streak recovered successfully!', {
                      type: 'success',
                    });
                  } else {
                    toast.show(res?.message || 'Failed to recover streak', {
                      type: 'danger',
                    });
                  }
                } catch (error: any) {
                  toast.show(
                    error?.data?.message || 'Something went wrong',
                    { type: 'danger' },
                  );
                }
              }}
            />
            <StreakComponent
              title="Post Streak"
              streakData={finalStreakData?.data?.postStreak}
              isLoading={isRecoveringPost}
              onAction={async () => {
                try {
                  const res = await recoverPostStreaks().unwrap();
                  if (res?.success) {
                    toast.show(res?.message || 'Post streak recovered successfully!', {
                      type: 'success',
                    });
                  } else {
                    toast.show(res?.message || 'Failed to recover post streak', {
                      type: 'danger',
                    });
                  }
                } catch (error: any) {
                  toast.show(
                    error?.data?.message || 'Something went wrong',
                    { type: 'danger' },
                  );
                }
              }}
            />
            {finalStreakData?.data?.predictionStreak && (
              <PredictionStreakComponent
                correctCount={finalStreakData.data.predictionStreak.correctCount}
                onViewPrediction={() => navigation.navigate('AllPredictionScreen')}
              />
            )}
          </>
        )}

        <PointsBreakdown data={pointBreakdownData?.data} />

        {!isOtherUser && (
          <YourRanking rankings={leaderboardData?.data?.users} />
        )}

        {weeklyChallengeData?.data && (
          <WeeklyChallengeComponent data={weeklyChallengeData.data} />
        )}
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
