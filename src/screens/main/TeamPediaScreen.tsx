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

const tabsArray = ['IPL', 'FANTRIBE'];

const TeamPediaScreen = () => {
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
        titleColor={themeColor.text}
        titleStyle={{ textAlign: 'left' }}
      />

      {/* ✅ Sticky Tabs */}
      <View style={styles.stickyTabsContainer}>
        <CustomTopTabs tabs={tabsArray} onTabChange={i => setActiveTab(i)} />
      </View>

      {/* Scrollable Content */}
      <View style={{ flex: 1, marginBottom: 60 }}>
        {activeTab === 0 && <TeamPediaPointTableScreen />}
        {activeTab === 1 && <TeamPediaLeaderBoard />}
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

    // ⭐ Keeps tab fixed on top
    stickyTabsContainer: {
      zIndex: 10,
      backgroundColor: themeColor.primary,
    },
  });
