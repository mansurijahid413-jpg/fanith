import { StyleSheet, View, FlatList, ViewStyle, Text } from 'react-native';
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

  /** Top 3 stays same */
  const topThree = useMemo(() => data.slice(0, 3), [data]);

  /** Remaining users */
  const rest = useMemo(() => data.slice(3), [data]);

  /** Extract current user if exists */
  const currentUser = rest.find(item => item.isCurrentUser);
  const list = rest.filter(item => !item.isCurrentUser);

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
          ListFooterComponent={
            currentUser ? (
              <View style={{marginBottom: 48}}>
                <UserRowItem item={currentUser} isCurrentUser />
              </View>
            ) : null
          }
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
      backgroundColor: themeColor.primary,
    },

    listContainer: {
      flex: 1,
      paddingHorizontal: 28,
      paddingTop: 15,
      backgroundColor: themeColor.primaryLight,
      borderTopRightRadius: 32,
      borderTopLeftRadius: 32,
    },
    divider: {
      marginVertical: 18,
      alignItems: 'center',
    },
    dividerText: {
      fontSize: 12,
      color: themeColor.text,
      opacity: 0.6,
    },
    
  });
