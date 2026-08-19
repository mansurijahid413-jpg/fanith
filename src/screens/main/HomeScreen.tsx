import { ScrollView, StyleSheet, RefreshControl } from 'react-native'
import React, { useMemo, useCallback, useRef, useEffect } from 'react'
import { useFocusEffect } from '@react-navigation/native';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';

import { navigate } from '@/utils/navigation.utils';
import { themeType } from '../../interface/theme.type'
import { useSelector } from 'react-redux';
import SafeAreaWrapper from '../../components/hoc/SafeAreaWrapper';
import { RootState } from '@/store';
import MainHeader from '@/components/headers/MainHeader';
import LiveMatches from '@/components/layout/liveMatchLayout/LiveMatches';
import HotFeedComponent from '@/components/layout/liveMatchLayout/HotFeedComponent';
import FanTribeLeaderBoardComponent from '@/components/layout/liveMatchLayout/FanTribeLeaderBoardComponent';
import TopFanithComponent from '@/components/layout/liveMatchLayout/TopFanithComponent';
import TrendingPlayerComponent from '@/components/layout/liveMatchLayout/TrendingPlayerComponent';
import { MatchStatusFilter, useGetAllMatchesQuery, useGetLiveMatchesQuery, useGetUpcomingMatchesQuery } from '@/service/rtkQuery/endpoints/matchEndpoints';
import { useGetFeedQuery, useGetUserPostsQuery } from '@/service/rtkQuery/endpoints/feedEndpoints';
import { useGetUserQuery } from '@/service/rtkQuery/endpoints/authEndpoints';
import { useGetNearMePointLeaderboardQuery, useGetPointLeaderboardQuery } from '@/service/rtkQuery/endpoints/pointsEndpoints';
import { LeaderboardPeriod } from '@/service/config';
import { useGetPlayerLeaderboardQuery, useGetTeamLeaderboardQuery } from '@/service/rtkQuery/endpoints/userEndpoints';
import GuestAuthBottomSheet from '@/components/modals/GuestAuthBottomSheet';
import BottomSheet from '@gorhom/bottom-sheet';
import { MetaEvents } from '@/utils/metaEvents';

const HomeScreen = () => {
  const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const { isGuest, user, token } = useSelector((state: RootState) => state.AuthManager);
  // console.log("tokenpppp------->", token);





  const guestAuthSheetRef = useRef<BottomSheet>(null);
  const {
    data: liveData,
    isLoading: isLiveLoading,
    isFetching: isLiveFetching,
    isError: isLiveError,
    error: liveError,
    refetch: refetchLive,
  } = useGetAllMatchesQuery({
    matchStatus: MatchStatusFilter.ONGOING,
  });

  // console.log("liveData----0>", liveError);


  const {
    data: upcomingMatchesData,
    isLoading: upcomingMatchesLoading,
    isFetching: upcomingFetching,
    refetch: refetchUpcoming,
  } = useGetAllMatchesQuery({
    matchStatus: MatchStatusFilter.SCHEDULED,
  });


  console.log("upcomingMatchesData----0>", upcomingMatchesData);

  const { data: userPostsData, isLoading: userPostsLoading, isFetching: userPostsFetching, refetch: refetchUserPosts } = useGetFeedQuery({
    feedType: 'TRENDING',
  });

  const {
    data: teamLeaderboardData,
    isLoading: isTeamLeaderboardLoading,
    isFetching: isTeamLeaderboardFetching,
    refetch: refetchTeamLeaderboard
  } = useGetTeamLeaderboardQuery();

  const {
    data: playerLeaderboardData,
    isLoading: isPlayerLeaderboardLoading,
    isFetching: isPlayerLeaderboardFetching,
    refetch: refetchPlayerLeaderboard
  } = useGetPlayerLeaderboardQuery();


  const {
    refetch: refetchUser
  } = useGetUserQuery(undefined);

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

  const onRefresh = useCallback(() => {
    refetchLive();
    refetchUpcoming();
    refetchUserPosts();
    refetchUser();
    refetchNearLeaderboard();
    refetchLeaderboard();
    refetchTeamLeaderboard();
    refetchPlayerLeaderboard();
  }, [refetchLive, refetchUpcoming, refetchUserPosts, refetchUser, refetchNearLeaderboard, refetchLeaderboard, refetchTeamLeaderboard, refetchPlayerLeaderboard]);

  const isRefreshing = isLiveFetching || upcomingFetching || isNearLeaderboardFetching || isGlobalLeaderboardFetching;



  const mergedMatches = useMemo(() => {
    const live = Array.isArray(liveData) ? liveData.map(m => ({ ...m, isLive: true })) : [];
    const upcoming = Array.isArray(upcomingMatchesData) ? upcomingMatchesData.map(m => ({ ...m, isLive: false })) : [];
    return [...live, ...upcoming];
  }, [liveData, upcomingMatchesData]);



  const handleGuestAction = useCallback(() => {
    guestAuthSheetRef.current?.expand();
  }, []);

  useFocusEffect(
    useCallback(() => {
      refetchLive();
      refetchUpcoming();
    }, [refetchLive, refetchUpcoming])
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
        <LiveMatches data={mergedMatches.slice(0, 5)} isLoading={isLiveLoading || upcomingMatchesLoading} />
        <HotFeedComponent
          data={userPostsData?.data?.filter((item: any) => item.postType !== 'POLL' && item.postType !== 'TRIVIA').slice(0, 5)}
          isLoading={userPostsLoading}
          isFetching={userPostsFetching}
          refetch={refetchUserPosts}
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
          onSeeAll={() => navigate('FanPediaScreen', { isFromHome: true, initialMode: 'team' })}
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
