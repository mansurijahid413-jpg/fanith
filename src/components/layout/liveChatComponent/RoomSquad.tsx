import React, { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { useSelector } from 'react-redux';
import Svg, { Circle, Path } from 'react-native-svg';
import { IMAGES } from '@/assets';
import { FollowIcon } from '@/assets/svg/MainSvg';
import { useToastMessage } from '@/hooks/useToastMessage';
import type { themeType } from '@/interface/theme.type';
import { useFollowPlayerMutation, useUnfollowPlayerMutation } from '@/service/rtkQuery/endpoints/commonENdpoints';
import { useGetRoomSquadQuery } from '@/service/rtkQuery/endpoints/gameRoomEndpoints';
import type { SquadPlayer } from '@/service/rtkQuery/types/squad.type';
import type { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { navigate } from '@/utils/navigation.utils';
import { ms, s } from '@/utils/responsive.utils';

type Styles = ReturnType<typeof createStyles>;
type FollowChanges = Partial<Record<string, { isFollowing: boolean }>>;

const fpFormat = new Intl.NumberFormat('en-US');

export default function RoomSquad({ roomId, onSignIn }: { roomId: string; onSignIn?: () => void }) {
  const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
  const { token, isGuest } = useSelector((state: RootState) => state.AuthManager);
  const styles = useMemo(() => createStyles(themeColor, isDarkTheme), [themeColor, isDarkTheme]);
  const squad = useGetRoomSquadQuery(roomId, { refetchOnMountOrArgChange: true, refetchOnReconnect: false });
  const [teamIndex, setTeamIndex] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [changes, setChanges] = useState<FollowChanges>({});
  const followRequests = useRef(new Set<string>());
  const [busyPlayers, setBusyPlayers] = useState<ReadonlySet<string>>(new Set());
  const [followPlayer] = useFollowPlayerMutation();
  const [unfollowPlayer] = useUnfollowPlayerMutation();
  const { showError } = useToastMessage();

  const refreshSquad = async () => {
    if (squad.isFetching) return;
    const previousChanges = changes;
    setRefreshing(true);
    try {
      await squad.refetch().unwrap();
      setChanges(latest => {
        const next = { ...latest };
        for (const id of Object.keys(previousChanges)) {
          if (latest[id] === previousChanges[id]) delete next[id];
        }
        return next;
      });
    } catch {
      showError('Could not refresh the squad.');
    } finally {
      setRefreshing(false);
    }
  };

  const toggleFollow = async (playerId: string, isFollowing: boolean) => {
    if (followRequests.current.has(playerId)) return;
    if (!token || isGuest) {
      onSignIn?.();
      return;
    }
    followRequests.current.add(playerId);
    setBusyPlayers(new Set(followRequests.current));
    try {
      const mutate = isFollowing ? unfollowPlayer : followPlayer;
      const result = await mutate(playerId).unwrap();
      if (result?.success === false) throw new Error('Player follow update failed');
      setChanges(previous => ({ ...previous, [playerId]: { isFollowing: !isFollowing } }));
    } catch {
      showError(isFollowing ? 'Could not unfollow this player.' : 'Could not follow this player.');
    } finally {
      followRequests.current.delete(playerId);
      setBusyPlayers(new Set(followRequests.current));
    }
  };

  const data = squad.currentData;
  if (!data && squad.isFetching) {
    return <ActivityIndicator accessibilityLabel="Loading squad" color={themeColor.secondery} style={styles.feedback} />;
  }
  if (!data && squad.isError) {
    return (
      <View style={styles.feedback}>
        <Text style={styles.message}>{'status' in squad.error && squad.error.status === 404 ? 'Squad is unavailable for this room.' : 'Could not load the squad.'}</Text>
        <Pressable accessibilityRole="button" onPress={() => squad.refetch()} style={styles.retry}>
          <Text style={styles.retryText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  const teams = data?.teams ?? [];
  const team = teams[teamIndex];
  const sections = team ? [
    ...(team.players.length ? [{ title: '', data: team.players }] : []),
    ...(team.substitutes.length ? [{ title: 'Substitutes', data: team.substitutes }] : []),
  ] : [];
  return (
    <View style={styles.container}>
      <View accessibilityRole="tablist" style={styles.teams}>
        {teams.map((entry, index) => {
          const selected = teamIndex === index;
          const title = entry.shortCode || entry.name;
          return (
            <Pressable
              key={entry.teamId}
              accessibilityRole="tab"
              accessibilityLabel={title}
              accessibilityState={{ selected }}
              onPress={() => setTeamIndex(index)}
              style={[styles.team, selected && styles.teamSelected]}
            >
              <Text style={[styles.teamLabel, selected && styles.teamLabelSelected]} numberOfLines={1} adjustsFontSizeToFit>{title}</Text>
            </Pressable>
          );
        })}
      </View>
      {data?.sport === 'CRICKET' && data.source === 'SQUAD' && <Text style={styles.note}>Playing XI not announced yet</Text>}

      <View style={styles.columns}>
        <Text style={[styles.columnLabel, styles.playersColumn]}>Players</Text>
        <Text style={[styles.columnLabel, styles.rankColumn]}>Rank</Text>
        <Text style={[styles.columnLabel, styles.pointsColumn]}>FP</Text>
        <View style={styles.actionColumn} />
      </View>
      <SectionList
        key={team?.teamId}
        sections={sections}
        stickySectionHeadersEnabled={false}
        keyExtractor={player => player.playerId ?? player.externalPlayerId}
        showsVerticalScrollIndicator={false}
        refreshing={refreshing}
        onRefresh={refreshSquad}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<Text style={styles.empty}>No players available.</Text>}
        renderSectionHeader={({ section }) => section.title ? <Text style={styles.sectionTitle}>{section.title}</Text> : null}
        renderItem={({ item }) => {
          const playerId = item.playerId;
          const isFollowing = playerId ? changes[playerId]?.isFollowing ?? item.isFollowing : item.isFollowing;
          return (
            <PlayerRow
              player={item}
              following={isFollowing}
              busy={!!playerId && busyPlayers.has(playerId)}
              onFollow={playerId ? () => toggleFollow(playerId, isFollowing) : undefined}
              styles={styles}
              color={themeColor.text}
              muted={themeColor.extraLightText}
            />
          );
        }}
      />
    </View>
  );
}

function PlayerRow({ player, following, busy, onFollow, styles, color, muted }: {
  player: SquadPlayer;
  following: boolean;
  busy: boolean;
  onFollow?: () => void;
  styles: Styles;
  color: string;
  muted: string;
}) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const uri = player.imageUrl;
  const hasPhoto = !!uri && !/(^|\/)placeholder\.png(?:[?#]|$)/i.test(uri) && failedImage !== uri;
  const bat = player.role === 'BATSMAN' || player.role === 'ALL_ROUNDER' || player.role === 'WICKET_KEEPER';
  const ball = player.role === 'BOWLER' || player.role === 'ALL_ROUNDER';

  return (
    <View style={styles.playerRow}>
      <Pressable
        disabled={!player.playerId}
        accessibilityRole={player.playerId ? 'button' : undefined}
        accessibilityLabel={player.name}
        onPress={() => {
          if (player.playerId) navigate('TeamPediaDetailScreen', { playerId: player.playerId });
        }}
        style={styles.profile}
      >
        <Image source={hasPhoto ? { uri } : IMAGES.normalUser} style={styles.avatar} onError={() => setFailedImage(uri)} />
        <Text numberOfLines={2} style={styles.playerName}>{player.name}</Text>
        {player.isCaptain && <Text accessibilityLabel="Captain" style={[styles.badge, styles.captain]}>C</Text>}
        {player.isWicketKeeper && <Text accessibilityLabel="Wicketkeeper" style={[styles.badge, styles.keeper]}>WK</Text>}
        {bat && (
          <Svg width={s(17)} height={s(18)} viewBox="0 0 20 20" accessible={false}>
            <Path d="m11 7 1.5-1.4 2 2L5 18.2a1.7 1.7 0 0 1-2.4-2.5L11 7Z" fill="#D9A47F" />
            <Path d="m11.8 6.4 4.9-5a1.4 1.4 0 0 1 2 2l-4.9 5-2-2Z" fill="#6FA5E7" />
            <Path d="M4.9 16.7 12 9" stroke="#F3C6A5" strokeWidth={1.3} strokeLinecap="round" />
          </Svg>
        )}
        {ball && (
          <Svg width={s(13)} height={s(13)} viewBox="0 0 16 16" accessible={false}>
            <Circle cx={8} cy={8} r={7.6} fill="#F28395" />
            <Path d="M10.3 1.4c-3.1 2.9-4.9 6.5-5.9 12.7m7.6-11.5c-2.8 2.5-4.6 6.3-5.4 12.1" stroke="#A33E56" strokeWidth={1.1} fill="none" />
          </Svg>
        )}
      </Pressable>
      <Text style={[styles.number, styles.rankColumn]} numberOfLines={1} adjustsFontSizeToFit>{player.globalRank ?? '-'}</Text>
      <View style={styles.pointsColumn}>
        <View style={styles.pointsPill}>
          <Text style={styles.points} numberOfLines={1} adjustsFontSizeToFit>{fpFormat.format(player.fanithPoints)}</Text>
        </View>
      </View>
      <View style={styles.actionColumn}>
        {onFollow && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${following ? 'Unfollow' : 'Follow'} ${player.name}`}
            accessibilityState={{ busy, disabled: busy }}
            disabled={busy}
            onPress={onFollow}
            style={styles.action}
          >
            {busy ? <ActivityIndicator size="small" color={color} /> : following ? (
              <Svg width={s(17)} height={s(17)} viewBox="0 0 18 18" accessible={false}>
                <Path d="m3.5 9.2 3.6 3.6 7.4-7.4" stroke={muted} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </Svg>
            ) : <FollowIcon width={s(16)} height={s(14)} fill={color} />}
          </Pressable>
        )}
      </View>
    </View>
  );
}

const createStyles = (theme: themeType, dark: boolean) => StyleSheet.create({
  container: { flex: 1, paddingTop: 5, paddingHorizontal: s(14) },
  teams: { flexDirection: 'row', borderRadius: 24, backgroundColor: dark ? '#181B1E' : theme.backgroundColor2, marginBottom: 8 },
  team: { flex: 1, minHeight: 36, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, borderRadius: 24 },
  teamSelected: { backgroundColor: theme.secondery },
  teamLabel: { color: theme.text, fontFamily: fontFamily.semifont, fontSize: ms(14) },
  teamLabelSelected: { color: '#FFFFFF' },
  note: { color: theme.extraLightText, fontFamily: fontFamily.normalfont, fontSize: ms(11), paddingHorizontal: s(8), paddingBottom: 5 },
  columns: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: s(8), minHeight: 27 },
  columnLabel: { textAlign: 'center', color: theme.text, fontFamily: fontFamily.semifont, fontSize: ms(13) },
  playersColumn: { flex: 1, textAlign: 'left' },
  rankColumn: { width: s(43), textAlign: 'center' },
  pointsColumn: { width: s(67), alignItems: 'center', textAlign: 'center' },
  actionColumn: { width: s(35), alignItems: 'center', justifyContent: 'center' },
  listContent: { paddingHorizontal: s(2), paddingBottom: 21 },
  playerRow: { flexDirection: 'row', alignItems: 'center', minHeight: 53, paddingHorizontal: s(7), marginBottom: 6, borderWidth: StyleSheet.hairlineWidth, borderColor: dark ? '#85888C' : '#BCBFC1', borderRadius: 13, backgroundColor: theme.primaryLight },
  profile: { flex: 1, flexDirection: 'row', alignItems: 'center', columnGap: s(4), minHeight: 50 },
  avatar: { width: s(31), height: s(31), borderRadius: s(16), marginRight: s(5), backgroundColor: theme.primary },
  playerName: { flexShrink: 1, minWidth: 0, color: theme.text, fontFamily: fontFamily.mediumfont, fontSize: ms(13.5), lineHeight: ms(17) },
  badge: { minWidth: s(19), borderRadius: 10, overflow: 'hidden', paddingHorizontal: 4, textAlign: 'center', fontFamily: fontFamily.boldfont, fontSize: ms(10), lineHeight: ms(16) },
  captain: { color: '#231700', backgroundColor: '#F1CA54' },
  keeper: { color: '#FFFFFF', backgroundColor: '#245BBA' },
  number: { color: theme.text, fontFamily: fontFamily.mediumfont, fontSize: ms(13) },
  pointsPill: { width: s(57), minHeight: 32, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, borderWidth: 1, borderColor: theme.secondery, borderRadius: 20, backgroundColor: theme.primary },
  points: { color: theme.text, fontFamily: fontFamily.semifont, fontSize: ms(13) },
  action: { width: '100%', height: 44, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { color: theme.text, fontFamily: fontFamily.semifont, fontSize: ms(13), paddingHorizontal: s(7), paddingVertical: 8 },
  empty: { color: theme.extraLightText, fontFamily: fontFamily.normalfont, textAlign: 'center', padding: 18 },
  feedback: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 18, gap: 10 },
  message: { color: theme.text, textAlign: 'center', fontFamily: fontFamily.normalfont, fontSize: ms(13) },
  retry: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10, backgroundColor: theme.primaryLight },
  retryText: { color: theme.text, fontFamily: fontFamily.semifont, fontSize: ms(12) },
});
