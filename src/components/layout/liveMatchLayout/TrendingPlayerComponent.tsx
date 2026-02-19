import { StyleSheet, Text, View, FlatList } from 'react-native';
import React, { useMemo } from 'react';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { trendingPlayerData } from '@/utils/content.utils';
import TrendingPlayerCard from './TrendingPlayerCard';

import TrendingPlayerSkeleton from '@/components/skelotens/TrendingPlayerSkeleton';
import { ms, s, vs } from '@/utils/responsive.utils';
import { fontFamily } from '@/utils/fontIcon.utils';

const TrendingPlayerComponent = ({ playerLeaderboardData, isLoading }: { playerLeaderboardData: any, isLoading?: boolean }) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);


  return (
    <View style={styles.container}>
      <Text style={styles.title}>Trending Players</Text>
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
  });

