import { StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import React, { useMemo, useState } from 'react';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import StackHeader from '@/components/headers/StackHeader';
import CustomTopTabs from '@/components/headers/CustomTopTabs';
import { width } from '@/utils/helper.utils';
import FandomLeaderBoard from '@/components/layout/fanithComponent/FandomLeaderBoard';
import { useGetPointLeaderboardQuery } from '@/service/rtkQuery/endpoints/pointsEndpoints';
import { LeaderboardPeriod } from '@/service/config';

const tabsArray = ['TODAY', 'OVERALL'];

const FanithScreen = () => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [activeTab, setActiveTab] = useState(0);

  const { data: leaderboardData, isLoading, error } = useGetPointLeaderboardQuery({
    period: activeTab === 0 ? LeaderboardPeriod.TODAY : LeaderboardPeriod.OVERALL,
  });

  console.log('leaderboardData:-----', leaderboardData);

  return (
    <SafeAreaWrapper
      useSafeArea
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={styles.mainContainer}
      statusBarColor={themeColor.primaryLight}
    >
      <StackHeader
        title="Fanith Leaderboard"
        titleColor={themeColor.text}
        titleStyle={{ textAlign: 'left' }}
        style={{ backgroundColor: themeColor.primaryLight }}
      />
      <CustomTopTabs
        tabs={tabsArray}
        onTabChange={i => setActiveTab(i)}
        style={{
          width: width * 0.7,
          alignSelf: 'center',
          borderBottomWidth: 0,
        }}
        deviceWidth={width * 0.7}
      />
      <View
        style={{
          height: 1,
          backgroundColor: themeColor.tertiary,
          bottom: 2,
        }}
      />
      <View style={{ flex: 1, marginBottom: 60 }}>
        {isLoading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color={themeColor.tertiary} />
          </View>
        ) : (
          <FandomLeaderBoard data={leaderboardData?.data?.topUsers || []} />
        )}
      </View>
    </SafeAreaWrapper>
  );
};

export default FanithScreen;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    mainContainer: {
      flex: 1,
      backgroundColor: themeColor.primaryLight,
    },
  });
