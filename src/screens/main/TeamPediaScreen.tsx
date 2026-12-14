import { ScrollView, StyleSheet, Text, View, BackHandler } from 'react-native';
import React, { useMemo, useState, useEffect } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { themeType } from '../../interface/theme.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import StackHeader from '@/components/headers/StackHeader';
import CustomTopTabs from '@/components/headers/CustomTopTabs';
import TeamPediaPointTableScreen from './TeamPideaAcreens/TeamPediaPointTableScreen';
import TeamPediaLeaderBoard from './TeamPideaAcreens/TeamPediaLeaderBoard';
import { useGetTeamLeaderboardQuery } from '@/service/rtkQuery/endpoints/userEndpoints';
import type { Sport } from '@/service/rtkQuery/types/match.type';
import InterNaltionalTeamLeaderBoard from './TeamPideaAcreens/InterNaltionalTeamLeaderBoard';
import { fontFamily } from '@/utils/fontIcon.utils';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';

const tabsArray = ['FANTRIBE', 'LEAGUES', "TEAMS"];


const TeamPediaScreen = () => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { isFromHome } = route.params || {};
  const sport: Sport = route.params?.sport === 'FOOTBALL' ? 'FOOTBALL' : 'CRICKET';
  const [activeTab, setActiveTab] = useState(0);
  const { currentData: teamLeaderboardData } = useGetTeamLeaderboardQuery({ sport });

  // Hardware back handler
  useEffect(() => {
    const backAction = () => {
      if (isFromHome) {
        navigation.navigate('DrawerStack', {
          screen: 'TabStack',
          params: { screen: 'HomeScreen' }
        });
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [isFromHome, navigation]);

  console.log("isFromHome", isFromHome);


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
        onBackPress={() => {
          if (isFromHome) {
            navigation.navigate('DrawerStack', {
              screen: 'TabStack',
              params: { screen: 'HomeScreen' }
            } as any);
          } else {
            navigation.goBack();
          }
        }}
      />
      <View style={styles.stickyTabsContainer}>
        <CustomTopTabs tabs={tabsArray} onTabChange={i => setActiveTab(i)} textStyle={{ color: fontFamily.semifont }} />
      </View>
      <View style={{ flex: 1, marginBottom: vs(60) }}>
        <>
          {activeTab === 0 && <TeamPediaLeaderBoard key={sport} data={teamLeaderboardData?.data} sport={sport} />}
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
