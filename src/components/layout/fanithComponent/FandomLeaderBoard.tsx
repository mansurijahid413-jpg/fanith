import { StyleSheet, View, FlatList, ViewStyle } from 'react-native';
import React, { useMemo } from 'react';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import TopThreeFandomPlayer from './TopThreeFandomPlayer';
import UserRowItem from './UserRowItem';
import { fandomLeaderBoardData } from '@/utils/content.utils';
const FandomLeaderBoard = ({ style }: { style?: ViewStyle }) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const { topThree, list } = fandomLeaderBoardData;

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
          keyExtractor={item => item.id}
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
