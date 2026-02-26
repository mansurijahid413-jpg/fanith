import { StyleSheet, Text, View, FlatList, TouchableOpacity } from 'react-native';
import React, { useMemo } from 'react';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { trendingPlayerData } from '@/utils/content.utils';
import TrendingPlayerCard from './TrendingPlayerCard';

import TrendingPlayerSkeleton from '@/components/skelotens/TrendingPlayerSkeleton';
import { ms, s, vs } from '@/utils/responsive.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import { RIghtArrowIcon } from '@/assets/svg/SettingScreenSvg';

const TrendingPlayerComponent = ({ playerLeaderboardData, isLoading, onSeeAll }: { playerLeaderboardData: any, isLoading?: boolean, onSeeAll?: () => void }) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);


  return (
    <View style={styles.container}>
      {/* <Text style={styles.title}>Trending Players</Text> */}
      <View style={styles.header}>
        <Text style={styles.title}>Fan Tribe Leaderboard</Text>
        <TouchableOpacity onPress={onSeeAll} style={styles.seeAllContainer}>
          <Text style={styles.seeAll}>See all</Text>
          <RIghtArrowIcon fill={themeColor.text} height={10} width={10} />
        </TouchableOpacity>
      </View>
      {isLoading ? (
        <TrendingPlayerSkeleton />
      ) : (
        <FlatList
          data={playerLeaderboardData?.slice(0, 10)}
          renderItem={({ item }) => <TrendingPlayerCard item={item} />}
          keyExtractor={item => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
};

export default TrendingPlayerComponent;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      marginTop: vs(5),
      marginBottom: vs(30),
      width: '100%',
    },
    title: {
      fontSize: ms(18),
      color: themeColor.text,
      fontFamily: fontFamily.semifont,
      marginBottom: vs(8),
      paddingHorizontal: s(16),
    },
    listContent: {
      paddingHorizontal: s(16),
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: s(10),
      marginBottom: vs(10)
    },
    seeAllContainer: {
      paddingHorizontal: s(8),
      borderWidth: 1,
      borderColor: themeColor.text,
      borderRadius: 20,
      flexDirection: 'row',
      alignItems: 'center',
      columnGap: s(5)
    },
    seeAll: {
      color: themeColor.secondery,
      fontFamily: fontFamily.mediumfont,
      fontSize: ms(14),
      marginTop: 2
    },
  });

