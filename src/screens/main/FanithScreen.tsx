import { StyleSheet, View, ActivityIndicator } from 'react-native';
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
import { vs } from '@/utils/responsive.utils';

const tabsArray = ['TODAY', 'OVERALL'];

const FanithScreen = () => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );

  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [activeTab, setActiveTab] = useState(0);

  const { data, isLoading } = useGetPointLeaderboardQuery({
    period: activeTab === 0
      ? LeaderboardPeriod.TODAY
      : LeaderboardPeriod.OVERALL,
    page: 1,
    limit: 20,
  });

  const finalLeaderboardData = useMemo(() => {
    const users = data?.data?.users || [];
    const currentUser = data?.data?.currentUser
      ? {
        ...data.data.currentUser,
        rank: data.data.currentUser.rank ?? data.data.currentUserRank ?? 0,
      }
      : undefined;

    if (!currentUser) return users;

    const isInTop10 = users.some(
      user => user.userId === currentUser.userId
    );

    if (isInTop10) {
      return users.map(user => ({
        ...user,
        isCurrentUser: user.userId === currentUser.userId,
      }));
    }

    return [...users, { ...currentUser, isCurrentUser: true }];
  }, [data]);

  return (
    <SafeAreaWrapper
      useSafeArea
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={styles.mainContainer}
      statusBarColor={themeColor.primary}
    >
      <StackHeader
        title="Fanith Leaderboard"
        titleColor={themeColor.text}
        style={{ backgroundColor: themeColor.primary }}
      />

      <CustomTopTabs
        tabs={tabsArray}
        onTabChange={setActiveTab}
        style={{
          width: width * 0.7,
          alignSelf: 'center',
          borderBottomWidth: 0,
        }}
        deviceWidth={width * 0.7}
      />

      <View style={styles.separator} />

      <View style={{ flex: 1 }}>
        {isLoading ? (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color={themeColor.tertiary} />
          </View>
        ) : (
          <FandomLeaderBoard data={finalLeaderboardData} />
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
      backgroundColor: themeColor.primary,
    },
    separator: {
      height: vs(1),
      backgroundColor: themeColor.tertiary,
      bottom: vs(2),
    },
    loader: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
  });
