import { StyleSheet, Text, View, FlatList } from 'react-native';
import React, { useMemo } from 'react';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { trendingPlayerData } from '@/utils/content.utils';
import TrendingPlayerCard from './TrendingPlayerCard';

import TrendingPlayerSkeleton from '@/components/skelotens/TrendingPlayerSkeleton';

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
      marginTop: 15,
      marginBottom: 30,
      width: '100%',
    },
    title: {
      fontSize: 18,
      fontWeight: 'bold',
      color: themeColor.text,
      marginBottom: 12,
      paddingHorizontal: 16,
    },
    listContent: {
      paddingHorizontal: 16,
    },
  });
