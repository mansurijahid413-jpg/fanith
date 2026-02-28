
import React, { useMemo, useState, useEffect } from 'react';
import { View, FlatList, Text, StyleSheet, TextInput, ActivityIndicator } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { playerPediaBoardData, teamPointTableData } from '@/utils/content.utils';
import { SearchIcon } from '@/assets/svg/MainSvg';
import { fontFamily } from '@/utils/fontIcon.utils';
import { navigate } from '@/utils/navigation.utils';
import UserRowItem from '../fanithComponent/UserRowItem';
import { useGetPlayerLeaderboardQuery, useLazyGetPlayerLeaderboardQuery } from '@/service/rtkQuery/endpoints/userEndpoints';
import { useLazySearchPlayersQuery } from '@/service/rtkQuery/endpoints/commonENdpoints';
import { ms, s, vs } from '@/utils/responsive.utils';

const PlayerPediaList = () => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const { data: playerLeaderboardData } = useGetPlayerLeaderboardQuery();
  const [searchPlayers, { isFetching: isSearchFetching }] = useLazySearchPlayersQuery();
  const [getPlayerLeaderboard, { isFetching: isLeaderboardFetching }] = useLazyGetPlayerLeaderboardQuery();

  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const limit = 20;

  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [leaderboardData, setLeaderboardData] = useState<any[]>([]);
  const [hasMoreSearch, setHasMoreSearch] = useState(true);
  const [hasMoreLeaderboard, setHasMoreLeaderboard] = useState(true);

  // Initialize data from parent query if available
  useEffect(() => {
    const initialData = playerLeaderboardData?.data || playerLeaderboardData || [];
    if (initialData.length > 0 && leaderboardData.length === 0) {
      setLeaderboardData(initialData);
      if (initialData.length < limit) {
        setHasMoreLeaderboard(false);
      }
    }
  }, [playerLeaderboardData?.data]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const query = searchQuery.trim();
      if (query.length >= 2) {
        setPage(1);
        setHasMoreSearch(true);
        fetchSearchData(query, 1);
      } else if (query.length === 0) {
        setSearchResults([]);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  const fetchSearchData = async (query: string, pageNum: number) => {
    try {
      const res = await searchPlayers({ query, page: pageNum, limit }).unwrap();
      const newItems = res?.data || res || [];
      if (pageNum === 1) {
        setSearchResults(newItems);
      } else {
        setSearchResults(prev => [...prev, ...newItems]);
      }
      if (newItems.length < limit) {
        setHasMoreSearch(false);
      }
    } catch (e) {
      console.log('Search error', e);
    }
  };

  const fetchLeaderboardData = async (pageNum: number) => {
    try {
      const res = await getPlayerLeaderboard({ page: pageNum, limit }).unwrap();
      console.log("res---->", res);

      const newItems = res?.data || res || [];
      setLeaderboardData(prev => [...prev, ...newItems]);
      if (newItems.length < limit) {
        setHasMoreLeaderboard(false);
      }
    } catch (e) {
      console.log('Leaderboard err', e);
    }
  };

  const loadMore = () => {
    const isSearchingMode = searchQuery.trim().length >= 2;
    if (isSearchingMode && hasMoreSearch && !isSearchFetching) {
      setPage(prev => {
        const nextPage = prev + 1;
        fetchSearchData(searchQuery.trim(), nextPage);
        return nextPage;
      });
    } else if (!isSearchingMode && searchQuery.trim().length === 0 && hasMoreLeaderboard && !isLeaderboardFetching) {
      const nextPage = Math.ceil(leaderboardData.length / limit) + 1;
      fetchLeaderboardData(nextPage);
    }
  };

  const isSearching = searchQuery.trim().length >= 2;
  const displayData = isSearching ? searchResults : leaderboardData;

  const renderFooter = () => {
    if (isSearchFetching || isLeaderboardFetching) {
      return <ActivityIndicator size="small" color={themeColor.text} style={{ marginVertical: 10 }} />;
    }
    return null;
  };

  return (
    <View style={styles.main}>
      <View style={styles.searchContainer}>
        <SearchIcon width={20} height={20} fill={themeColor.text} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search Players..."
          placeholderTextColor={themeColor.lightBlack}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>
      {isSearchFetching && searchQuery.trim().length >= 2 && page === 1 ? (
        <ActivityIndicator size="large" color={themeColor.text} style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={displayData}
          keyExtractor={item => item.id || item._id}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled={true}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={renderFooter}
          ListHeaderComponent={
            <View style={styles.headerRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', width: '70%' }}>
                <Text style={[styles.headerText, { flex: 3 }]}>Rank</Text>
                <Text style={[styles.headerText, { flex: 10 }]}>Players</Text>
              </View>
              <Text style={styles.headerText}>Pts</Text>
            </View>
          }
          renderItem={({ item }) => (
            <UserRowItem
              isPlayer={true}
              item={item}
              mainStyle={{ backgroundColor: themeColor.primaryLight, height: vs(48), borderWidth: 0.6, borderColor: themeColor.lightBlack }}
              onPress={() => {
                navigate('TeamPediaDetailScreen', { playerId: item.id });
              }}
            />
          )}
        />
      )}
    </View>
  );
};

export default PlayerPediaList;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    main: {
      flex: 1,
      paddingHorizontal: 16,
      gap: 12,
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: themeColor.primaryLight,
      borderRadius: s(10),
      paddingHorizontal: s(12),
      borderWidth: 1,
      borderColor: themeColor.lightBlack,
      height: vs(45),
      marginTop: vs(10),
    },
    searchInput: {
      flex: 1,
      color: themeColor.text,
      marginLeft: s(8),
      fontFamily: fontFamily.normalfont,
    },
    title: {
      color: themeColor.text,
      fontSize: 20,
      fontFamily: fontFamily.boldfont,
    },
    headerContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      columnGap: 10,
      marginVertical: 15,
    },
    headerRow: {
      flexDirection: 'row',
      paddingVertical: vs(10),
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: s(4),
      backgroundColor: themeColor.primary,
    },
    headerText: {
      flex: 1,
      color: themeColor.text,
      fontSize: ms(13),
      fontWeight: '600',
      textAlign: 'center',
    },
  });
