import React, { useEffect, useMemo, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View, type ImageSourcePropType } from 'react-native';
import moment from 'moment';
import { useSelector } from 'react-redux';

import {
  CalendarIcon,
  HomeMatchCardFrame,
  RedDivider,
  TimerIcon,
  VSIcon,
} from '@/assets/svg/GameRoomComponentSvg';
import { BellIcon } from '@/assets/svg/MainSvg';
import GameRoomButton from '@/components/buttons/GameRoomButton';
import TeamSelectionModal from '@/components/modals/TeamSelectionModal';
import type { themeType } from '@/interface/theme.type';
import { useSetReminderMutation } from '@/service/rtkQuery/endpoints/gameRoomEndpoints';
import type { RootState } from '@/store';
import { FirebaseAnalytics } from '@/utils/firebaseAnalytics';
import { fontFamily } from '@/utils/fontIcon.utils';
import { MetaEvents } from '@/utils/metaEvents';
import { navigate } from '@/utils/navigation.utils';
import { ms, s } from '@/utils/responsive.utils';
import SponsorBanner, { type Sponsor } from '../SponsorBanner';
import type { GameRoomTabName } from './GameRoomTab';

const BATTING_ART = require('@/assets/images/Batting.png');
const BOWLING_ART = require('@/assets/images/bawling.png');

interface CardTeam {
  id: string;
  name: string;
  shortName: string;
  logo: ImageSourcePropType | undefined;
  color?: string | null;
  fanRank?: number | null;
  fanPoints?: number;
  score: string;
  overs: string;
}

export interface GameRoomItem {
  id: string;
  status: GameRoomTabName;
  teamA: CardTeam;
  teamB: CardTeam;
  matchTitle: string;
  startTime?: string | null;
  statusReason?: string | null;
  reminderEnabled?: boolean;
  myParticipation?: { supportedTeamId: string };
  activeSponsor?: Sponsor | null;
}

type CardStyles = ReturnType<typeof createStyles>;

const MatchTeam = ({ team, showScore, away, styles }: {
  team: CardTeam;
  showScore: boolean;
  away?: boolean;
  styles: CardStyles;
}) => (
  <View style={[styles.team, away && styles.awayTeam]}>
    <View style={styles.teamIdentity}>
      {team.logo ? (
        <Image source={team.logo} style={styles.teamLogo} resizeMode="contain" />
      ) : (
        <View style={styles.teamLogo} />
      )}
      <Text style={styles.teamName} numberOfLines={1} adjustsFontSizeToFit>
        {team.shortName}
      </Text>
    </View>
    {showScore && (
      <View style={styles.teamScore}>
        <Text style={styles.score} numberOfLines={1} adjustsFontSizeToFit>{team.score}</Text>
        {!!team.overs && <Text style={styles.overs} numberOfLines={1}>{team.overs}</Text>}
      </View>
    )}
  </View>
);

const GameRoomCard = ({ item }: { item: GameRoomItem }) => {
  const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyles(themeColor, isDarkTheme), [themeColor, isDarkTheme]);
  const isUpcoming = item.status === 'UPCOMING';
  const [selectedRoom, setSelectedRoom] = useState<GameRoomItem | null>(null);
  const [timeLeft, setTimeLeft] = useState('');
  const [reminderEnabled, setReminderEnabled] = useState(Boolean(item.reminderEnabled));
  const [setReminder, { isLoading: isSavingReminder }] = useSetReminderMutation();

  const kickoff = useMemo(() => {
    if (!isUpcoming || !item.startTime) return null;
    const date = moment(item.startTime, [moment.ISO_8601, moment.RFC_2822], true);
    return date.isValid() ? date : null;
  }, [isUpcoming, item.startTime]);

  useEffect(() => {
    setReminderEnabled(Boolean(item.reminderEnabled));
  }, [item.id, item.reminderEnabled]);

  useEffect(() => {
    if (!kickoff) return;

    let timeout: ReturnType<typeof setTimeout>;
    const updateCountdown = () => {
      const remaining = kickoff.valueOf() - Date.now();
      if (remaining <= 0) {
        setTimeLeft('');
        return;
      }

      const seconds = Math.ceil(remaining / 1000);
      setTimeLeft([
        Math.floor(seconds / 3600),
        Math.floor(seconds / 60) % 60,
        seconds % 60,
      ].map(value => String(value).padStart(2, '0')).join(':'));
      timeout = setTimeout(updateCountdown, remaining % 1000 || 1000);
    };

    updateCountdown();
    return () => clearTimeout(timeout);
  }, [kickoff]);

  const handleReminderPress = async () => {
    try {
      const response = await setReminder(item.id).unwrap();
      if (response.success && typeof response.data?.reminderEnabled === 'boolean') {
        setReminderEnabled(response.data.reminderEnabled);
      } else if (__DEV__) {
        console.warn('[GameRoomCard] reminder_update_failed', { reason: 'invalid_response' });
      }
    } catch {
      if (__DEV__) console.warn('[GameRoomCard] reminder_update_failed', { reason: 'request_failed' });
    }
  };

  const enterRoom = (room: GameRoomItem, team: 'teamA' | 'teamB', supportedTeamId: string) => {
    MetaEvents.logJoinFanRoom(room.id);
    FirebaseAnalytics.logGameroomEntry(room.id, 'live');
    navigate('LiveChat', {
      matchId: room.id,
      team,
      teamA: room.teamA,
      teamB: room.teamB,
      matchTitle: room.matchTitle,
      supportedTeamId,
    });
  };

  const handleEnterRoom = () => {
    if (isUpcoming) return;
    const supportedTeamId = item.myParticipation?.supportedTeamId;
    if (supportedTeamId) {
      enterRoom(item, supportedTeamId === item.teamA.id ? 'teamA' : 'teamB', supportedTeamId);
      return;
    }
    setSelectedRoom(item);
  };

  const handleTeamSelect = (team: 'teamA' | 'teamB') => {
    if (!selectedRoom) return;
    MetaEvents.logSelectTeam(selectedRoom[team].name);
    enterRoom(selectedRoom, team, selectedRoom[team].id);
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
          <HomeMatchCardFrame
            homeColor={item.teamA.color}
            awayColor={item.teamB.color}
            surfaceColor={themeColor.primary}
            width="100%"
            height="100%"
            preserveAspectRatio="none"
          />
        </View>

        <View style={styles.artwork} pointerEvents="none" accessible={false}>
          <Image source={BATTING_ART} style={styles.battingArt} resizeMode="contain" />
          <Image source={BOWLING_ART} style={styles.bowlingArt} resizeMode="contain" />
        </View>

        {isUpcoming && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={reminderEnabled ? 'Turn off match reminder' : 'Set match reminder'}
            accessibilityState={{ disabled: isSavingReminder, selected: reminderEnabled }}
            disabled={isSavingReminder}
            hitSlop={s(4)}
            onPress={handleReminderPress}
            style={styles.reminder}
          >
            <BellIcon fill={reminderEnabled ? themeColor.secondery : themeColor.text} width={s(20)} height={s(20)} />
          </TouchableOpacity>
        )}

        <View style={styles.matchup}>
          <MatchTeam team={item.teamA} showScore={!isUpcoming} styles={styles} />
          <VSIcon width={s(40)} height={s(40)} fill={themeColor.text} />
          <MatchTeam team={item.teamB} showScore={!isUpcoming} styles={styles} away />
        </View>

        {isUpcoming && kickoff ? (
          <View style={styles.schedule}>
            <CalendarIcon fill={themeColor.text} width={s(12)} height={s(12)} />
            <Text style={styles.scheduleText}>{kickoff.format('MMM D')}</Text>
            <TimerIcon fill={themeColor.text} width={s(12)} height={s(12)} />
            <Text style={styles.scheduleText}>{kickoff.format('h:mm A')}</Text>
          </View>
        ) : (
          <Text style={styles.status} numberOfLines={2}>
            {isUpcoming ? 'Kickoff time TBD' : item.statusReason || (item.status === 'PREVIOUS' ? 'Match completed' : 'Live match')}
          </Text>
        )}

        <RedDivider width="76%" height={s(3)} stroke={themeColor.secondery} preserveAspectRatio="none" style={styles.divider} />

        {kickoff && (
          timeLeft ? (
            <Text accessibilityLabel={'Starts in ' + timeLeft} style={styles.countdown}>{timeLeft}</Text>
          ) : (
            <Text style={styles.scheduleText}>Awaiting start</Text>
          )
        )}

        <GameRoomButton
          title="ENTER FAN ROOM"
          titleStyle={styles.buttonTitle}
          height="100%"
          style={styles.roomButton}
          isLocked={isUpcoming}
          onPress={handleEnterRoom}
        />
      </View>

      {item.activeSponsor?.isActive && <SponsorBanner sponsor={item.activeSponsor} />}

      <TeamSelectionModal
        visible={!!selectedRoom}
        onClose={() => setSelectedRoom(null)}
        teamA={selectedRoom?.teamA}
        teamB={selectedRoom?.teamB}
        onSelectTeam={handleTeamSelect}
      />
    </View>
  );
};

export default GameRoomCard;

const createStyles = (theme: themeType, isDarkTheme: boolean) => {
  const detailColor = isDarkTheme ? '#CCC6CB' : '#535056';

  return StyleSheet.create({
    container: {
      rowGap: s(2),
    },
    card: {
      minHeight: s(188),
      justifyContent: 'center',
      paddingTop: s(25),
      paddingBottom: s(12),
      paddingHorizontal: s(23),
      rowGap: s(2),
    },
    artwork: {
      position: 'absolute',
      top: s(12),
      bottom: s(12),
      left: s(18),
      right: s(16),
      opacity: isDarkTheme ? 0.72 : 0.5,
    },
    battingArt: {
      height: '100%',
      aspectRatio: 163 / 339,
    },
    bowlingArt: {
      position: 'absolute',
      right: 0,
      top: s(24),
      height: '62%',
      aspectRatio: 169 / 148,
    },
    reminder: {
      position: 'absolute',
      top: s(9),
      right: s(10),
      width: s(38),
      height: s(36),
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1,
    },
    matchup: {
      flexDirection: 'row',
      alignItems: 'center',
      columnGap: s(5),
      minHeight: s(70),
    },
    team: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'flex-start',
      columnGap: s(3),
    },
    awayTeam: {
      flexDirection: 'row-reverse',
    },
    teamIdentity: {
      width: s(56),
      alignItems: 'center',
      rowGap: s(3),
    },
    teamLogo: {
      width: s(52),
      height: s(43),
    },
    teamName: {
      maxWidth: '100%',
      color: theme.text,
      fontFamily: fontFamily.boldfont,
      fontSize: ms(13),
      includeFontPadding: false,
    },
    teamScore: {
      flex: 1,
      minWidth: 0,
      minHeight: s(43),
      justifyContent: 'center',
      alignItems: 'center',
    },
    score: {
      maxWidth: '100%',
      color: theme.text,
      fontFamily: fontFamily.semifont,
      fontSize: ms(16),
      includeFontPadding: false,
    },
    overs: {
      color: detailColor,
      fontFamily: fontFamily.normalfont,
      fontSize: ms(11),
      includeFontPadding: false,
    },
    status: {
      color: detailColor,
      fontFamily: fontFamily.normalfont,
      fontSize: ms(11),
      fontStyle: 'italic',
      textAlign: 'center',
      includeFontPadding: false,
    },
    schedule: {
      flexDirection: 'row',
      alignSelf: 'center',
      alignItems: 'center',
      columnGap: s(4),
    },
    scheduleText: {
      color: detailColor,
      fontFamily: fontFamily.mediumfont,
      fontSize: ms(9),
      textAlign: 'center',
      includeFontPadding: false,
    },
    divider: {
      alignSelf: 'center',
    },
    countdown: {
      color: isDarkTheme ? '#FFD3CC' : theme.secondery,
      fontFamily: fontFamily.dseg7ClassicRegular,
      fontSize: ms(10),
      textAlign: 'center',
      textShadowColor: theme.secondery,
      textShadowOffset: { width: 0, height: 0 },
      textShadowRadius: 5,
      includeFontPadding: false,
    },
    roomButton: {
      width: '72%',
      height: s(51),
      marginTop: -s(5),
      marginBottom: -s(4),
    },
    buttonTitle: {
      fontFamily: fontFamily.boldfont,
      fontSize: ms(14),
    },
  });
};
