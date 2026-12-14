import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSelector } from 'react-redux';
import { IMAGES } from '@/assets';
import { useRoomScorecard } from '@/hooks/useRoomScorecard';
import type { themeType } from '@/interface/theme.type';
import type { ScorecardInnings, ScorecardPlayerName } from '@/service/rtkQuery/types/scorecard.type';
import type { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { ms, s } from '@/utils/responsive.utils';

type Styles = ReturnType<typeof createStyles>;
type Cell = React.ReactNode;

interface Column {
  label: string;
  weight: number;
  align?: 'left' | 'center';
}

const batting: Column[] = [
  { label: 'Batting', weight: 4, align: 'left' },
  { label: 'B', weight: 1 },
  { label: 'R', weight: 1 },
  { label: '4s', weight: 0.9 },
  { label: '6s', weight: 0.9 },
  { label: 'S/R', weight: 1.25 },
];

const bowling: Column[] = [
  { label: 'Bowling', weight: 4, align: 'left' },
  { label: 'O', weight: 1 },
  { label: 'M', weight: 1 },
  { label: 'R', weight: 0.9 },
  { label: 'W', weight: 0.9 },
  { label: 'Econ', weight: 1.25 },
];

const wickets: Column[] = [
  { label: 'Wkt', weight: 0.75 },
  { label: 'Score', weight: 1 },
  { label: 'Batsman (Runs)', weight: 2.4 },
  { label: 'Overs', weight: 1 },
];

const partnerships: Column[] = [
  { label: 'Runs', weight: 1 },
  { label: 'Batsman (Runs)', weight: 3.15 },
  { label: 'Overs', weight: 1 },
];

const playerName = (player: ScorecardPlayerName) => player.shortName || player.name;

function inningsTabs(innings: ScorecardInnings[]) {
  const regular = innings.filter(item => !item.isSuperOver);
  const teams = regular.flatMap(item => item.battingTeam ? [item.battingTeam.id] : []);
  const showInningsOrder = regular.length > 2 || new Set(teams).size < teams.length;
  const counts = new Map<string, number>();
  const ordinals = ['1st', '2nd', '3rd', '4th'];

  return innings.map(item => {
    const team = item.battingTeam;
    const code = team?.code || team?.name;
    let label = code || `Innings ${item.inningsNumber}`;
    if (item.isSuperOver) {
      label = code ? `Super Over (${code})` : 'Super Over';
    } else if (showInningsOrder && team) {
      const count = (counts.get(team.id) ?? 0) + 1;
      counts.set(team.id, count);
      label = `${label} ${ordinals[count - 1] ?? count} Inn`;
    }
    return { innings: item, label };
  });
}

function RoomScorecard({ roomId }: { roomId: string }) {
  const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyles(themeColor, isDarkTheme), [themeColor, isDarkTheme]);
  const { scorecard, loading, error, retry } = useRoomScorecard(roomId);
  const [selectedNumber, setSelectedNumber] = useState<number | null>(null);
  const innings = scorecard?.innings;
  const tabs = useMemo(() => inningsTabs(innings ?? []), [innings]);
  const selected = tabs.find(tab => tab.innings.inningsNumber === selectedNumber) ??
    tabs.find(tab => tab.innings.isCurrent) ?? tabs[0];

  if (!selected) {
    return (
      <View style={styles.message}>
        {!scorecard && loading ? (
          <ActivityIndicator accessibilityLabel="Loading scorecard" color={themeColor.secondery} />
        ) : (
          <>
            <Text style={styles.messageText}>{error || 'Scorecard will appear once play starts.'}</Text>
            {error && (
              <TouchableOpacity accessibilityRole="button" onPress={retry} style={styles.retry}>
                <Text style={styles.retryLabel}>Retry</Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </View>
    );
  }

  return (
    <ScrollView style={styles.body} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.card}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityRole="tablist" contentContainerStyle={styles.inningsTabs}>
          {tabs.map(tab => (
            <TouchableOpacity
              key={tab.innings.inningsNumber}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: tab === selected }}
              style={styles.inningsTab}
              onPress={() => setSelectedNumber(tab.innings.inningsNumber)}
            >
              <Text numberOfLines={1} style={[styles.inningsLabel, tab === selected && styles.inningsSelected]}>{tab.label}</Text>
              {tab === selected && <View style={styles.underline} />}
            </TouchableOpacity>
          ))}
        </ScrollView>
        <InningsTable innings={selected.innings} final={scorecard?.isFinal === true} styles={styles} />
      </View>
    </ScrollView>
  );
}

export default RoomScorecard;

function InningsTable({ innings, final, styles }: { innings: ScorecardInnings; final: boolean; styles: Styles }) {
  const { extras, total } = innings;
  const extrasParts = [
    ['b', extras.byes],
    ['lb', extras.legByes],
    ['w', extras.wides],
    ['nb', extras.noBalls],
    ['p', extras.penalty],
  ].filter(([, value]) => value !== 0).map(([code, value]) => `${code}${value}`);
  const extrasText = extrasParts.length ? `${extras.total} (${extrasParts.join(' ')})` : String(extras.total);

  return (
    <>
      <ScorecardRow columns={batting} styles={styles} heading band />
      {innings.batting.map(player => (
        <ScorecardRow
          key={player.id}
          columns={batting}
          values={[
            <Player player={player} dismissal={player.dismissal} captain={player.isCaptain} styles={styles} />,
            player.balls, player.runs, player.fours, player.sixes, player.strikeRate,
          ]}
          styles={styles}
          divided
        />
      ))}
      {innings.yetToBat.length > 0 && (
        <Text style={styles.waiting}>
          <Text style={styles.waitingTitle}>{innings.isCurrent && !final ? 'Yet to bat' : 'Did not bat'}</Text>
          {'  '}{innings.yetToBat.map(playerName).join(', ')}
        </Text>
      )}
      <SummaryRow label="Extras" value={extrasText} styles={styles} />
      <SummaryRow label="Total" value={`${total.runs}/${total.wickets} (${total.overs} ov)`} styles={styles} />

      <ScorecardRow columns={bowling} styles={styles} heading band />
      {innings.bowling.map(player => (
        <ScorecardRow
          key={player.id}
          columns={bowling}
          values={[
            <Player player={player} styles={styles} />,
            player.overs, player.maidens, player.runs, player.wickets, player.economy.toFixed(2),
          ]}
          styles={styles}
          divided
        />
      ))}

      <Text style={styles.sectionHeading}>Fall of Wickets ({innings.fallOfWickets.length})</Text>
      <ScorecardRow columns={wickets} styles={styles} heading compact />
      {innings.fallOfWickets.map(wicket => (
        <ScorecardRow
          key={wicket.wicket}
          columns={wickets}
          values={[wicket.wicket, wicket.score, `${playerName(wicket.player)} (${wicket.playerRuns})`, wicket.overs]}
          styles={styles}
          compact
        />
      ))}

      <Text style={styles.sectionHeading}>Partnerships ({innings.partnerships.length})</Text>
      <ScorecardRow columns={partnerships} styles={styles} heading compact />
      {innings.partnerships.map(partnership => (
        <ScorecardRow
          key={partnership.wicket}
          columns={partnerships}
          values={[
            `${partnership.runs}${partnership.isUnbroken ? '*' : ''}`,
            partnership.batters.map(batter => `${playerName(batter)} (${batter.runs})`).join(' & '),
            partnership.endedAtOvers ?? '—',
          ]}
          styles={styles}
          compact
        />
      ))}
    </>
  );
}

function ScorecardRow({ columns, values, styles, heading, band, divided, compact }: {
  columns: Column[];
  values?: Cell[];
  styles: Styles;
  heading?: boolean;
  band?: boolean;
  divided?: boolean;
  compact?: boolean;
}) {
  return (
    <View style={[styles.row, compact && styles.compactRow, band && styles.band, divided && styles.divided]}>
      {columns.map((column, index) => {
        const value = values ? values[index] : column.label;
        return (
          <View key={column.label} style={[styles.cell, { flex: column.weight }]}>
            {typeof value === 'string' || typeof value === 'number' ? (
              <Text
                style={[styles.value, column.align === 'left' && styles.left, heading && styles.columnHeading]}
                numberOfLines={compact && !heading ? 2 : 1}
                adjustsFontSizeToFit
              >
                {value}
              </Text>
            ) : value}
          </View>
        );
      })}
    </View>
  );
}

function Player({ player, captain, dismissal, styles }: {
  player: ScorecardPlayerName & { imageUrl: string | null };
  captain?: boolean;
  dismissal?: string;
  styles: Styles;
}) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const uri = player.imageUrl;
  const hasPhoto = !!uri && !/(^|\/)placeholder\.png(?:[?#]|$)/i.test(uri) && failedImage !== uri;

  return (
    <TouchableOpacity style={styles.player} accessibilityRole="button" accessibilityLabel={player.name} onPress={() => Alert.alert(player.name)}>
      <Image
        source={hasPhoto ? { uri } : IMAGES.normalUser}
        style={styles.avatar}
        onError={() => setFailedImage(uri)}
      />
      <View style={styles.playerDetails}>
        <View style={styles.playerName}>
          <Text style={styles.name} numberOfLines={1}>{playerName(player)}</Text>
          {captain && <Text accessibilityLabel="Captain" style={styles.captain}>C</Text>}
        </View>
        {!!dismissal && <Text style={styles.dismissal} numberOfLines={2}>{dismissal}</Text>}
      </View>
    </TouchableOpacity>
  );
}

function SummaryRow({ label, value, styles }: { label: string; value: string; styles: Styles }) {
  return (
    <View style={styles.summary}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
  );
}

const createStyles = (theme: themeType, dark: boolean) => {
  const divider = dark ? '#393C40' : '#D6D6DA';
  const muted = dark ? '#A9AAAE' : '#57595E';
  const band = dark ? '#383838' : '#EAEAEA';

  return StyleSheet.create({
    body: { flex: 1 },
    content: { paddingHorizontal: s(16), paddingTop: 8, paddingBottom: 24 },
    card: { borderWidth: 1, borderColor: divider, borderRadius: 10, overflow: 'hidden', backgroundColor: theme.primary },
    inningsTabs: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 6 },
    inningsTab: { minHeight: 38, minWidth: s(84), justifyContent: 'center', alignItems: 'center', paddingHorizontal: s(8) },
    inningsLabel: { color: theme.extraLightText, fontFamily: fontFamily.semifont, fontSize: ms(12) },
    inningsSelected: { color: theme.text },
    underline: { position: 'absolute', bottom: 0, width: s(43), height: 3, borderRadius: 2, backgroundColor: theme.text },
    row: { flexDirection: 'row', alignItems: 'center', minHeight: 34, paddingVertical: 5, paddingHorizontal: s(7) },
    compactRow: { minHeight: 23, paddingVertical: 2 },
    band: { backgroundColor: band },
    divided: { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: divider },
    cell: { minWidth: 0, justifyContent: 'center' },
    value: { color: muted, textAlign: 'center', fontFamily: fontFamily.mediumfont, fontSize: ms(12) },
    columnHeading: { color: theme.text, fontFamily: fontFamily.mediumfont, fontSize: ms(12) },
    left: { textAlign: 'left', paddingLeft: s(8) },
    player: { flexDirection: 'row', alignItems: 'center', gap: s(6), minHeight: 29, paddingRight: s(3) },
    avatar: { width: s(23), height: s(23), borderRadius: s(12), backgroundColor: theme.primaryLight },
    playerDetails: { flex: 1 },
    playerName: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    name: { flexShrink: 1, color: muted, fontFamily: fontFamily.mediumfont, fontSize: ms(12) },
    captain: { minWidth: 13, borderRadius: 7, overflow: 'hidden', textAlign: 'center', backgroundColor: '#F4CB4E', color: '#1B1400', fontSize: 9, fontFamily: fontFamily.boldfont },
    dismissal: { color: muted, fontFamily: fontFamily.normalfont, fontSize: ms(9) },
    waiting: { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: divider, color: muted, fontFamily: fontFamily.normalfont, fontSize: ms(11), paddingVertical: 6, paddingHorizontal: s(10) },
    waitingTitle: { color: theme.text, fontFamily: fontFamily.mediumfont },
    summary: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: s(12), minHeight: 29, paddingVertical: 4, paddingHorizontal: s(10), borderBottomWidth: StyleSheet.hairlineWidth, borderColor: divider },
    summaryLabel: { color: muted, fontFamily: fontFamily.mediumfont, fontSize: ms(12) },
    summaryValue: { flexShrink: 1, textAlign: 'right', color: theme.text, fontFamily: fontFamily.normalfont, fontSize: ms(12) },
    sectionHeading: { color: theme.text, backgroundColor: band, fontFamily: fontFamily.mediumfont, fontSize: ms(12), paddingHorizontal: s(15), paddingVertical: 8 },
    message: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 18, gap: 10 },
    messageText: { color: muted, textAlign: 'center', fontFamily: fontFamily.normalfont, fontSize: ms(13) },
    retry: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 10, backgroundColor: theme.primaryLight },
    retryLabel: { color: theme.text, fontFamily: fontFamily.semifont, fontSize: ms(12) },
  });
};
