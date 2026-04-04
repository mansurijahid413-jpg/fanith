import React, { useMemo, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import FanithUserCard from './FanithUserCard';
import { fontFamily } from '@/utils/fontIcon.utils';
import TopFanithSkeleton from '@/components/skelotens/TopFanithSkeleton';
import { RIghtArrowIcon } from '@/assets/svg/SettingScreenSvg';
import { ms, s, vs } from '@/utils/responsive.utils';
import { InfoIcon } from '@/assets/svg/MainSvg';
import Tooltip from 'react-native-walkthrough-tooltip';

interface TopFanithComponentProps {
  data?: any[];
  isLoading?: boolean;
  onSeeAll?: () => void;
}

const TopFanithComponent = ({ data, isLoading, onSeeAll }: TopFanithComponentProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <View style={styles.container}>
      {!isLoading && (
        <View style={styles.header}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: s(5) }}>
            <Text style={styles.title}>FanZen</Text>
            <Tooltip
              isVisible={showTooltip}
              content={
                <View>
                  <Text style={styles.tooltipText}>
                    These are the Top 5 fans on Fanith right now, ranked by points. Points are earned every time you post, react, predict, or engage. The more you participate, the higher you climb.{' '}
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
            <RIghtArrowIcon fill={themeColor.text} height={11} width={6} />
          </TouchableOpacity>
        </View >
      )}
      {
        isLoading ? (
          <TopFanithSkeleton />
        ) : (
          <FlatList
            data={data?.slice(0, 5)}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            keyExtractor={(item) => item.userId}
            renderItem={({ item }) => (
              <FanithUserCard item={{ ...item, badgeUrl: item.overallBadgeImageUrl }} />
            )}
            ItemSeparatorComponent={() => <View style={{ width: s(42) }} />}
          />
        )
      }
    </View >
  );
};

export default TopFanithComponent;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      marginVertical: vs(15),
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: s(16),
      marginBottom: vs(15),
    },
    title: {
      color: themeColor.text,
      fontSize: ms(18),
      fontFamily: fontFamily.semifont,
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
    listContainer: {
      width: '100%',
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: s(16),
    },
    listContent: {
      paddingHorizontal: s(16),
    },
    cardWrapper: {
      alignItems: 'center',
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

