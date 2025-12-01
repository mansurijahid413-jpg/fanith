import React, { useMemo } from 'react';
import { View, FlatList, StyleSheet, Text, Image } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import TopThreeLeaderboard from '@/components/layout/teamPediaComponent/TopThreeLeaderboard';
import { fanTribeTabBoardData } from '@/utils/content.utils';
import { fontFamily } from '@/utils/fontIcon.utils';

const TeamPediaLeaderBoard = () => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const topThree = fanTribeTabBoardData.slice(0, 3);
  const bottomList = fanTribeTabBoardData.slice(3);

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.rowContainer}>
      <Text style={styles.rank}>{item.sr}</Text>
      <Image source={item.logo} style={styles.logo} />
      <Text style={styles.teamName} numberOfLines={1}>
        {item.teamFull}
      </Text>
      <Text style={styles.points}>{item.pts} pts</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.podiumContainer}>
        <TopThreeLeaderboard data={topThree} />
      </View>

      <View style={styles.listContainer}>
        <FlatList
          data={bottomList}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{}}
        />
      </View>
    </View>
  );
};

export default TeamPediaLeaderBoard;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: themeColor.primary,
    },
    podiumContainer: {
      bottom: 0,
      justifyContent: 'flex-end',
      alignItems: 'center',
    },
    listContainer: {
      flex: 1,
      backgroundColor: themeColor.primary,
      borderTopLeftRadius: 32,
      borderTopRightRadius: 32,
      paddingHorizontal: 16,
      overflow: 'hidden',
      paddingTop: 20,
      borderWidth: 0.5,
      borderColor: themeColor.primaryLight,
    },
    // Row Styles
    rowContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: themeColor.primaryLight,
      borderRadius: 12,
      paddingVertical: 14,
      paddingHorizontal: 16,
      marginBottom: 12,
    },
    rank: {
      width: 24,
      fontSize: 14,
      color: themeColor.text,
      fontFamily: fontFamily.normalfont,
    },
    logo: {
      width: 32,
      height: 32,
      resizeMode: 'contain',
      marginRight: 12,
    },
    teamName: {
      flex: 1,
      fontSize: 14,
      color: themeColor.text,
      fontFamily: fontFamily.normalfont,
      marginRight: 8,
    },
    points: {
      fontSize: 14,
      color: themeColor.text,
      fontFamily: fontFamily.normalfont,
    },
  });
