import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import FanTribeLeaderBoardCard from './FanTribeLeaderBoardCard';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';

import FanTribeLeaderBoardSkeleton from '@/components/skelotens/FanTribeLeaderBoardSkeleton';
import { RIghtArrowIcon } from '@/assets/svg/SettingScreenSvg';
import { ms, s, vs } from '@/utils/responsive.utils';
import { InfoIcon } from '@/assets/svg/MainSvg';
import Tooltip from 'react-native-walkthrough-tooltip';

const FanTribeLeaderBoardComponent = ({ data, isLoading, onSeeAll }: { data: any, isLoading?: boolean, onSeeAll?: () => void }) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [showTooltip, setShowTooltip] = useState(false);


  return (
    <View style={styles.container}>
      {!isLoading && (
        <View style={styles.header}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: s(5) }}>
            <Text style={styles.title}>Fan Tribe Leaderboard</Text>
            <Tooltip
              isVisible={showTooltip}
              content={
                <View>
                  <Text style={styles.tooltipText}>
                    Every team has a tribe. When you post in the Game Room or tag your team in the feed, your points go to your tribe's total. Support your team — every post counts.{' '}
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
      )}

      {
        isLoading ? (
          <FanTribeLeaderBoardSkeleton />
        ) : (
          <View style={styles.listContainer}>
            {data?.slice(0, 3).map((item: any) => (
              <View key={item.id} style={styles.cardWrapper}>
                <FanTribeLeaderBoardCard item={item} />
              </View>
            ))}
          </View>
        )
      }
    </View >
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

