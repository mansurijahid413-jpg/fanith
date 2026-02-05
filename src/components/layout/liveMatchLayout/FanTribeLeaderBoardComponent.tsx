import React, { useMemo } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import FanTribeLeaderBoardCard from './FanTribeLeaderBoardCard';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';

import FanTribeLeaderBoardSkeleton from '@/components/skelotens/FanTribeLeaderBoardSkeleton';

const FanTribeLeaderBoardComponent = ({ data, isLoading }: { data: any, isLoading?: boolean }) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);


  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Fan Tribe Leaderboard</Text>
      </View>

      {isLoading ? (
        <FanTribeLeaderBoardSkeleton />
      ) : (
        <View style={styles.listContainer}>
          {data?.slice(0, 3).map((item: any) => (
            <View key={item.id} style={styles.cardWrapper}>
              <FanTribeLeaderBoardCard item={item} />
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

export default FanTribeLeaderBoardComponent;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      marginVertical: 16,
    },
    headerRow: {
      paddingHorizontal: 16,
      marginBottom: 5,
    },
    title: {
      fontSize: 20,
      color: themeColor.text,
      fontFamily: fontFamily.semifont,
      fontWeight: '600',
    },
    listContainer: {
      width: '100%',
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
    },
    cardWrapper: {
      alignItems: 'center',
    },
    listContent: {
      paddingHorizontal: 16,
    },
  });
