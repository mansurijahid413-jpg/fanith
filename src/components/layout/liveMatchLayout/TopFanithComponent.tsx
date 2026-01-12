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
import { ActivityIndicator } from 'react-native';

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
      <View style={styles.header}>
        <Text style={styles.title}>FanZen - Fans at the Zenith</Text>
        <TouchableOpacity onPress={onSeeAll}>
          <Text style={styles.seeAll}>See all</Text>
        </TouchableOpacity>
      </View>
      {isLoading ? (
        <ActivityIndicator size="small" color={themeColor.secondery} />
      ) : (
        <FlatList
          data={data?.slice(0, 5)}
          renderItem={({ item }) => <FanithUserCard item={item} />}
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
    seeAll: {
      color: themeColor.text,
      fontSize: 16,
      fontFamily: fontFamily.mediumfont,
    },
    listContent: {
      paddingHorizontal: 10,
    },
  });
