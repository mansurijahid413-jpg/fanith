import { StyleSheet, Text, View, FlatList, TouchableOpacity } from 'react-native';
import React, { useMemo, useState } from 'react';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { trendingPlayerData } from '@/utils/content.utils';
import TrendingPlayerCard from './TrendingPlayerCard';

import TrendingPlayerSkeleton from '@/components/skelotens/TrendingPlayerSkeleton';
import { ms, s, vs } from '@/utils/responsive.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import { RIghtArrowIcon } from '@/assets/svg/SettingScreenSvg';
import { InfoIcon } from '@/assets/svg/MainSvg';
import Tooltip from 'react-native-walkthrough-tooltip';

const TrendingPlayerComponent = ({ playerLeaderboardData, isLoading, onSeeAll }: { playerLeaderboardData: any, isLoading?: boolean, onSeeAll?: () => void }) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [showTooltip, setShowTooltip] = useState(false);


  return (
    <View style={styles.container}>
      {/* <Text style={styles.title}>Trending Players</Text> */}
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: s(5) }}>
          <Text style={[styles.title, { paddingHorizontal: 0 }]}>Trending Players</Text>
          <Tooltip
            isVisible={showTooltip}
            content={
              <View>
                <Text style={styles.tooltipText}>
                  Players trend when fans tag them in posts. The more a player gets tagged, the higher they rank here. Tag your favourite player in your next post and add to their count.{' '}
                  {/* <Text style={styles.watchVideoText}>Watch Video</Text> */}
                </Text>
              </View>
            }
            placement="bottom"
            onClose={() => setShowTooltip(false)}
            backgroundColor="transparent"
            contentStyle={styles.tooltipContent}
          >
            <TouchableOpacity onPress={() => setShowTooltip(true)} style={{ marginTop: vs(2) }}>
              <InfoIcon />
            </TouchableOpacity>
          </Tooltip>
        </View>
        <TouchableOpacity onPress={onSeeAll} style={styles.seeAllContainer}>
          <Text style={styles.seeAll}>See all</Text>
          <RIghtArrowIcon fill={themeColor.text} height={10} width={10} />
        </TouchableOpacity>
      </View >
      {
        isLoading ? (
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
    </View >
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
    tooltipContent: {
      backgroundColor: '#1c1c1ede',
      padding: ms(12),
      width: ms(250),
      borderWidth: 1,
      borderColor: themeColor.gray,
      borderRadius: 10
    },
    tooltipText: {
      color: '#FFFFFF',
      fontFamily: fontFamily.mediumfont,
      fontSize: ms(12),
      lineHeight: ms(18),
    },
    watchVideoText: {
      color: themeColor.secondery,
      fontFamily: fontFamily.mediumfont,
      textDecorationLine: 'underline',
    },
  });

