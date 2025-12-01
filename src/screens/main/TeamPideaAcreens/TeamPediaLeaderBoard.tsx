import React, { useMemo } from 'react';
import { View, FlatList, StyleSheet, Text } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import TopThreeLeaderboard from '@/components/layout/teamPediaComponent/TopThreeLeaderboard';
import { fanTribeTabBoardData } from '@/utils/content.utils';
import TeamPointRow from '@/components/layout/teamPediaComponent/TeamPointRow';

const TeamPediaLeaderBoard = () => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const topThree = fanTribeTabBoardData.slice(0, 3);
  const bottomList = fanTribeTabBoardData.slice(3);

  return (
    <View style={styles.container}>
      {/* Top Three */}
      <TopThreeLeaderboard data={topThree} />

      {/* Bottom List */}
      <FlatList
        data={bottomList}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <TeamPointRow item={item} />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
};

export default TeamPediaLeaderBoard;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      backgroundColor: themeColor.primary,
      borderRadius: 18,
      paddingVertical: 15,
      marginTop: 20,
      marginHorizontal: 12,
    },
  });
