import { StyleSheet, View, FlatList, ViewStyle, Text, RefreshControl } from 'react-native';
import React, { useMemo, useState, useCallback } from 'react';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import TopThreeFandomPlayer from './TopThreeFandomPlayer';
import UserRowItem from './UserRowItem';

interface FandomLeaderBoardProps {
  style?: ViewStyle;
  data: any[];
  onRefresh?: () => void; // Optional prop for parent-controlled refresh
  refreshing?: boolean;   // Optional external control
}

const FandomLeaderBoard = ({ style, data, onRefresh, refreshing }: FandomLeaderBoardProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  /** Top 3 stays same */
  const topThree = useMemo(() => data.slice(0, 3), [data]);

  /** Remaining users */
  const rest = useMemo(() => data.slice(3), [data]);

  /** Extract current user if exists */
  const currentUser = rest.find(item => item.isCurrentUser);
  const list = rest.filter(item => !item.isCurrentUser);
  console.log("listpppppp", list);


  // Local state for refreshing if not externally controlled
  const [internalRefreshing, setInternalRefreshing] = useState(false);

  const handleRefresh = useCallback(() => {
    if (onRefresh) {
      onRefresh();
    } else {
      setInternalRefreshing(true);
      // Simulate async refresh, in real usage, replace with API call or event
      setTimeout(() => {
        setInternalRefreshing(false);
      }, 1000);
    }
  }, [onRefresh]);

  const renderItem = ({ item }: { item: any }) => {
    return <UserRowItem item={{ ...item, badgeUrl: item.overallBadgeImageUrl }} bgColr={themeColor.primaryLight} />;
  };

  return (
    <View style={[styles.container, style]}>
      <TopThreeFandomPlayer data={topThree.map(item => ({ ...item, badgeUrl: item.overallBadgeImageUrl }))} />

      <View style={styles.listContainer}>
        <FlatList
          data={list}
          renderItem={renderItem}
          keyExtractor={item => item.userId}
          bounces={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing !== undefined ? refreshing : internalRefreshing}
              onRefresh={handleRefresh}
              tintColor={themeColor.text}
              colors={[themeColor.primary]}
            />
          }
          ListFooterComponent={
            currentUser ? (
              <View style={{ marginBottom: 90 }}>
                <UserRowItem item={{ ...currentUser, badgeUrl: currentUser.overallBadgeImageUrl, }} isCurrentUser
                  mainStyle={{ backgroundColor: themeColor.primaryLight }}
                />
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
      paddingHorizontal: 2,
      paddingTop: 15,
      backgroundColor: themeColor.primary,
      borderTopRightRadius: 32,
      borderTopLeftRadius: 32,
      marginBottom: 60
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
