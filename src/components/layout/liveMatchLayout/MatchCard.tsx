import React, { useEffect, useMemo, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';
import FastImage from '@d11/react-native-fast-image';
import moment from 'moment';

import { CalendarIcon, HomeMatchCardFrame, VSIcon } from '@/assets/svg/GameRoomComponentSvg';
import GameRoomButton from '@/components/buttons/GameRoomButton';
import { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { ms, s, SCREEN_WIDTH } from '@/utils/responsive.utils';
import SponsorBanner, { Sponsor } from '../SponsorBanner';

export const MATCH_CARD_WIDTH = SCREEN_WIDTH - s(50);
export const MATCH_CARD_GAP = s(20);

const BATTING_ART = require('@/assets/images/Batting.png');
const BOWLING_ART = require('@/assets/images/bawling.png');
const TEAM_LOGO_SIZE = s(54);
const VERSUS_SIZE = s(44);
const HEADER_DETAIL_MIN_HEIGHT = s(26);

interface TeamInfo {
  name: string;
  logoUrl?: string | null;
  score: string;
  overs: string;
  color?: string | null;
}

interface MatchCardProps {
  teamA: TeamInfo;
  teamB: TeamInfo;
  leagueName?: string;
  isLive?: boolean;
  status?: string | null;
  statusReason?: string | null;
  note?: string | null;
  startTime?: string | null;
  onPress?: () => void;
  activeSponsor?: Sponsor | null;
}

const MatchTeam = ({
  team,
  showScore,
  styles,
}: {
  team: TeamInfo;
  showScore: boolean;
  styles: ReturnType<typeof createStyle>;
}) => {
  const [failedLogo, setFailedLogo] = useState<string | null>(null);
  const logoUrl = team.logoUrl?.trim();

  return (
    <View style={styles.team}>
      <View style={styles.logoSlot}>
        {logoUrl && logoUrl !== failedLogo ? (
          <FastImage
            source={{ uri: logoUrl }}
            style={styles.logo}
            resizeMode={FastImage.resizeMode.contain}
            onError={() => setFailedLogo(logoUrl)}
          />
        ) : (
          <Text style={styles.logoPlaceholder}>{team.name.slice(0, 3).toUpperCase()}</Text>
        )}
      </View>
      <Text style={styles.teamName} numberOfLines={1}>{team.name}</Text>
      {showScore && (
        <View style={styles.scoreRow}>
          {(team.score || team.overs) ? (
            <Text
              style={styles.score}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
            >
              {team.score}
              <Text style={styles.overs}>{team.overs && `${team.score ? ' ' : ''}${team.overs}`}</Text>
            </Text>
          ) : null}
        </View>
      )}
    </View>
  );
};

const MatchCard = ({
  teamA,
  teamB,
  leagueName,
  isLive = false,
  startTime,
  onPress,
  status,
  statusReason,
  note,
  activeSponsor,
}: MatchCardProps) => {
  const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor, isDarkTheme), [themeColor, isDarkTheme]);
  const [now, setNow] = useState(Date.now);
  const matchStartTime = useMemo(() => {
    if (isLive || typeof startTime !== 'string' || !startTime.trim()) return null;

    const scheduledStart = moment(startTime.trim(), [moment.ISO_8601, moment.RFC_2822], true);
    return scheduledStart.isValid() ? scheduledStart : null;
  }, [isLive, startTime]);

  useEffect(() => {
    if (!matchStartTime) return;

    let timeout: ReturnType<typeof setTimeout>;
    const updateCountdown = () => {
      const currentTime = Date.now();
      setNow(currentTime);

      const remaining = matchStartTime.valueOf() - currentTime;
      if (remaining > 0) {
        timeout = setTimeout(updateCountdown, Math.min(remaining, 60_000));
      }
    };

    updateCountdown();
    return () => clearTimeout(timeout);
  }, [matchStartTime]);

  const matchup = `${teamA.name} vs ${teamB.name}`;
  const matchupTitle = leagueName?.trim() ? `${matchup} · ${leagueName.trim()}` : matchup;
  const matchStatus = statusReason?.trim() || status?.trim() || note?.trim() || matchupTitle;
  const showScore = isLive && Boolean(teamA.score || teamA.overs || teamB.score || teamB.overs);
  let countdownText = 'Start time TBD';
  if (matchStartTime) {
    if (matchStartTime.valueOf() <= now) {
      countdownText = 'Awaiting start';
    } else {
      countdownText = `Starts in ${matchStartTime.from(now, true)}`;
    }
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        accessible={isLive}
        accessibilityRole={isLive ? 'button' : undefined}
        activeOpacity={0.8}
        disabled={!isLive}
        onPress={onPress}
        style={styles.card}
      >
        <View style={styles.frameLayer} pointerEvents="none">
          <HomeMatchCardFrame
            homeColor={teamA.color}
            awayColor={teamB.color}
            surfaceColor={themeColor.primary}
            width="100%"
            height="100%"
            preserveAspectRatio="none"
          />
        </View>

        <View style={styles.artwork} pointerEvents="none" accessible={false}>
          <View style={styles.batting}>
            <Image source={BATTING_ART} style={styles.artworkImage} resizeMode="contain" />
          </View>
          <View style={styles.bowling}>
            <Image source={BOWLING_ART} style={styles.artworkImage} resizeMode="contain" />
          </View>
        </View>

        <View style={styles.heading}>
          {isLive && (
            <View style={styles.liveIndicator}>
              <View style={styles.liveDot} />
              <Text style={styles.liveLabel}>LIVE</Text>
            </View>
          )}
          <Text style={styles.title} numberOfLines={2}>
            {isLive ? matchStatus : matchupTitle}
          </Text>
          {matchStartTime && (
            <View style={styles.dateRow}>
              <CalendarIcon width={s(15)} height={s(15)} fill={themeColor.text} />
              <Text style={styles.dateText}>
                {matchStartTime.format('ddd, MMM D · h:mm A')}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.matchup}>
          <MatchTeam team={teamA} showScore={showScore} styles={styles} />
          <VSIcon width={VERSUS_SIZE} height={VERSUS_SIZE} fill={themeColor.text} style={styles.versus} />
          <MatchTeam team={teamB} showScore={showScore} styles={styles} />
        </View>

        <GameRoomButton
          title={isLive ? 'ENTER FAN ROOM' : countdownText}
          isLocked={!isLive}
          inlineLock={!isLive}
          height="100%"
          style={styles.roomButton}
        />
      </TouchableOpacity>

      {activeSponsor?.isActive && (
        <View style={styles.sponsorOverlay} pointerEvents="box-none">
          <SponsorBanner sponsor={activeSponsor} containerStyle={styles.sponsorPill} />
        </View>
      )}
    </View>
  );
};

export default MatchCard;

const createStyle = (themeColor: themeType, isDarkTheme: boolean) => {
  const liveGreen = isDarkTheme ? '#86EFAC' : '#166534';

  return StyleSheet.create({
    container: {
      alignSelf: 'flex-start',
      width: MATCH_CARD_WIDTH,
      marginRight: MATCH_CARD_GAP,
      paddingBottom: s(16),
    },
    card: {
      minHeight: s(196),
      justifyContent: 'space-between',
      paddingHorizontal: s(17),
      paddingTop: s(18),
      paddingBottom: s(13),
      rowGap: s(5),
    },
    frameLayer: {
      position: 'absolute',
      top: -s(7),
      bottom: -s(7),
      left: -s(7),
      right: -s(7),
    },
    heading: {
      alignItems: 'center',
      paddingHorizontal: s(10),
      rowGap: s(4),
    },
    liveIndicator: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: HEADER_DETAIL_MIN_HEIGHT,
      columnGap: s(4),
    },
    liveDot: {
      width: s(6),
      height: s(6),
      borderRadius: s(3),
      backgroundColor: liveGreen,
    },
    liveLabel: {
      color: liveGreen,
      fontFamily: fontFamily.boldfont,
      fontSize: ms(11),
    },
    title: {
      color: themeColor.text,
      fontFamily: fontFamily.semifont,
      fontSize: ms(13),
      textAlign: 'center',
    },
    dateRow: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: HEADER_DETAIL_MIN_HEIGHT,
      columnGap: s(5),
    },
    dateText: {
      flexShrink: 1,
      color: themeColor.text,
      fontFamily: fontFamily.mediumfont,
      fontSize: ms(12),
    },
    matchup: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      paddingHorizontal: s(25),
      columnGap: s(5),
    },
    versus: {
      marginTop: (TEAM_LOGO_SIZE - VERSUS_SIZE) / 2,
    },
    artwork: {
      position: 'absolute',
      top: '12.5%',
      bottom: '12.5%',
      left: s(20),
      right: s(20),
      opacity: isDarkTheme ? 0.72 : 0.55,
    },
    batting: {
      position: 'absolute',
      left: 0,
      top: 0,
      height: '100%',
      aspectRatio: 163 / 339,
    },
    bowling: {
      position: 'absolute',
      right: 0,
      top: 0,
      height: '100%',
      aspectRatio: 169 / 148,
    },
    artworkImage: {
      width: '100%',
      height: '100%',
    },
    team: {
      flex: 1,
      alignItems: 'center',
      minWidth: 0,
      rowGap: s(2),
    },
    logoSlot: {
      width: TEAM_LOGO_SIZE,
      height: TEAM_LOGO_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    logo: {
      width: '100%',
      height: '100%',
    },
    logoPlaceholder: {
      color: themeColor.text,
      fontFamily: fontFamily.boldfont,
      fontSize: ms(13),
    },
    teamName: {
      maxWidth: '100%',
      color: themeColor.text,
      fontFamily: fontFamily.boldfont,
      fontSize: ms(12),
    },
    scoreRow: {
      minHeight: s(19),
      maxWidth: '100%',
      justifyContent: 'center',
    },
    score: {
      color: themeColor.text,
      fontFamily: fontFamily.boldfont,
      fontSize: ms(16),
      textAlign: 'center',
    },
    overs: {
      fontFamily: fontFamily.mediumfont,
      fontSize: ms(11),
    },
    roomButton: {
      width: '83%',
      height: s(54),
      marginVertical: -s(6),
    },
    sponsorOverlay: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      minHeight: s(32),
      justifyContent: 'center',
    },
    sponsorPill: {
      maxWidth: '76%',
      borderRadius: s(24),
      paddingVertical: s(3),
    },
  });
};
