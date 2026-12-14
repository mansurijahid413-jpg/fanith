import { ScrollView, StyleSheet, RefreshControl } from 'react-native'
import React, { useMemo, useCallback, useRef } from 'react'
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { vs } from '@/utils/responsive.utils';

import { navigate } from '@/utils/navigation.utils';
import { themeType } from '../../interface/theme.type'
import { useSelector } from 'react-redux';
import SafeAreaWrapper from '../../components/hoc/SafeAreaWrapper';
import { RootState } from '@/store';
import MainHeader from '@/components/headers/MainHeader';
import LiveMatches from '@/components/layout/liveMatchLayout/LiveMatches';
import Matchday from '@/components/layout/liveMatchLayout/Matchday';
import HotFeedComponent from '@/components/layout/liveMatchLayout/HotFeedComponent';
import type { SpotlightPost } from '@/components/layout/liveMatchLayout/HomeFeedCard';
import type { TBottomTabStack } from '@/interface/navigation.type';
import FanTribeLeaderBoardComponent from '@/components/layout/liveMatchLayout/FanTribeLeaderBoardComponent';
import TopFanithComponent from '@/components/layout/liveMatchLayout/TopFanithComponent';
import TrendingPlayerComponent from '@/components/layout/liveMatchLayout/TrendingPlayerComponent';
import { MatchStatusFilter, useGetAllMatchesQuery } from '@/service/rtkQuery/endpoints/matchEndpoints';
import type { Sport } from '@/service/rtkQuery/types/match.type';
import {
  useGetPendingMatchPredictionsQuery,
  useGetUpcomingMatchPredictionsQuery,
} from '@/service/rtkQuery/endpoints/matchPredictionEndpoints';
import { useGetFeedQuery } from '@/service/rtkQuery/endpoints/feedEndpoints';
import { useGetUserQuery } from '@/service/rtkQuery/endpoints/authEndpoints';
import { useGetNearMePointLeaderboardQuery, useGetPointLeaderboardQuery } from '@/service/rtkQuery/endpoints/pointsEndpoints';
import { LeaderboardPeriod } from '@/service/config';
import { useGetPlayerLeaderboardQuery, useGetTeamLeaderboardQuery } from '@/service/rtkQuery/endpoints/userEndpoints';
import GuestAuthBottomSheet from '@/components/modals/GuestAuthBottomSheet';
import BottomSheet from '@gorhom/bottom-sheet';

const HomeScreen = () => {
  const navigation = useNavigation<BottomTabNavigationProp<TBottomTabStack, 'HomeScreen'>>();
  const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const { isGuest, token } = useSelector((state: RootState) => state.AuthManager);
  const guestAuthSheetRef = useRef<BottomSheet>(null);
  const {
    data: liveData,
    isLoading: isLiveLoading,
    isFetching: isLiveFetching,
    refetch: refetchLive,
  } = useGetAllMatchesQuery({
    matchStatus: MatchStatusFilter.ONGOING,
  });

  const {
    data: upcomingMatchesData,
    isLoading: upcomingMatchesLoading,
    isFetching: upcomingFetching,
    isError: isUpcomingError,
    refetch: refetchUpcoming,
  } = useGetAllMatchesQuery({
    matchStatus: MatchStatusFilter.SCHEDULED,
  });


  const {
    currentData: upcomingPredictions,
    isError: isPredictionAvailabilityError,
    isFetching: isPredictionAvailabilityFetching,
    refetch: refetchUpcomingPredictions,
  } = useGetUpcomingMatchPredictionsQuery(undefined, { skip: !token });
  const {
    currentData: pendingPredictions,
    isFetching: isPendingPredictionFetching,
    refetch: refetchPendingPredictions,
  } = useGetPendingMatchPredictionsQuery(undefined, { skip: !token });

  const { data: userPostsData, isLoading: userPostsLoading, isFetching: userPostsFetching, refetch: refetchUserPosts } = useGetFeedQuery({
    feedType: 'TRENDING',
  });
  const spotlightPosts = useMemo(() => {
    const posts: SpotlightPost[] = Array.isArray(userPostsData?.data) ? userPostsData.data : [];
    return posts.filter(post => post.postType !== 'POLL' && post.postType !== 'TRIVIA').slice(0, 5);
  }, [userPostsData?.data]);

  const roomSport = liveData?.data?.[0]?.sport ?? upcomingMatchesData?.data?.[0]?.sport;
  const leaderboardSport: Sport = roomSport === 'FOOTBALL' ? 'FOOTBALL' : 'CRICKET';
  const {
    currentData: teamLeaderboardData,
    isLoading: isTeamLeaderboardLoading,
    refetch: refetchTeamLeaderboard
  } = useGetTeamLeaderboardQuery({ sport: leaderboardSport });

  const {
    data: playerLeaderboardData,
    isLoading: isPlayerLeaderboardLoading,
    refetch: refetchPlayerLeaderboard
  } = useGetPlayerLeaderboardQuery();


  const {
    refetch: refetchUser
  } = useGetUserQuery(undefined, { skip: !token || !!isGuest });

  const {
    data: nearLeaderboardData,
    isLoading: isNearLeaderboardLoading,
    isFetching: isNearLeaderboardFetching,
    refetch: refetchNearLeaderboard,
  } = useGetNearMePointLeaderboardQuery({
    period: LeaderboardPeriod.OVERALL,
    window: 5,
  });

  const {
    data: globalLeaderboardData,
    isLoading: isGlobalLeaderboardLoading,
    isFetching: isGlobalLeaderboardFetching,
    refetch: refetchLeaderboard
  } = useGetPointLeaderboardQuery({
    period: LeaderboardPeriod.OVERALL,
    page: 1,
    limit: 20,
  });

  const refreshPredictions = useCallback(() => {
    if (token) {
      refetchUpcomingPredictions();
      refetchPendingPredictions();
    }
  }, [token, refetchUpcomingPredictions, refetchPendingPredictions]);

  const onRefresh = useCallback(() => {
    refetchLive();
    refetchUpcoming();
    refreshPredictions();
    refetchUserPosts();
    if (token && !isGuest) refetchUser();
    refetchNearLeaderboard();
    refetchLeaderboard();
    refetchTeamLeaderboard();
    refetchPlayerLeaderboard();
  }, [token, isGuest, refetchLive, refetchUpcoming, refreshPredictions, refetchUserPosts, refetchUser, refetchNearLeaderboard, refetchLeaderboard, refetchTeamLeaderboard, refetchPlayerLeaderboard]);

  const isRefreshing = isLiveFetching || upcomingFetching || (userPostsFetching && !userPostsLoading) || isPredictionAvailabilityFetching || isPendingPredictionFetching || isNearLeaderboardFetching || isGlobalLeaderboardFetching;



  const liveMatches = useMemo(() => liveData?.data?.slice(0, 5).map(match => ({ ...match, isLive: true })), [liveData]);



  const handleGuestAction = useCallback(() => {
    guestAuthSheetRef.current?.expand();
  }, []);

  useFocusEffect(
    useCallback(() => {
      refetchLive();
      refetchUpcoming();
      refreshPredictions();
    }, [refetchLive, refetchUpcoming, refreshPredictions])
  );



  return (
    <SafeAreaWrapper
      useSafeArea
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={styles.mainContainer}
      statusBarColor={themeColor.primary}
    >
      <MainHeader
        onSearchPress={() => navigate('SearchScreen')}
        onNotificationPress={() => navigate('NotificationScreen')}
        handleGuestAction={handleGuestAction}
      />
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor={themeColor.secondery}
            colors={[themeColor.secondery]}
          />
        }
      >
        <LiveMatches data={liveMatches} isLoading={isLiveLoading} />
        <Matchday
          matches={upcomingMatchesData?.data}
          predictions={token && !isPredictionAvailabilityError ? upcomingPredictions?.data : undefined}
          pendingPredictions={token ? pendingPredictions?.data : undefined}
          isLoading={upcomingMatchesLoading}
          isError={isUpcomingError}
        />
        <HotFeedComponent
          data={spotlightPosts}
          sport={userPostsData?.sport}
          isLoading={userPostsLoading}
          onViewAll={() => navigation.navigate('FeedScreen', { activeFilter: 'Trending' })}
          onGuestAction={handleGuestAction}
          onReactionChange={refetchUserPosts}
        />
        <TopFanithComponent
          nearData={nearLeaderboardData?.data}
          globalData={globalLeaderboardData?.data}
          nearIsLoading={isNearLeaderboardLoading}
          globalIsLoading={isGlobalLeaderboardLoading}
          onSeeAll={() => navigate('FanithScreen')}
        />
        <FanTribeLeaderBoardComponent
          data={teamLeaderboardData?.data?.teams || []}
          isLoading={isTeamLeaderboardLoading}
          onSeeAll={() => navigation.navigate('FanPediaScreen', { isFromHome: true, initialMode: 'team', sport: leaderboardSport })}
        />
        <TrendingPlayerComponent
          playerLeaderboardData={playerLeaderboardData?.data || playerLeaderboardData || []}
          isLoading={isPlayerLeaderboardLoading}
          onSeeAll={() => navigate('FanPediaScreen', { isFromHome: true, initialMode: 'player' })}
        />
      </ScrollView>
      <GuestAuthBottomSheet
        ref={guestAuthSheetRef}
      />
    </SafeAreaWrapper>
  )
}

export default HomeScreen

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    mainContainer: {
      flex: 1,
      backgroundColor: themeColor.primary,
      rowGap: vs(5),
    },
    scrollView: {
      flex: 1,
      marginBottom: vs(60),
    },
  })
