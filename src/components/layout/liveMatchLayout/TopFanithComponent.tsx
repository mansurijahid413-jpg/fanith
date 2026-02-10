import React, { useMemo } from 'react';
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

interface TopFanithComponentProps {
  data?: any[];
  isLoading?: boolean;
  onSeeAll?: () => void;
}

const TopFanithComponent = ({ data, isLoading, onSeeAll }: TopFanithComponentProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  return (
    <View style={styles.container}>
      {!isLoading && (
        <View style={styles.header}>
          <Text style={styles.title}>FanZen</Text>
          <TouchableOpacity onPress={onSeeAll} style={styles.seeAllContainer}>
            <Text style={styles.seeAll}>See all</Text>
            <RIghtArrowIcon fill={themeColor.text} height={10} width={10} />
          </TouchableOpacity>
        </View>
      )}
      {isLoading ? (
        <TopFanithSkeleton />
      ) : (
        <FlatList
          data={data?.slice(0, 5)}
          renderItem={({ item }) => <FanithUserCard item={{ ...item, badgeUrl: item.overallBadgeImageUrl }} />}
          keyExtractor={item => item.userId}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
};

export default TopFanithComponent;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      marginVertical: 15,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 16,
      marginBottom: 15,
    },
    title: {
      color: themeColor.text,
      fontSize: 18,
      fontFamily: fontFamily.semifont,
    },
    seeAllContainer: {
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderWidth: 1,
      borderColor: themeColor.text,
      borderRadius: 20,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    seeAll: {
      color: themeColor.secondery,
      fontSize: 12,
      fontFamily: fontFamily.semifont,
    },
    listContent: {
      paddingHorizontal: 10,
    },
  });
