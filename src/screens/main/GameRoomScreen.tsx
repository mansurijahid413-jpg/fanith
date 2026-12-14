import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSelector } from 'react-redux';

import { SearchIcon } from '@/assets/svg/MainSvg';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import GameRoomCard, { type GameRoomItem } from '@/components/layout/gameRoomComponent/GameRoomCard';
import GameRoomHelp from '@/components/layout/gameRoomComponent/GameRoomHelp';
import GameRoomTab, { type GameRoomTabName } from '@/components/layout/gameRoomComponent/GameRoomTab';
import GameRoomSkeleton from '@/components/skelotens/GameRoomSkeleton';
import { useDebounce } from '@/hooks/useDebounce';
import type { themeType } from '@/interface/theme.type';
import { MatchStatusFilter, useGetAllMatchesQuery } from '@/service/rtkQuery/endpoints/matchEndpoints';
import type { RoomScore, RoomTeam } from '@/service/rtkQuery/types/match.type';
import type { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { navigate } from '@/utils/navigation.utils';
import { ms, s, vs } from '@/utils/responsive.utils';

const PAGE_SIZE = 10;
const matchStatuses = {
  PREVIOUS: MatchStatusFilter.COMPLETED,
  ONGOING: MatchStatusFilter.ONGOING,
  UPCOMING: MatchStatusFilter.SCHEDULED,
};

const toRoomTeam = (
  team: RoomTeam | null | undefined,
  score: RoomScore | undefined,
  fallback: string,
): GameRoomItem['teamA'] => {
  const name = team?.name?.trim() || team?.shortName?.trim() || fallback;
  const logoUrl = team?.logoUrl?.trim();
  const points = String(score?.score ?? 0);
  const hasInnings = score?.wickets != null || score?.overs != null;

  return {
    id: String(team?.id ?? ''),
    name,
    shortName: team?.shortName?.trim() || name,
    logo: logoUrl ? { uri: logoUrl } : undefined,
    color: team?.colorCode,
    fanRank: team?.fanRank,
    fanPoints: team?.fanPoints,
    score: hasInnings ? points + '/' + String(score?.wickets ?? 0) : points,
    overs: score?.overs == null ? '' : '(' + String(score.overs) + ')',
  };
};

export default function GameRoomScreen() {
  const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyles(themeColor, isDarkTheme), [themeColor, isDarkTheme]);
  const [selectedTab, setSelectedTab] = useState<GameRoomTabName>('ONGOING');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);
  const searchTerm = selectedTab !== 'ONGOING' && search.trim() ? debouncedSearch.trim() : '';

  const { currentData: matchList, isFetching, isLoading, refetch } = useGetAllMatchesQuery({
    matchStatus: matchStatuses[selectedTab],
    page,
    limit: PAGE_SIZE,
    ...(searchTerm ? { search: searchTerm } : {}),
  }, { refetchOnMountOrArgChange: true });
  const matches = matchList?.data;

  useFocusEffect(useCallback(() => {
    refetch();
  }, [refetch]));

  const changeTab = (tab: GameRoomTabName) => {
    if (tab === selectedTab) return;
    if (__DEV__) console.debug('[GameRoomScreen] tab_selected', { tab });
    setSelectedTab(tab);
    setPage(1);
    setSearch('');
  };

  const loadMore = () => {
    const hasNext = matchList?.meta?.hasNext ?? (matches?.length ?? 0) >= page * PAGE_SIZE;
    if (!isFetching && hasNext) {
      setPage(previous => previous + 1);
    }
  };

  const rooms = useMemo<GameRoomItem[]>(() => {
    if (!matches) return [];

    return matches.map(match => {
      const homeScore = match.liveScore?.homeTeam ?? match.runs?.find(
        run => String(run.team_id) === String(match.homeTeam?.id),
      );
      const awayScore = match.liveScore?.awayTeam ?? match.runs?.find(
        run => String(run.team_id) === String(match.awayTeam?.id),
      );
      const supportedTeamId = match.myParticipation?.supportedTeamId;
      const statusLabel = typeof match.status === 'string' && match.status.includes(' ') ? match.status.trim() : '';

      return {
        id: String(match.id),
        status: selectedTab,
        statusReason: match.statusReason?.trim() || match.note?.trim() || statusLabel,
        teamA: toRoomTeam(match.homeTeam, homeScore, 'Home'),
        teamB: toRoomTeam(match.awayTeam, awayScore, 'Away'),
        matchTitle: match.leagueName ?? '',
        startTime: match.startTime,
        reminderEnabled: match.reminderEnabled,
        myParticipation: supportedTeamId == null ? undefined : { supportedTeamId: String(supportedTeamId) },
        activeSponsor: match.activeSponsor,
      };
    });
  }, [matches, selectedTab]);

  const isInitialLoading = !matches && (isLoading || isFetching);
  const isUpcoming = selectedTab === 'UPCOMING';
  const searchLabel = isUpcoming ? 'Search upcoming matches' : 'Search previous matches';

  return (
    <SafeAreaWrapper
      useSafeArea
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={styles.screen}
      statusBarColor={themeColor.primary}
    >
      <GameRoomHelp />
      <View style={styles.tabs}>
        <GameRoomTab selectedTab={selectedTab} onSelectTab={changeTab} />
      </View>

      {selectedTab !== 'ONGOING' && (
        <View style={styles.search}>
          <TextInput
            accessibilityLabel={searchLabel}
            placeholder={searchLabel}
            placeholderTextColor={isDarkTheme ? '#A7A2A8' : '#645F66'}
            returnKeyType="search"
            autoCorrect={false}
            value={search}
            onChangeText={value => {
              setSearch(value);
              setPage(1);
            }}
            style={styles.searchField}
          />
          <SearchIcon width={s(20)} height={s(20)} fill={themeColor.text} />
        </View>
      )}

      {isInitialLoading ? (
        <GameRoomSkeleton isUpcoming={isUpcoming} />
      ) : (
        <FlatList
          data={rooms}
          renderItem={({ item }) => <GameRoomCard item={item} />}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={isFetching && page > 1 ? (
            <ActivityIndicator style={styles.footer} size="small" color={themeColor.secondery} />
          ) : null}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && page === 1}
              onRefresh={() => {
                if (page === 1) refetch();
                else setPage(1);
              }}
              colors={[themeColor.secondery]}
              tintColor={themeColor.secondery}
            />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>
                {selectedTab === 'ONGOING' ? 'No ongoing matches at the moment' : 'No matches found'}
              </Text>
              {selectedTab === 'ONGOING' && (
                <TouchableOpacity
                  accessibilityRole="button"
                  activeOpacity={0.8}
                  style={styles.feedButton}
                  onPress={() => navigate('FeedScreen')}
                >
                  <Text style={styles.feedButtonText}>Continue your chat in general feed</Text>
                </TouchableOpacity>
              )}
            </View>
          }
        />
      )}
    </SafeAreaWrapper>
  );
}

const createStyles = (theme: themeType, isDarkTheme: boolean) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.primary,
  },
  tabs: {
    marginHorizontal: s(9),
    marginTop: s(4),
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: s(16),
    marginTop: s(10),
    paddingHorizontal: s(14),
    minHeight: Math.max(40, s(39)),
    columnGap: s(6),
    borderRadius: s(10),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: isDarkTheme ? '#9C979D' : '#746D75',
  },
  searchField: {
    flex: 1,
    minWidth: 0,
    minHeight: 40,
    paddingHorizontal: 0,
    paddingVertical: 0,
    color: theme.text,
    fontFamily: fontFamily.normalfont,
    fontSize: ms(11),
  },
  list: {
    paddingHorizontal: s(12),
    paddingTop: s(8),
    paddingBottom: vs(60),
    rowGap: s(9),
  },
  empty: {
    alignItems: 'center',
    marginTop: vs(100),
    paddingHorizontal: s(28),
    rowGap: vs(16),
  },
  emptyText: {
    color: theme.text,
    fontSize: ms(16),
    textAlign: 'center',
    fontFamily: fontFamily.mediumfont,
  },
  footer: {
    paddingVertical: vs(20),
  },
  feedButton: {
    backgroundColor: theme.secondery,
    paddingVertical: vs(12),
    paddingHorizontal: s(20),
    borderRadius: s(25),
  },
  feedButtonText: {
    color: theme.white,
    fontSize: ms(14),
    fontFamily: fontFamily.boldfont,
    textAlign: 'center',
  },
});
