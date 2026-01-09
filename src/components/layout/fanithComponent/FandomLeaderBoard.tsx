import { StyleSheet, View, FlatList, ViewStyle } from 'react-native';
import React, { useMemo } from 'react';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import TopThreeFandomPlayer from './TopThreeFandomPlayer';
import UserRowItem from './UserRowItem';

interface FandomLeaderBoardProps {
  style?: ViewStyle;
  data: any[];
}
const FandomLeaderBoard = ({ style, data }: FandomLeaderBoardProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const topThree = useMemo(() => data.slice(0, 3), [data]);
  const list = useMemo(() => data.slice(3), [data]);

  const renderItem = ({ item }: { item: any }) => {
    return <UserRowItem item={item} />;
  };

  return (
    <View style={[styles.container, style]}>
      <TopThreeFandomPlayer data={topThree} />

      <View style={styles.listContainer}>
        <FlatList
          data={list}
          renderItem={renderItem}
          keyExtractor={item => item.userId}
          showsVerticalScrollIndicator={false}
          bounces={false}
        />
      </View>
    </View>
  );
};

export default FandomLeaderBoard;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: themeColor.primaryLight,
    },

    listContainer: {
      flex: 1,
      paddingHorizontal: 28,
      paddingTop: 15,
      backgroundColor: themeColor.primary,
      borderTopRightRadius: 32,
      borderTopLeftRadius: 32,
    },
  });
