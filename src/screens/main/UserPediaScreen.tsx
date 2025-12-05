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
import PlayerPediaList from '@/components/layout/playerPediaComponent/PlayerPediaList';

const UserPediaScreen = () => {
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  return (
    <SafeAreaWrapper
      useSafeArea
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={styles.mainContainer}
      statusBarColor={themeColor.primary}
    >
      <StackHeader
        title="Player Pedia"
        titleColor={themeColor.text}
        titleStyle={{ textAlign: 'left' }}
      />
      <View style={{ flex: 1, marginBottom: 60 }}>
        <PlayerPediaList />
      </View>
    </SafeAreaWrapper>
  );
};
export default UserPediaScreen;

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
