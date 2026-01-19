import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { themeType } from '../../interface/theme.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import StackHeader from '@/components/headers/StackHeader';
import CustomTopTabs from '@/components/headers/CustomTopTabs';
import TeamPediaPointTableScreen from './TeamPideaAcreens/TeamPediaPointTableScreen';
import TeamPediaLeaderBoard from './TeamPideaAcreens/TeamPediaLeaderBoard';
import { useGetTeamPediaStandingsQuery } from '@/service/rtkQuery/endpoints/matchEndpoints';

import TeamPediaSkeleton from '@/components/skelotens/TeamPediaSkeleton';
import { useGetTeamLeaderboardQuery } from '@/service/rtkQuery/endpoints/userEndpoints';

const tabsArray = ['IPL', 'Tribe Leaderboard'];

const TeamPediaScreen = () => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [activeTab, setActiveTab] = useState(0);
  const { data: teamPediaStandingsData, isLoading: isTeamPediaStandingsLoading, isFetching } = useGetTeamPediaStandingsQuery();
  const { data: teamLeaderboardData, isLoading: isTeamLeaderboardLoading, isFetching: isTeamLeaderboardFetching } = useGetTeamLeaderboardQuery();

  const isDataLoading = isTeamPediaStandingsLoading || isFetching;

  return (
    <SafeAreaWrapper
      useSafeArea
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={styles.mainContainer}
      statusBarColor={themeColor.primary}
    >
      <StackHeader
        title="Tribe Pedia"
        titleColor={themeColor.text}
        titleStyle={{ textAlign: 'left' }}
      />
      <View style={styles.stickyTabsContainer}>
        <CustomTopTabs tabs={tabsArray} onTabChange={i => setActiveTab(i)} />
      </View>
      <View style={{ flex: 1, marginBottom: 60 }}>
        {!isDataLoading && (activeTab === 0 && !teamPediaStandingsData) ? (
          <TeamPediaSkeleton />
        ) : (
          <>
            {activeTab === 0 && <TeamPediaPointTableScreen data={teamPediaStandingsData?.standings || []} />}
            {activeTab === 1 && <TeamPediaLeaderBoard data={teamLeaderboardData?.data || []} />}
          </>
        )}

      </View>
    </SafeAreaWrapper>
  );
};
export default TeamPediaScreen;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    mainContainer: {
      flex: 1,
      backgroundColor: themeColor.primary,
    },
    stickyTabsContainer: {
      zIndex: 10,
      backgroundColor: themeColor.primary,
    },
  });
