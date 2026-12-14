import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import Svg, { Path } from 'react-native-svg';
import moment from 'moment';
import type { themeType } from '@/interface/theme.type';
import { useGetRoomInfoQuery, type MatchInfoState, type RoomInfo } from '@/service/rtkQuery/endpoints/gameRoomEndpoints';
import { watchRoomMatchInfo } from '@/service/socket/socketService';
import type { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { ms, s } from '@/utils/responsive.utils';

const iconPaths = {
  match: 'M12 2.8a9.2 9.2 0 1 0 0 18.4 9.2 9.2 0 0 0 0-18.4ZM4.3 16.9 16.8 4.4M7.2 19.6 19.6 7.2M3 12.5 12.5 3',
  series: 'M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H3v3a3.5 3.5 0 0 0 4.7 3.3M17 6h4v3a3.5 3.5 0 0 1-4.7 3.3M12 14v5M9 19h6M7 21h10',
  venue: 'M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 0 1 14 0ZM12 7.4a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2Z',
  date: 'M4 5h16v16H4V5ZM8 3v4M16 3v4M4 9h16M8 13h.5M12 13h.5M16 13h.5M8 17h.5M12 17h.5',
  status: 'M12 11.5a.5.5 0 1 0 0 1 .5.5 0 0 0 0-1ZM8.6 8.6a4.8 4.8 0 0 0 0 6.8m6.8-6.8a4.8 4.8 0 0 1 0 6.8M5.5 5.5a9.2 9.2 0 0 0 0 13m13-13a9.2 9.2 0 0 1 0 13',
  toss: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM7.5 15.8l8.9-8.9M8.5 7.2l1.8 1.8m2.8 4.3 3.1 3.1m-7.4-4.7 4.5 4.5',
  umpires: 'M7 10l1.6-6h6.8l1.6 6M5.2 10.3a20 20 0 0 1 13.6 0c3.2 1 3.2 4-.3 4.8a28 28 0 0 1-13 0c-3.5-.8-3.5-3.8-.3-4.8ZM7.8 16l-1 4h10.4l-1-4',
  weather: 'M6 19h12a3.4 3.4 0 0 0 .4-6.8 5.2 5.2 0 0 0-9.6-1.4A4.1 4.1 0 0 0 6 19Zm7.8-9.8a3.6 3.6 0 0 1 6.8 1.6M17.5 3v2m4.6.4-1.4 1.4M22 10h1.1M12.7 5.4l1.4 1.4',
};

type InfoIcon = keyof typeof iconPaths;
type Styles = ReturnType<typeof createStyles>;

const legacyStates: Partial<Record<string, MatchInfoState>> = {
  UPCOMING: 'UPCOMING',
  SCHEDULED: 'UPCOMING',
  'NOT STARTED': 'UPCOMING',
  LIVE: 'LIVE',
  ONGOING: 'LIVE',
  '1ST INNINGS': 'LIVE',
  '2ND INNINGS': 'LIVE',
  'INNINGS BREAK': 'LIVE',
  DELAYED: 'DELAYED',
  COMPLETED: 'COMPLETED',
  FINISHED: 'COMPLETED',
  ABANDONED: 'ABANDONED',
  CANCELLED: 'ABANDONED',
};

function formatStartTime(startTime?: string | null) {
  if (!startTime) return '-';
  const kickoff = moment(startTime, moment.ISO_8601, true);
  return kickoff.isValid() ? kickoff.format('D MMM, h:mm A') : '-';
}

function legacyDetails(room?: RoomInfo, matchTitle?: string) {
  const home = room?.homeTeam?.shortName || room?.homeTeam?.name;
  const away = room?.awayTeam?.shortName || room?.awayTeam?.name;
  const state = legacyStates[room?.status?.trim().toUpperCase() ?? ''];
  const statusText = room?.statusReason?.trim();
  return {
    matchTitle: home && away ? `${home} vs ${away}` : matchTitle,
    series: room?.seasonName || room?.leagueName,
    venue: room?.venue,
    startTime: room?.startTime,
    state,
    statusText: statusText?.toUpperCase() !== state ? statusText : undefined,
  };
}

interface Props {
  matchId: string;
  roomId?: string;
  matchTitle?: string;
}

export default function RoomMatchInfo({ matchId, roomId, matchTitle }: Props) {
  const focused = useIsFocused();
  const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyles(themeColor, isDarkTheme), [themeColor, isDarkTheme]);
  const { currentData: room, isFetching, isError, isUninitialized, refetch } = useGetRoomInfoQuery(matchId, {
    skip: !focused,
    refetchOnMountOrArgChange: true,
  });
  const [refreshPending, setRefreshPending] = useState(false);
  const observedRoomId = roomId ?? room?.id;

  useEffect(() => {
    if (!focused) return;
    return watchRoomMatchInfo(matchId, observedRoomId, () => setRefreshPending(true));
  }, [focused, matchId, observedRoomId]);

  useEffect(() => {
    if (focused && refreshPending && !isFetching && !isUninitialized) {
      setRefreshPending(false);
      refetch();
    }
  }, [focused, isFetching, isUninitialized, refreshPending, refetch]);

  if (!room && isFetching) {
    return <ActivityIndicator style={styles.feedback} accessibilityLabel="Loading match information" color={themeColor.secondery} />;
  }
  if (!room && isError) {
    return (
      <View style={styles.feedback}>
        <Text style={styles.value}>Could not load match information.</Text>
        <TouchableOpacity accessibilityRole="button" style={styles.retry} onPress={() => refetch()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const info = room?.matchInfo;
  const details = info ?? legacyDetails(room, matchTitle);
  const venue = details.venue && info?.venueCity ? `${details.venue},\n${info.venueCity}` : details.venue;
  const football = room?.sport === 'FOOTBALL';
  const { state, statusText } = details;
  const status = state ? (
    <Text style={styles.value}>
      <Text style={[styles.state, state === 'LIVE' && styles.live, state === 'DELAYED' && styles.delayed]}>
        {state === 'LIVE' ? '• LIVE' : state}
      </Text>
      {!!statusText && `  —  ${statusText}`}
    </Text>
  ) : statusText;
  const matchRows: { icon: InfoIcon; label: string; value: React.ReactNode }[] = [
    { icon: 'match', label: 'Match', value: details.matchTitle },
    { icon: 'series', label: 'Series', value: details.series },
    { icon: 'venue', label: 'Venue', value: venue },
    { icon: 'date', label: 'Date / time', value: formatStartTime(details.startTime) },
    { icon: 'status', label: 'Status', value: status },
  ];

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.card}>
        {matchRows.map(row => <InfoRow key={row.icon} {...row} styles={styles} color={themeColor.text} />)}
        {!football && <InfoRow icon="toss" label="Toss" value={info?.toss?.text} styles={styles} color={themeColor.text} />}
        <Text accessibilityRole="header" style={styles.sectionHeading}>{football ? 'CONDITIONS' : 'OFFICIALS / CONDITIONS'}</Text>
        {!football && (
          <InfoRow
            icon="umpires"
            label="Umpires"
            value={info?.officials?.onFieldUmpires?.join(', ')}
            styles={styles}
            color={themeColor.text}
          />
        )}
        <InfoRow icon="weather" label="Weather" value={info?.weather} styles={styles} color={themeColor.text} last />
      </View>
    </ScrollView>
  );
}

function InfoRow({ icon, label, value, styles, color, last }: {
  icon: InfoIcon;
  label: string;
  value: React.ReactNode;
  styles: Styles;
  color: string;
  last?: boolean;
}) {
  return (
    <View style={[styles.row, !last && styles.divider]}>
      <Svg width={s(22)} height={s(22)} viewBox="0 0 24 24" fill="none" accessible={false}>
        <Path d={iconPaths[icon]} stroke={color} strokeOpacity={0.82} strokeWidth={1.65} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.valueContainer}>
        {React.isValidElement(value) ? value : <Text style={styles.value}>{value || '-'}</Text>}
      </View>
    </View>
  );
}

const createStyles = (theme: themeType, dark: boolean) => {
  const rowBorder = dark ? '#343638' : '#D6D7D9';

  return StyleSheet.create({
    scroll: { flex: 1 },
    content: { paddingHorizontal: s(14), paddingTop: 6, paddingBottom: 24 },
    card: { borderWidth: StyleSheet.hairlineWidth, borderColor: dark ? '#282A2D' : rowBorder, borderRadius: 22, paddingHorizontal: s(9), paddingTop: 7, paddingBottom: 3 },
    row: { minHeight: 51, flexDirection: 'row', alignItems: 'center', columnGap: s(10), paddingVertical: 10, paddingHorizontal: s(5) },
    divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: rowBorder },
    label: { flex: 0.85, minWidth: 0, color: dark ? '#D5D6D8' : theme.text, fontFamily: fontFamily.normalfont, fontSize: ms(13.5) },
    valueContainer: { flex: 1.4, minWidth: 0 },
    value: { textAlign: 'right', color: theme.text, fontFamily: fontFamily.normalfont, fontSize: ms(13.5), lineHeight: ms(19) },
    state: { fontFamily: fontFamily.boldfont },
    live: { color: dark ? '#61CA81' : '#177A38' },
    delayed: { color: dark ? '#EDC16C' : '#845303' },
    sectionHeading: { color: theme.text, fontFamily: fontFamily.semifont, fontSize: ms(14), paddingTop: 28, paddingBottom: 15, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: rowBorder },
    feedback: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, gap: 10 },
    retry: { borderRadius: 10, backgroundColor: theme.primaryLight, paddingVertical: 8, paddingHorizontal: 16 },
    retryText: { color: theme.text, fontFamily: fontFamily.semifont, fontSize: ms(12) },
  });
};
