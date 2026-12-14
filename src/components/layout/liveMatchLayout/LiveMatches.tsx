import React, { useMemo, useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import MatchCard, { MATCH_CARD_GAP, MATCH_CARD_WIDTH } from './MatchCard';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { ms, s, vs, SCREEN_WIDTH } from '@/utils/responsive.utils';
import { navigate } from '@/utils/navigation.utils';
import TeamSelectionModal from '../../modals/TeamSelectionModal';
import { useOfflineCache } from '@/hooks/useOfflineCache';
import LiveMatchSkeleton from '../../skelotens/LiveMatchSkeleton';
import { RIghtArrowIcon } from '@/assets/svg/SettingScreenSvg';
import { MetaEvents } from '@/utils/metaEvents';
import { InfoIcon } from '@/assets/svg/MainSvg';
import Tooltip from 'react-native-walkthrough-tooltip';
import { FirebaseAnalytics } from '@/utils/firebaseAnalytics';
import type { RoomListItem } from '@/service/rtkQuery/types/match.type';

type LiveMatch = RoomListItem & { isLive: boolean };

/** Cache TTL for live-matches list: 5 minutes */
const LIVE_MATCHES_CACHE_TTL = 5 * 60 * 1000;

interface LiveMatchesProps {
  data?: LiveMatch[];
  isLoading: boolean;
}

const MATCH_CARD_SNAP_INTERVAL = MATCH_CARD_WIDTH + MATCH_CARD_GAP;
const MATCH_CAROUSEL_SIDE_PADDING = (SCREEN_WIDTH - MATCH_CARD_WIDTH) / 2;

const formatTeamScore = (liveTeamScore: any, matchScore: any) => {
  const scoreData = liveTeamScore || matchScore;
  if (!scoreData) {
    return { score: '', overs: '' };
  }

  const isCricketScore = scoreData.wickets !== undefined || scoreData.overs !== undefined;

  if (isCricketScore) {
    return {
      score: `${scoreData.score ?? 0}/${scoreData.wickets ?? 0}`,
      overs: scoreData.overs !== undefined ? `(${scoreData.overs})` : '',
    };
  }

  return {
    score: scoreData.score !== undefined ? String(scoreData.score) : '',
    overs: '',
  };
};


const LiveMatches: React.FC<LiveMatchesProps> = ({ data, isLoading }) => {
  const { themeColor } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<LiveMatch | null>(null);
  const [showTooltip, setShowTooltip] = useState(false);

  // ─── Offline cache ────────────────────────────────────────────────────────
  const {
    cachedData: cachedMatches,
    writeCache: writeMatchesCache,
    isCacheExpired: isMatchesCacheExpired,
  } = useOfflineCache<LiveMatch[]>('live-matches-list', { ttl: LIVE_MATCHES_CACHE_TTL });

  useEffect(() => {
    if (data) writeMatchesCache(data);
  }, [data, writeMatchesCache]);

  // Older cache entries can contain scheduled fixtures.
  const displayData = data ?? (isMatchesCacheExpired ? [] : cachedMatches?.filter(match => match.isLive === true) ?? []);

  const handleMatchPress = (item: LiveMatch) => {
    if (!item.isLive) {
      return;
    }

    // If user already has a participation, navigate directly
    if (item.myParticipation?.supportedTeamId) {
      const teamA = {
        id: item.homeTeam?.id,
        name: item.homeTeam?.name,
        shortName: item.homeTeam?.shortName,
        logo: { uri: item.homeTeam?.logoUrl },
      };

      const teamB = {
        id: item.awayTeam?.id,
        name: item.awayTeam?.name,
        shortName: item.awayTeam?.shortName,
        logo: { uri: item.awayTeam?.logoUrl },
      };

      const team = String(item.myParticipation.supportedTeamId) === String(teamA.id) ? 'teamA' : 'teamB';
      MetaEvents.logJoinFanRoom(String(item.id));
      // Track: user entering game room (direct path — already has team participation)
      FirebaseAnalytics.logGameroomEntry(String(item.id), 'live');

      navigate('LiveChat', {
        matchId: String(item.id),
        team: team,
        teamA: teamA,
        teamB: teamB,
        matchTitle: item.leagueName,
        supportedTeamId: String(item.myParticipation.supportedTeamId),
        isHome: true,
      });
      return;
    }

    setSelectedMatch(item);
    setShowTeamModal(true);
  };

  const handleTeamSelect = (team: 'teamA' | 'teamB') => {
    setShowTeamModal(false);
    if (!selectedMatch) return;

    const teamA = {
      id: selectedMatch.homeTeam?.id,
      name: selectedMatch.homeTeam?.name,
      shortName: selectedMatch.homeTeam?.shortName,
      logo: { uri: selectedMatch.homeTeam?.logoUrl },
    };

    const teamB = {
      id: selectedMatch.awayTeam?.id,
      name: selectedMatch.awayTeam?.name,
      shortName: selectedMatch.awayTeam?.shortName,
      logo: { uri: selectedMatch.awayTeam?.logoUrl },
    };
    const supportedTeamId = team === 'teamA' ? teamA.id : teamB.id;
    if (supportedTeamId == null) return;
    MetaEvents.logJoinFanRoom(String(selectedMatch.id));
    // Track: user entering game room (team-selection modal path)
    FirebaseAnalytics.logGameroomEntry(String(selectedMatch.id), 'live');

    navigate('LiveChat', {
      matchId: String(selectedMatch.id),
      team: team,
      teamA: teamA,
      teamB: teamB,
      matchTitle: selectedMatch.leagueName,
      supportedTeamId: String(supportedTeamId),
      isHome: true,
    });
  };

  const renderMatchItem = ({ item }: { item: LiveMatch }) => {
    const { homeTeam, awayTeam, liveScore } = item;
    const homeScore = item.runs?.find(run => String(run.team_id) === String(homeTeam?.id));
    const awayScore = item.runs?.find(run => String(run.team_id) === String(awayTeam?.id));

    const homeTeamScore = formatTeamScore(liveScore?.homeTeam, homeScore);
    const awayTeamScore = formatTeamScore(liveScore?.awayTeam, awayScore);

    const matchProps = {
      teamA: {
        logoUrl: homeTeam?.logoUrl,
        score: homeTeamScore.score,
        overs: homeTeamScore.overs,
        name: homeTeam?.shortName?.trim() || homeTeam?.name?.trim() || 'Home',
        color: homeTeam?.colorCode,
      },
      teamB: {
        logoUrl: awayTeam?.logoUrl,
        score: awayTeamScore.score,
        overs: awayTeamScore.overs,
        name: awayTeam?.shortName?.trim() || awayTeam?.name?.trim() || 'Away',
        color: awayTeam?.colorCode,
      },
      leagueName: item.leagueName ?? undefined,
      isLive: item.isLive,
      startTime: item.startTime,
      status: item.status,
      statusReason: item.statusReason,
      note: item.note,
      activeSponsor: item.activeSponsor,
    };

    return (
      <MatchCard
        {...matchProps}
        onPress={() => handleMatchPress(item)}
      />
    );
  };

  if (isLoading && displayData.length === 0) {
    return <LiveMatchSkeleton />;
  }

  if (displayData.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Offline / stale cache banner */}
      {/* {isShowingCachedData && (
        <View style={styles.cacheBanner}>
          <Text style={styles.cacheBannerText}>📵  Offline — showing last known matches</Text>
        </View>
      )} */}
      {displayData.length > 0 && (
        <View style={styles.headerRow}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>Live Match</Text>
            <Tooltip
              isVisible={showTooltip}
              content={
                <View>
                  <Text style={styles.tooltipText}>
                    Live match action happens here. Fans of both teams come together to react and talk cricket in real time. Join the Game Room to share your take and earn points.{' '}
                    {/* <Text style={styles.watchVideoText}>Watch Video</Text> */}
                  </Text>
                </View>
              }
              placement="bottom"
              onClose={() => setShowTooltip(false)}
              backgroundColor="transparent"
              contentStyle={styles.tooltipContent}
            >
              <TouchableOpacity onPress={() => setShowTooltip(true)} hitSlop={20} style={{ marginTop: vs(2) }}>
                <InfoIcon />
              </TouchableOpacity>
            </Tooltip>
          </View>

          <TouchableOpacity onPress={() => { navigate('GameRoomScreen') }} style={styles.seeAllContainer}>
            <Text style={styles.seeAll}>See all</Text>
            <RIghtArrowIcon fill={themeColor.text} height={11} width={6} />
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={displayData}
        horizontal
        decelerationRate="fast"
        disableIntervalMomentum
        contentContainerStyle={{
          paddingHorizontal: MATCH_CAROUSEL_SIDE_PADDING,
        }}
        showsHorizontalScrollIndicator={false}
        renderItem={renderMatchItem}
        keyExtractor={item => item.id.toString()}
        snapToInterval={MATCH_CARD_SNAP_INTERVAL}
      />
      {/* Team Selection Modal */}
      {selectedMatch && (
        <TeamSelectionModal
          visible={showTeamModal}
          onClose={() => setShowTeamModal(false)}
          teamA={selectedMatch.homeTeam}
          teamB={selectedMatch.awayTeam}
          onSelectTeam={handleTeamSelect}
        />
      )}
    </View>
  );
};

export default LiveMatches;


const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {},
    cacheBanner: {
      backgroundColor: themeColor.lightBlack + '22',
      borderLeftWidth: 3,
      borderLeftColor: themeColor.secondery,
      paddingHorizontal: s(12),
      paddingVertical: vs(5),
      marginHorizontal: s(16),
      marginBottom: vs(6),
      borderRadius: s(6),
    },
    cacheBannerText: {
      color: themeColor.text,
      fontSize: ms(11),
      fontFamily: fontFamily.normalfont,
      opacity: 0.8,
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: vs(12),
      paddingHorizontal: s(16),
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: s(5),
    },
    title: {
      fontSize: ms(18),
      color: themeColor.text,
      fontFamily: fontFamily.semifont,
    },
    seeAll: {
      color: themeColor.secondery,
      fontFamily: fontFamily.mediumfont,
      fontSize: ms(14),
      marginTop: 2
    },
    upcomingText: {
      color: themeColor.secondery,
      fontFamily: fontFamily.semifont,
      fontSize: ms(12),
    },
    dotContainer: {
      flexDirection: 'row',
      alignSelf: 'center',
      marginTop: vs(10),
      marginBottom: vs(5),
    },
    dot: {
      width: s(8),
      height: s(8),
      borderRadius: s(10),
      backgroundColor: '#D1D8DD',
      marginHorizontal: s(4),
      opacity: 0.5,
    },
    activeDot: {
      width: s(18),
      height: s(8),
      borderRadius: s(6),
      backgroundColor: themeColor.secondery,
      opacity: 1,
    },
    seeAllContainer: {
      paddingHorizontal: s(8),
      borderWidth: 1,
      borderColor: themeColor.text,
      borderRadius: 20,
      flexDirection: 'row',
      alignItems: 'center',
      columnGap: s(5)
    },
    tooltipContent: {
      backgroundColor: '#1c1c1ede',
      padding: ms(12),
      width: ms(250),
      borderWidth: 1,
      borderColor: themeColor.gray,
      borderRadius: 10
    },
    tooltipText: {
      color: '#FFFFFF',
      fontFamily: fontFamily.mediumfont,
      fontSize: ms(12),
      lineHeight: ms(18),
    },
    watchVideoText: {
      color: themeColor.secondery,
      fontFamily: fontFamily.mediumfont,
      textDecorationLine: 'underline',
    },
  });
