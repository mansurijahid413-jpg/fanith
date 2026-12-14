import React, { useMemo, useState, useEffect } from 'react';
import { View, FlatList, StyleSheet, Text, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import TopThreeLeaderboard from '@/components/layout/teamPediaComponent/TopThreeLeaderboard';
import { SearchIcon } from '@/assets/svg/MainSvg';
import { useLazySearchTeamsQuery } from '@/service/rtkQuery/endpoints/commonENdpoints';
import { useLazyGetTeamLeaderboardQuery } from '@/service/rtkQuery/endpoints/userEndpoints';
import type { Sport } from '@/service/rtkQuery/types/match.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { navigate } from '@/utils/navigation.utils';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';
import FastImage from '@d11/react-native-fast-image';

interface Team {
  id: string;
  externalTeamId: string;
  name: string;
  shortName: string;
  code: string;
  logoUrl: string;
  country: string | null;
  lifetimePoints: number;
  rank: number;
  followersCount: number;
}

interface Props {
  data?: {
    teams: Team[];
  };
  sport: Sport;
}

const TeamPediaLeaderBoard = ({ data, sport }: Props) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const [searchTeams, { isFetching: isSearchFetching }] = useLazySearchTeamsQuery();
  const [getTeamLeaderboard, { isFetching: isLeaderboardFetching }] = useLazyGetTeamLeaderboardQuery();

  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const limit = 20;

  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [leaderboardData, setLeaderboardData] = useState<any[]>([]);
  const [hasMoreSearch, setHasMoreSearch] = useState(true);
  const [hasMoreLeaderboard, setHasMoreLeaderboard] = useState(true);

  // Initial leaderboard data processing
  useEffect(() => {
    if (data?.teams && data.teams.length > 0 && leaderboardData.length === 0) {
      setLeaderboardData(data.teams);
      if (data.teams.length < limit) {
        setHasMoreLeaderboard(false);
      }
    }
  }, [data?.teams]);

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
      const res = await searchTeams({ query, page: pageNum, limit }).unwrap();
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
      const res = await getTeamLeaderboard({ page: pageNum, limit, sport }).unwrap();
      const newItems = res?.data?.teams || res?.teams || res?.data || res || [];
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
    } else if (!isSearchingMode && searchQuery.trim().length === 0 && leaderboardData.length >= limit && hasMoreLeaderboard && !isLeaderboardFetching) {
      const nextPage = Math.ceil(leaderboardData.length / limit) + 1;
      fetchLeaderboardData(nextPage);
    }
  };

  const isSearching = searchQuery.trim().length >= 2;

  const topThree: any[] = !isSearching ? (leaderboardData.slice(0, 3)) : [];
  const bottomList: any[] = !isSearching ? (leaderboardData.slice(3)) : searchResults;

  const renderFooter = () => {
    if (isSearchFetching || isLeaderboardFetching) {
      return <ActivityIndicator size="small" color={themeColor.text} style={{ marginVertical: 10 }} />;
    }
    return null;
  };

  const renderItem = ({ item }: { item: Team }) => (
    <TouchableOpacity style={styles.rowContainer} onPress={() => {
      navigate('TeamPediaDetailScreen', { teamId: item.externalTeamId || item?.id, item: item });
    }}>
      <Text style={styles.rank}>{item?.rank || ''}</Text>

      <FastImage
        source={{ uri: item?.logoUrl }}
        style={styles.logo}
      />

      <Text style={styles.teamName} numberOfLines={1}>
        {item?.name}
      </Text>

      <Text style={styles.points}>
        {item?.lifetimePoints || 0} pts
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={{ paddingHorizontal: s(16), paddingBottom: vs(10), paddingTop: vs(10) }}>
        <View style={styles.searchContainer}>
          <SearchIcon width={20} height={20} fill={themeColor.text} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search Teams..."
            placeholderTextColor={themeColor.lightBlack}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {!isSearching && (
        <View style={styles.podiumContainer}>
          <TopThreeLeaderboard data={topThree} />
        </View>
      )}

      {isSearchFetching && isSearching && page === 1 ? (
        <ActivityIndicator size="large" color={themeColor.text} style={{ marginTop: 20 }} />
      ) : (

        <View style={styles.listContainer}>
          <FlatList
            data={bottomList}
            keyExtractor={(item) => item.id || (item as any)._id}
            renderItem={renderItem}
            style={{
              // marginBottom: vs(140),
            }}
            showsVerticalScrollIndicator={false}
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            ListFooterComponent={renderFooter}
          />
        </View>
      )}
    </View>
  );
};

export default TeamPediaLeaderBoard;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: themeColor.primary,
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
    },
    searchInput: {
      flex: 1,
      color: themeColor.text,
      marginLeft: s(8),
      fontFamily: fontFamily.normalfont,
    },
    podiumContainer: {
      justifyContent: 'flex-end',
      alignItems: 'center',
    },
    listContainer: {
      flex: 1,
      backgroundColor: themeColor.primaryLight,
      borderTopLeftRadius: s(32),
      borderTopRightRadius: s(32),
      paddingHorizontal: s(16),
      paddingTop: vs(20),
      borderWidth: 0.5,
      borderColor: themeColor.primaryLight,
    },
    rowContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: themeColor.primary,
      borderRadius: s(12),
      paddingVertical: vs(10),
      borderWidth: 1,
      borderColor: themeColor.lightBlack,
      paddingHorizontal: s(16),
      marginBottom: vs(12),
    },
    rank: {
      width: s(24),
      fontSize: ms(14),
      color: themeColor.text,
      fontFamily: fontFamily.normalfont,
    },
    logo: {
      width: s(32),
      height: s(32),
      resizeMode: 'contain',
      marginRight: s(12),
    },
    teamName: {
      flex: 1,
      fontSize: ms(14),
      color: themeColor.text,
      fontFamily: fontFamily.normalfont,
      marginRight: s(8),
    },
    points: {
      fontSize: ms(14),
      color: themeColor.text,
      // fontFamily: fontFamily.normalfont,
      padding: s(5),
      paddingHorizontal: s(10),
      borderWidth: 2,
      borderColor: themeColor.secondery,
      borderRadius: s(20),
    },
  });

