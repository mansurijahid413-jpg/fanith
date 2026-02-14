import React, { useMemo } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import FanTribeLeaderBoardCard from './FanTribeLeaderBoardCard';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';

import FanTribeLeaderBoardSkeleton from '@/components/skelotens/FanTribeLeaderBoardSkeleton';
import { RIghtArrowIcon } from '@/assets/svg/SettingScreenSvg';
import { ms, s, vs } from '@/utils/responsive.utils';

const FanTribeLeaderBoardComponent = ({ data, isLoading, onSeeAll }: { data: any, isLoading?: boolean, onSeeAll?: () => void }) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);


  return (
    <View style={styles.container}>
      {!isLoading && (
        <View style={styles.header}>
          <Text style={styles.title}>Fan Tribe Leaderboard</Text>
          <TouchableOpacity onPress={onSeeAll} style={styles.seeAllContainer}>
            <Text style={styles.seeAll}>See all</Text>
            <RIghtArrowIcon fill={themeColor.text} height={10} width={10} />
          </TouchableOpacity>
        </View>
      )}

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
      marginTop: vs(10),
    },
    headerRow: {
      paddingHorizontal: s(16),
      // marginBottom: 5,
    },
    title: {
      fontSize: ms(18),
      color: themeColor.text,
      fontFamily: fontFamily.semifont,
    },
    listContainer: {
      width: '100%',
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: s(16),
    },
    cardWrapper: {
      alignItems: 'center',
    },
    listContent: {
      paddingHorizontal: s(16),
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: s(16),
    },
    seeAllContainer: {
      paddingHorizontal: s(10),
      paddingVertical: vs(5),
      borderWidth: 1,
      borderColor: themeColor.text,
      borderRadius: s(20),
      flexDirection: 'row',
      alignItems: 'center',
      gap: s(5),
    },
    seeAll: {
      color: themeColor.secondery,
      fontSize: ms(12),
      fontFamily: fontFamily.semifont,
    },
  });

