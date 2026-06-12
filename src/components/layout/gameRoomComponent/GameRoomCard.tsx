import { StyleSheet, Text, View, Image, TouchableOpacity, Alert } from 'react-native';
import React, { useMemo, useState, useEffect } from 'react';
import moment from 'moment';
import { themeType } from '../../../interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import {
  GameRoomCardSvg,
  RedDivider,
  VSIcon,
  TimerIcon,
} from '@/assets/svg/GameRoomComponentSvg';
import GameRoomButton from '@/components/buttons/GameRoomButton';
import { navigate } from '@/utils/navigation.utils';
import TeamSelectionModal from '@/components/modals/TeamSelectionModal';
import { BellIcon } from '@/assets/svg/MainSvg';
import { useSetReminderMutation } from '@/service/rtkQuery/endpoints/gameRoomEndpoints';
import { ms, s, vs } from '@/utils/responsive.utils';

import SponsorBanner, { Sponsor } from '../SponsorBanner';
import { MetaEvents } from '@/utils/metaEvents';
import { FirebaseAnalytics } from '@/utils/firebaseAnalytics';

interface GameRoomCardProps {
  item: {
    id: string;
    status: string;
    teamA: {
      id: string;
      name: string;
      shortName: string;
      logo: any;
      score: string;
      overs: string;
    };
    teamB: {
      id: string;
      name: string;
      shortName: string;
      logo: any;
      score: string;
      overs: string;
    };
    matchTitle: string;
    timer: string;
    showTimer?: boolean;
    statusReason?: string;
    reminderEnabled?: boolean;
    myParticipation?: {
      supportedTeamId: string;
      joinedAt: string;
    };
    activeSponsor?: Sponsor | null;
  };
}

const GameRoomCard = ({ item }: GameRoomCardProps) => {

  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [timeLeft, setTimeLeft] = useState('');
  const [reminderEnabled, setReminderEnabled] = useState(item.reminderEnabled);
  const [setReminder] = useSetReminderMutation();
  // console.log('item--->', item);
  useEffect(() => {
    setReminderEnabled(item.reminderEnabled);
  }, [item.reminderEnabled]);

  const handleReminderPress = async () => {
    try {
      const response: any = await setReminder(item.id).unwrap();
      if (response.success) {
        setReminderEnabled(response.data?.reminderEnabled);
      } else {
        console.log(response.message);
      }
    } catch (error: any) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (!item.showTimer) return;

    const updateTimer = () => {
      const now = moment();
      const start = moment(item.timer);
      const duration = moment.duration(start.diff(now));

      if (duration.asSeconds() <= 0) {
        setTimeLeft('');
        return;
      }

      const totalHours = Math.floor(duration.asHours());
      const minutes = duration.minutes();
      const seconds = duration.seconds();

      const formatted = `${totalHours > 0 ? totalHours + ':' : ''}${minutes < 10 ? '0' + minutes : minutes}:${seconds < 10 ? '0' + seconds : seconds}`;
      setTimeLeft(formatted);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [item.timer, item.showTimer]);

  const handleEnterChatRoom = () => {
    if (item.status === 'UPCOMING') {
      return;
    }
    MetaEvents.logJoinFanRoom(item.id);

    if (item.myParticipation?.supportedTeamId) {
      const team = item.myParticipation.supportedTeamId === item.teamA.id ? 'teamA' : 'teamB';
      MetaEvents.logJoinFanRoom(item.id);
      // Track gameroom_entry — direct path (already has team participation)
      FirebaseAnalytics.logGameroomEntry(String(item.id), 'live');
      navigate('LiveChat', {
        matchId: item.id,
        team: team,
        teamA: item.teamA,
        teamB: item.teamB,
        matchTitle: item.matchTitle,
        supportedTeamId: item.myParticipation.supportedTeamId,
      });
      return;
    }

    setShowTeamModal(true);
  };

  const handleTeamSelect = (team: 'teamA' | 'teamB') => {
    setShowTeamModal(false);
    MetaEvents.logSelectTeam(team === 'teamA' ? item.teamA.name : item.teamB.name);
    MetaEvents.logJoinFanRoom(item.id);
    // Track gameroom_entry — team-selection modal path
    FirebaseAnalytics.logGameroomEntry(String(item.id), 'live');
    navigate('LiveChat', {
      matchId: item.id,
      team: team,
      teamA: item.teamA,
      teamB: item.teamB,
      matchTitle: item.matchTitle,
      supportedTeamId: team === 'teamA' ? item.teamA.id : item.teamB.id,
    });
  };
  return (
    <>
      <View style={styles.container}>

        <View style={styles.svgContainer}>
          <GameRoomCardSvg
            width="100%"
            height="100%"
            stroke={themeColor.text}
            isDarkTheme={isDarkTheme}
          />
        </View>


        <View style={styles.contentContainer}>
          <View style={[styles.header]}>
            <Text style={styles.matchTitle}>{item.teamA.shortName} V/s {item.teamB.shortName}</Text>
          </View>

          {item.status === 'UPCOMING' && (
            <TouchableOpacity
              style={styles.bellIconContainer}
              onPress={handleReminderPress}
            >
              <BellIcon fill={reminderEnabled ? themeColor.secondery : themeColor.text} width={20} height={20} />
            </TouchableOpacity>
          )}

          <View style={styles.teamsContainer}>
            <View style={styles.teamSection}>
              <Image
                source={item.teamA.logo}
                style={styles.teamLogo}
                resizeMode="contain"
              />
              <Text style={styles.teamName}>{item.teamA.shortName}</Text>
              {item.status !== 'UPCOMING' && (
                <>
                  <Text style={styles.score}>{item.teamA.score}</Text>
                  <Text style={styles.overs}>{item.teamA.overs}</Text>
                </>
              )}
            </View>

            <View style={styles.vsSection}>
              {item.showTimer && (
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
                  <TimerIcon fill={themeColor.secondery} width={20} height={20} />
                  {timeLeft ? <Text style={styles.countdownText}>{timeLeft}</Text> : null}
                </View>
              )}

              <VSIcon
                fill={isDarkTheme ? themeColor.white : themeColor.secondery}
              />

              {item.statusReason && item.status !== 'ONGOING' && item.status !== 'LIVE' && (
                <Text style={[styles.statusReasonText, { width: s(100) }]} numberOfLines={2}>
                  {item.statusReason}
                </Text>
              )}

              {(item.status === 'UPCOMING' || item.showTimer) && (
                <Text style={styles.startTimeText}>
                  {moment(item.timer).format('DD MMM, h:mm A')}
                </Text>
              )}
            </View>

            <View style={styles.teamSection}>
              <Image
                source={item.teamB.logo}
                style={styles.teamLogo}
                resizeMode="contain"
              />
              <Text style={styles.teamName}>{item.teamB.shortName}</Text>
              {item.status !== 'UPCOMING' && (
                <>
                  <Text style={styles.score}>{item.teamB.score}</Text>
                  <Text style={styles.overs}>{item.teamB.overs}</Text>
                </>
              )}
            </View>
          </View>

          <RedDivider color={themeColor.secondery} />

          <GameRoomButton
            title="ENTER CHAT ROOM"
            onPress={handleEnterChatRoom}
            isLocked={item.status === 'UPCOMING'}
          />
        </View>
        {item.activeSponsor && <SponsorBanner sponsor={item.activeSponsor} containerStyle={{ position: 'absolute', bottom: vs(-10), zIndex: 999, borderRadius: 5 }} />}

      </View>

      <TeamSelectionModal
        visible={showTeamModal}
        onClose={() => setShowTeamModal(false)}
        teamA={item.teamA}
        teamB={item.teamB}
        onSelectTeam={handleTeamSelect}
      />
    </>
  );
};

export default GameRoomCard;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      width: 315,
      height: 230,
      alignSelf: 'center',
      marginVertical: 10,
      justifyContent: 'center',
      alignItems: 'center',
    },
    svgContainer: {
      ...StyleSheet.absoluteFillObject,
      zIndex: 0,
    },
    contentContainer: {
      width: '100%',
      height: '100%',
      zIndex: 1,
      padding: 15,
      justifyContent: 'space-between',
    },
    bellIconContainer: {
      position: 'absolute',
      right: s(30),
      top: vs(15),
      zIndex: 2,
    },
    header: {
      alignItems: 'center',
      marginTop: '-4%',
    },
    matchTitle: {
      color: themeColor.text,
      fontFamily: fontFamily.mediumfont,
      fontSize: ms(12),
      textTransform: 'uppercase',
    },
    teamsContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: vs(4),
    },
    teamSection: {
      alignItems: 'center',
      width: '30%',
    },
    teamLogo: {
      width: 50,
      height: 50,
      marginBottom: 5,
    },
    teamName: {
      color: themeColor.text,
      fontFamily: fontFamily.boldfont,
      fontSize: 12,
      marginBottom: 5,
    },

    score: {
      color: themeColor.text,
      fontFamily: fontFamily.boldfont,
      fontSize: 14,
    },
    overs: {
      color: themeColor.text,
      fontFamily: fontFamily.normalfont,
      fontSize: 12,
    },
    vsSection: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    startTimeText: {
      color: themeColor.text,
      fontFamily: fontFamily.semifont,
      fontSize: 10,
      marginTop: 5,
      textAlign: 'center',
    },
    countdownText: {
      color: themeColor.secondery,
      fontFamily: fontFamily.boldfont,
      fontSize: 12,
      marginLeft: 5,
    },
    timerIcon: {
      color: themeColor.secondery,
      marginBottom: 5,
      fontSize: 12,
    },
    vsText: {
      color: themeColor.text,
      fontFamily: fontFamily.boldfont,
      fontSize: 30,
      fontStyle: 'italic',
    },
    button: {
      backgroundColor: '#9E1D1D',
      paddingVertical: 10,
      paddingHorizontal: 20,
      borderRadius: 10,
      alignItems: 'center',
      marginBottom: 20,
      marginHorizontal: 20,
    },
    buttonText: {
      color: themeColor.white,
      fontFamily: fontFamily.mediumfont,
      fontSize: 14,
    },
    gradientBG: {
      width: 315,
      height: 230,
      alignSelf: 'center',
      marginVertical: 10,
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: 12,
      overflow: 'hidden',
    },
    devider: {
      width: '70%',
      height: 1,
      backgroundColor: themeColor.secondery,
      alignSelf: 'center',
    },
    statusReasonText: {
      color: themeColor.text,
      fontFamily: fontFamily.mediumfont,
      fontSize: 12,
      textAlign: 'center',
      marginTop: 5,
      paddingHorizontal: 10,
    },
  });
