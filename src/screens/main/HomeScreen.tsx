import { ScrollView, StyleSheet, Text, View } from 'react-native'
import React, { useMemo } from 'react'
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
import { useGetTeamDataQuery } from '@/service/rtkQuery/endpoints/authEndpoints';
const HomeScreen = () => {
  const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const { data: teamData, isLoading, error } = useGetTeamDataQuery({});
  console.log("teamData---0---->", teamData);

  return (
    <SafeAreaWrapper
      useSafeArea
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={styles.mainContainer}
      statusBarColor={themeColor.primary}
    >
      <MainHeader
        onSearchPress={() => console.log('Search pressed')}
        onNotificationPress={() => console.log('Notification pressed')}
      />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <LiveMatches />
        <HotFeedComponent />
        <TopFanithComponent />
        <FanTribeLeaderBoardComponent />
        <TrendingPlayerComponent />
      </ScrollView>
    </SafeAreaWrapper>
  )
}

export default HomeScreen

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    mainContainer: {
      flex: 1,
      backgroundColor: themeColor.primary,
      rowGap: 10,
    },
    scrollView: {
      flex: 1,
      marginBottom: 60,
    },
  })