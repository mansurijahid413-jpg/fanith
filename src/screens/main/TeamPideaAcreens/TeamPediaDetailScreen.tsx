import { StyleSheet, Text, View } from 'react-native';
import React, { useState } from 'react';
import TeamDetailHeader from '@/components/headers/TeamDetailHeader';
import { useSelector } from 'react-redux';
import { useMemo } from 'react';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import { TTeamPediaDetailScreenStackProps } from '@/interface/navigation.type';
import StackHeader from '@/components/headers/StackHeader';
import { teamDetailData } from '@/utils/content.utils';
import CustomTopTabs from '@/components/headers/CustomTopTabs';
const tabsArray = ['PROFILE', 'FEED', 'STATS'];

const TeamPediaDetailScreen = ({ route }: TTeamPediaDetailScreenStackProps) => {
  const { teamId } = route.params || {};
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [activeTab, setActiveTab] = useState(0);

  return (
    <SafeAreaWrapper
      useSafeArea
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={styles.mainContainer}
      statusBarColor={themeColor.primary}
    >
      <StackHeader
        title="Team Pedia"
        titleStyle={{ textAlign: 'left' }}
        style={{ height: 45 }}
        titleColor={themeColor.text}
      />
      <TeamDetailHeader item={teamDetailData} />
      <CustomTopTabs tabs={tabsArray} onTabChange={i => setActiveTab(i)} />
      <View style={styles.tabContentContainer}>
        {activeTab === 0 && (
          <Text style={{ color: themeColor.text }}>PROFILE</Text>
        )}
        {activeTab === 1 && (
          <Text style={{ color: themeColor.text }}>FEED</Text>
        )}
        {activeTab === 2 && (
          <Text style={{ color: themeColor.text }}>STATS</Text>
        )}
      </View>
    </SafeAreaWrapper>
  );
};

export default TeamPediaDetailScreen;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    mainContainer: {
      flex: 1,
      backgroundColor: themeColor.primary,
      rowGap: 10,
    },
    tabContentContainer: {
      flex: 1,
      backgroundColor: themeColor.primary,
    },
  });
