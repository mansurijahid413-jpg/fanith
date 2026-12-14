import React, { useId, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { IMAGES } from '@/assets';
import { TrophyIcon } from '@/assets/svg/GameRoomComponentSvg';
import TopThreeFandomPlayer from '@/components/layout/fanithComponent/TopThreeFandomPlayer';
import { useToastMessage } from '@/hooks/useToastMessage';
import type { themeType } from '@/interface/theme.type';
import {
  useGetGameRoomLeaderboardQuery,
  useGetRoomCouponsQuery,
  useGetRoomTribeInfiniteQuery,
  type RoomInfo,
  type RoomRankingUser,
  type RoomTribeUser,
  type TribeFollowStatus,
} from '@/service/rtkQuery/endpoints/gameRoomEndpoints';
import { useFollowUserMutation, userEndpoints } from '@/service/rtkQuery/endpoints/userEndpoints';
import type { AppDispatch, RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { ms, s } from '@/utils/responsive.utils';

export type RoomFanPointsTab = 'leaderboard' | 'home' | 'away';
type FollowState = TribeFollowStatus | 'busy' | 'verify';
type FollowStates = Partial<Record<string, FollowState>>;
type ConfirmedFollowStatus = Exclude<TribeFollowStatus, 'NONE'>;
type Styles = ReturnType<typeof createStyles>;

interface RoomFanPointsProps {
  activeTab: RoomFanPointsTab | null;
  room: RoomInfo | null;
  loadingRoom: boolean;
  onTabChange: (tab: RoomFanPointsTab) => void;
  onProfilePress: (userId: string) => void;
  onSignIn: () => void;
}

const medals = ['🥇', '🥈', '🥉'];
const followLabels: Record<FollowState, string> = {
  NONE: 'Follow',
  FOLLOWING: 'Following',
  REQUESTED: 'Requested',
  busy: 'Checking',
  verify: 'Retry status',
};

function confirmedFollowStatus(data: { followStatus?: unknown; isFollowing?: boolean } | null | undefined): ConfirmedFollowStatus | undefined {
  const status = typeof data?.followStatus === 'string' ? data.followStatus.toUpperCase() : undefined;
  if (status === 'REQUESTED' || status === 'PENDING') return 'REQUESTED';
  if (status === 'FOLLOWING' || data?.isFollowing === true) return 'FOLLOWING';
}

function RoomFanPoints({ activeTab, room, loadingRoom, onTabChange, onProfilePress, onSignIn }: RoomFanPointsProps) {
  const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
  const { isGuest, user, token } = useSelector((state: RootState) => state.AuthManager);
  const styles = useMemo(() => createStyles(themeColor, isDarkTheme), [themeColor, isDarkTheme]);
  const [followStates, setFollowStates] = useState<FollowStates>({});
  const inFlight = useRef(new Set<string>());
  const [followUser] = useFollowUserMutation();
  const dispatch = useDispatch<AppDispatch>();
  const { showError } = useToastMessage();

  const follow = async (row: RoomTribeUser, retryStatus: boolean) => {
    const { userId } = row;
    if (row.isCurrentUser || userId === user?.id || inFlight.current.has(userId)) return;
    if (isGuest || !token) {
      onSignIn();
      return;
    }

    inFlight.current.add(userId);
    setFollowStates(previous => ({ ...previous, [userId]: 'busy' }));
    let followSent = retryStatus;
    try {
      let status: ConfirmedFollowStatus | undefined;
      if (!followSent) {
        const result = await followUser(userId).unwrap();
        if (result?.success === false) throw new Error('Follow failed');
        followSent = true;
        status = confirmedFollowStatus(result?.data) ?? confirmedFollowStatus(result);
      }
      if (!status) {
        const profile = await dispatch(userEndpoints.endpoints.getOtherUserProfile.initiate(
          userId, { subscribe: false, forceRefetch: true },
        )).unwrap();
        status = confirmedFollowStatus(profile?.data);
      }
      if (!status) throw new Error('Follow status unavailable');
      setFollowStates(previous => ({ ...previous, [userId]: status }));
    } catch {
      if (__DEV__) {
        console.debug('[RoomFanPoints] follow_failed', { stage: followSent ? 'verify' : 'submit' });
      }
      setFollowStates(previous => ({ ...previous, [userId]: followSent ? 'verify' : 'NONE' }));
      showError(followSent ? 'Could not check follow status.' : 'Could not follow. Please try again.');
    } finally {
      inFlight.current.delete(userId);
    }
  };

  if (!activeTab) return null;

  const tabs: { id: RoomFanPointsTab; label: string; teamId?: string }[] = [
    { id: 'leaderboard', label: 'Leaderboard' },
    { id: 'home', label: `${room?.homeTeam?.shortName || 'Home'} Tribe`, teamId: room?.homeTeam?.id },
    { id: 'away', label: `${room?.awayTeam?.shortName || 'Away'} Tribe`, teamId: room?.awayTeam?.id },
  ];
  const activeTeamId = tabs.find(tab => tab.id === activeTab)?.teamId;

  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        {tabs.map(tab => {
          const selected = activeTab === tab.id;
          const disabled = tab.id !== 'leaderboard' && !tab.teamId;
          return (
            <Pressable
              key={tab.id}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected, disabled }}
              disabled={disabled}
              onPress={() => onTabChange(tab.id)}
              style={[styles.tab, selected && styles.selectedTab, disabled && styles.disabledTab]}
            >
              <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.tabLabel, selected && styles.selectedTabLabel]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {!room?.id && loadingRoom && <ActivityIndicator style={styles.centered} color={themeColor.secondery} />}
      {!room?.id && !loadingRoom && <ListMessage styles={styles} text="Room details are unavailable." />}
      {room?.id && activeTab === 'leaderboard' && (
        <RoomLeaderboard roomId={room.id} viewerId={user?.id} styles={styles} color={themeColor.secondery} onProfilePress={onProfilePress} />
      )}
      {room?.id && activeTab !== 'leaderboard' && activeTeamId && token && (
        <TribeRankings
          key={activeTeamId}
          roomId={room.id}
          teamId={activeTeamId}
          viewerId={user?.id}
          styles={styles}
          color={themeColor.secondery}
          followStates={followStates}
          onFollow={follow}
          onProfilePress={onProfilePress}
          onSignIn={isGuest ? onSignIn : undefined}
        />
      )}
      {room?.id && activeTab !== 'leaderboard' && (!activeTeamId || !token) && (
        <ListMessage styles={styles} text={activeTeamId ? 'Sign in to see this tribe.' : 'This tribe is unavailable.'} action={activeTeamId ? onSignIn : undefined} actionLabel="Sign in" />
      )}
    </View>
  );
}

export default RoomFanPoints;

interface RankingViewProps {
  roomId: string;
  viewerId?: string;
  styles: Styles;
  color: string;
  onProfilePress: (userId: string) => void;
}

function RoomLeaderboard({ roomId, viewerId, styles, color, onProfilePress }: RankingViewProps) {
  const ranking = useGetGameRoomLeaderboardQuery({ roomId });
  const coupons = useGetRoomCouponsQuery(roomId).currentData?.data;
  const { podium, rows } = useMemo(() => {
    const data = ranking.currentData?.data;
    const users = Array.isArray(data) ? data : data?.topUsers ?? [];
    const currentUser = Array.isArray(data) ? undefined : data?.currentUser;
    const unique = Array.from(new Map(users.map(user => [user.userId, user])).values());
    const topThree = unique.slice(0, 3);
    const remaining = unique.slice(3);
    const self = remaining.find(user => user.isCurrentUser || user.userId === viewerId) ?? currentUser;
    const orderedRows = remaining.filter(user => user.userId !== self?.userId);
    if (self && !topThree.some(user => user.userId === self.userId)) {
      orderedRows.push({ ...self, isCurrentUser: true });
    }
    return {
      podium: topThree.map(user => ({
        ...user,
        username: user.fullName || user.username,
        profileImage: user.profileImage ?? '',
        currentBadgeImageUrl: user.currentBadgeImageUrl ?? undefined,
      })),
      rows: orderedRows,
    };
  }, [ranking.currentData, viewerId]);

  if (ranking.isLoading) return <ActivityIndicator style={styles.centered} color={color} />;
  if (ranking.isError && !ranking.currentData) {
    return <ListMessage styles={styles} text="Could not load the leaderboard." action={ranking.refetch} />;
  }

  const header = (
    <>
      {!!coupons?.length && (
        <View style={styles.rewards}>
          <View style={styles.rewardsTitle}>
            <TrophyIcon width={32} height={32} />
            <Text style={styles.rewardHeading}>{'TOP FANS\nWIN REWARDS'}</Text>
          </View>
          <View style={styles.rewardsDetails}>
            {coupons.slice(0, 3).map((coupon, index) => {
              const brandImage = coupon.imageUrl || coupon.brandImageUrl;
              return (
                <View key={`${coupon.rank}-${index}`} style={styles.reward}>
                  <Text>{medals[index]}</Text>
                  {coupon.amount != null && <Text style={styles.rewardAmount}>₹{coupon.amount}</Text>}
                  {!!brandImage && <Image source={{ uri: brandImage }} style={styles.rewardLogo} />}
                  <Text numberOfLines={1} style={styles.rewardBrand}>{coupon.brandName}</Text>
                </View>
              );
            })}
          </View>
        </View>
      )}
      {podium.length > 0 && <TopThreeFandomPlayer data={podium} />}
    </>
  );

  return (
    <RankingList
      rows={rows}
      viewerId={viewerId}
      styles={styles}
      header={header}
      emptyText={podium.length ? undefined : 'No rankings yet.'}
      onProfilePress={onProfilePress}
    />
  );
}

interface TribeRankingsProps extends RankingViewProps {
  teamId: string;
  followStates: FollowStates;
  onFollow: (row: RoomTribeUser, retryStatus: boolean) => void;
  onSignIn?: () => void;
}

function TribeRankings({ roomId, teamId, viewerId, styles, color, followStates, onFollow, onProfilePress, onSignIn }: TribeRankingsProps) {
  // A reopened tab starts at page 1 even if a previous visit still has a page request in flight.
  const visitId = useId();
  const query = useGetRoomTribeInfiniteQuery({ roomId, teamId, visitId });
  const rows = useMemo(() => {
    const unique = new Map<string, RoomTribeUser>();
    for (const page of query.currentData?.pages ?? []) {
      for (const row of page.data) {
        if (!unique.has(row.userId)) unique.set(row.userId, row);
      }
    }
    return Array.from(unique.values());
  }, [query.currentData]);

  const error = query.error && 'status' in query.error ? query.error : undefined;
  const status = error?.status;
  const message = error && 'data' in error && error.data && typeof error.data === 'object' && 'message' in error.data
    ? error.data.message
    : undefined;
  const routeUnavailable = status === 404 && typeof message === 'string' && message.startsWith('Cannot GET ');
  const nextPageFailed = 'isFetchNextPageError' in query && query.isFetchNextPageError === true;
  const roomError = status === 400 ? 'This team is unavailable in this room.' :
    status === 404 ? (routeUnavailable ? 'Tribe rankings are unavailable.' : 'This room could not be found.') : undefined;
  const signInRequired = !!onSignIn && (status === 401 || status === 403);
  if (query.isLoading || (query.isFetching && !query.isFetchingNextPage)) {
    return <ActivityIndicator style={styles.centered} color={color} />;
  }
  if (query.isError && !nextPageFailed) {
    if (roomError) return <ListMessage styles={styles} text={roomError} />;
    if (signInRequired) return <ListMessage styles={styles} text="Sign in to see this tribe." action={onSignIn} actionLabel="Sign in" />;
    return <ListMessage styles={styles} text="Could not load this tribe." action={query.refetch} />;
  }

  const footer = query.isFetchingNextPage ? (
    <ActivityIndicator style={styles.footer} color={color} />
  ) : nextPageFailed ? (
    <ListMessage styles={styles} text={roomError || 'Could not load more fans.'} action={roomError ? undefined : query.fetchNextPage} />
  ) : undefined;

  return (
    <RankingList
      rows={rows}
      viewerId={viewerId}
      styles={styles}
      emptyText="No supporters in this tribe yet."
      onProfilePress={onProfilePress}
      footer={footer}
      onEndReached={() => {
        if (query.hasNextPage && !query.isFetching && !nextPageFailed) {
          query.fetchNextPage();
        }
      }}
      renderAction={row => {
        const state = row.followStatus === 'NONE' ? followStates[row.userId] ?? 'NONE' : row.followStatus;
        const actionable = state === 'NONE' || state === 'verify';
        return (
          <Pressable
            accessibilityRole={actionable ? 'button' : 'text'}
            accessibilityLabel={`${followLabels[state]} ${row.fullName || row.username}`}
            accessibilityState={{ busy: state === 'busy' }}
            disabled={!actionable}
            onPress={() => onFollow(row, state === 'verify')}
            style={[styles.followButton, actionable && styles.followAction]}
          >
            {state === 'busy' ? (
              <ActivityIndicator size="small" color={color} />
            ) : (
              <Text style={styles.followLabel} numberOfLines={1} adjustsFontSizeToFit>{followLabels[state]}</Text>
            )}
          </Pressable>
        );
      }}
    />
  );
}

interface RankingListProps<User extends RoomRankingUser> {
  rows: User[];
  viewerId?: string;
  styles: Styles;
  onProfilePress: (userId: string) => void;
  header?: React.ReactNode;
  footer?: React.ReactElement;
  emptyText?: string;
  onEndReached?: () => void;
  renderAction?: (row: User) => React.ReactNode;
}

function RankingList<User extends RoomRankingUser>({
  rows, viewerId, styles, onProfilePress, header, footer, emptyText, onEndReached, renderAction,
}: RankingListProps<User>) {
  const listHeader = (
    <>
      {header}
      {(rows.length > 0 || renderAction) && (
        <View style={styles.tableHeader}>
          <Text style={[styles.columnLabel, styles.rank]}>Rank</Text>
          <Text style={[styles.columnLabel, styles.name, styles.nameColumn]}>Name</Text>
          <Text style={[styles.columnLabel, styles.pointsColumn]}>FP</Text>
          {!!renderAction && <View style={styles.actionColumn} />}
        </View>
      )}
    </>
  );

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.listContent}
      data={rows}
      keyExtractor={row => row.userId}
      ListHeaderComponent={listHeader}
      ListFooterComponent={footer}
      ListEmptyComponent={emptyText ? <ListMessage styles={styles} text={emptyText} /> : null}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.35}
      renderItem={({ item: row }) => {
        const isSelf = row.isCurrentUser || row.userId === viewerId;
        return (
          <View style={[styles.row, isSelf && styles.currentRow]}>
            <Pressable accessibilityRole="button" onPress={() => onProfilePress(row.userId)} style={styles.profile}>
              <Text style={styles.rank} numberOfLines={1} adjustsFontSizeToFit>{row.rank}</Text>
              <Image style={styles.avatar} source={row.profileImage ? { uri: row.profileImage } : IMAGES.normalUser} />
              <Text numberOfLines={1} style={styles.name}>{isSelf && !renderAction ? 'You' : row.fullName || row.username}</Text>
              <View style={styles.pointsPill}>
                <Text numberOfLines={1} adjustsFontSizeToFit style={styles.points}>{row.points}</Text>
              </View>
            </Pressable>
            {!!renderAction && <View style={styles.actionColumn}>{!isSelf && renderAction(row)}</View>}
          </View>
        );
      }}
    />
  );
}

function ListMessage({ styles, text, action, actionLabel = 'Retry' }: {
  styles: Styles;
  text: string;
  action?: () => void;
  actionLabel?: string;
}) {
  return (
    <View style={styles.message}>
      <Text style={styles.messageText}>{text}</Text>
      {!!action && (
        <Pressable accessibilityRole="button" accessibilityLabel={actionLabel} style={[styles.followButton, styles.followAction]} onPress={action}>
          <Text style={styles.followLabel}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

const createStyles = (theme: themeType, dark: boolean) => StyleSheet.create({
  container: { ...StyleSheet.absoluteFillObject, backgroundColor: theme.primary },
  tabs: { flexDirection: 'row', gap: s(6), paddingHorizontal: s(16), paddingVertical: 9 },
  tab: { flex: 1, minHeight: 36, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.primaryLight, borderRadius: 15, paddingHorizontal: 6 },
  selectedTab: { backgroundColor: theme.secondery },
  disabledTab: { opacity: 0.5 },
  tabLabel: { fontFamily: fontFamily.semifont, fontSize: ms(13), color: theme.lightBlack, textAlign: 'center' },
  selectedTabLabel: { color: '#FFFFFF' },
  centered: { flex: 1 },
  footer: { paddingVertical: 14 },
  list: { flex: 1 },
  listContent: { paddingHorizontal: s(12), paddingBottom: 20 },
  rewards: { flexDirection: 'row', alignItems: 'center', marginTop: 4, marginBottom: 8, padding: 8, gap: 8, borderWidth: 1, borderColor: dark ? '#FFA49C' : theme.secondery, borderRadius: 12, backgroundColor: dark ? '#231B1D' : '#FFF4EF' },
  rewardsTitle: { flex: 0.44, alignItems: 'center' },
  rewardHeading: { textAlign: 'center', fontFamily: fontFamily.boldfont, color: theme.text, fontSize: ms(13), letterSpacing: 0.6 },
  rewardsDetails: { flex: 0.8, gap: 3 },
  reward: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 23, paddingHorizontal: 7, borderRadius: 12, backgroundColor: dark ? '#303338' : '#FAE6DD' },
  rewardAmount: { color: dark ? '#F2CE72' : '#79500E', fontFamily: fontFamily.semifont, fontSize: ms(11) },
  rewardBrand: { flex: 1, color: theme.text, fontFamily: fontFamily.semifont, fontSize: ms(11) },
  rewardLogo: { height: 14, width: 14, borderRadius: 3 },
  tableHeader: { minHeight: 42, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 9, marginTop: 4, marginBottom: 5, borderTopLeftRadius: 16, borderTopRightRadius: 16, backgroundColor: theme.primaryLight },
  columnLabel: { fontFamily: fontFamily.semifont, fontSize: ms(13), color: theme.text },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, minHeight: 47, marginBottom: 6, borderWidth: StyleSheet.hairlineWidth, borderColor: dark ? '#72757B' : '#B8B8B8', borderRadius: 11, backgroundColor: theme.primary },
  currentRow: { borderColor: dark ? '#FFA49C' : theme.secondery, borderWidth: 1.5, backgroundColor: dark ? '#211619' : '#FFF4F3' },
  profile: { flex: 1, flexDirection: 'row', alignItems: 'center', minHeight: 46 },
  rank: { width: s(38), paddingRight: 4, textAlign: 'center', color: theme.text, fontSize: ms(13) },
  avatar: { width: s(31), height: s(31), marginRight: 9, borderRadius: s(16), backgroundColor: theme.primaryLight },
  name: { flex: 1, paddingRight: 5, color: theme.text, fontFamily: fontFamily.semifont, fontSize: ms(13) },
  nameColumn: { paddingLeft: s(31) + 9 },
  pointsColumn: { width: s(53), textAlign: 'center' },
  pointsPill: { width: s(53), paddingVertical: 3, paddingHorizontal: 4, alignItems: 'center', borderRadius: 20, borderWidth: 1, borderColor: theme.secondery },
  points: { color: theme.text, fontFamily: fontFamily.semifont, fontSize: ms(13) },
  actionColumn: { width: s(76), paddingLeft: 5 },
  followButton: { minHeight: 36, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5, borderRadius: 10 },
  followAction: { backgroundColor: dark ? '#442224' : '#FCE8E5' },
  followLabel: { color: theme.text, fontSize: ms(10), fontFamily: fontFamily.semifont },
  message: { alignItems: 'center', padding: 16, gap: 8 },
  messageText: { color: theme.text, fontFamily: fontFamily.normalfont, fontSize: ms(13), textAlign: 'center' },
});
