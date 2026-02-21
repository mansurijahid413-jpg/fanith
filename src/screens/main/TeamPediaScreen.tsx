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
import { useGetTeamLeaderboardQuery } from '@/service/rtkQuery/endpoints/userEndpoints';
import InterNaltionalTeamLeaderBoard from './TeamPideaAcreens/InterNaltionalTeamLeaderBoard';
import { fontFamily } from '@/utils/fontIcon.utils';

const tabsArray = ['FANTRIBE', 'LEAGUES', "TEAMS"];


const TeamPediaScreen = () => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [activeTab, setActiveTab] = useState(0);
  const { data: teamLeaderboardData, isLoading: isTeamLeaderboardLoading, isFetching: isTeamLeaderboardFetching } = useGetTeamLeaderboardQuery();

  console.log("teamLeaderboardData--->", teamLeaderboardData);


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
        <CustomTopTabs tabs={tabsArray} onTabChange={i => setActiveTab(i)} textStyle={{ color: fontFamily.semifont }} />
      </View>
      <View style={{ flex: 1, marginBottom: 60 }}>
        <>
          {activeTab === 0 && <TeamPediaLeaderBoard data={teamLeaderboardData?.data || []} />}
          {activeTab === 1 && <TeamPediaPointTableScreen />}
          {activeTab === 2 && <InterNaltionalTeamLeaderBoard />}
        </>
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
