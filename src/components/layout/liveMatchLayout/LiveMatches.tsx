import React, { useMemo, useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import MatchCard from './MatchCard';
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
import { createPredictionScreenParams } from '@/utils/predictionNavigation.utils';

/** Cache TTL for live-matches list: 5 minutes */
const LIVE_MATCHES_CACHE_TTL = 5 * 60 * 1000;

interface LiveMatchesProps {
  data: any[];
  isLoading: boolean;
}

const HOME_TEAM_FALLBACK_COLOR = '#9E1D1D';
const AWAY_TEAM_FALLBACK_COLOR = '#1E5AA8';
const MATCH_CARD_WIDTH = SCREEN_WIDTH - s(50);
const MATCH_CARD_GAP = s(20);
const MATCH_CARD_SNAP_INTERVAL = MATCH_CARD_WIDTH + MATCH_CARD_GAP;
const MATCH_CAROUSEL_SIDE_PADDING = (SCREEN_WIDTH - MATCH_CARD_WIDTH) / 2;

const getTeamColor = (colorCode: unknown, fallback: string) => {
  if (typeof colorCode !== 'string') return fallback;

  const color = colorCode.trim();
  return /^#[0-9a-f]{3,8}$/i.test(color) ? color : fallback;
};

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
  const [activeIndex, setActiveIndex] = useState(0);
  const [hasMovedCarousel, setHasMovedCarousel] = useState(false);
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<any>(null);
  const [showTooltip, setShowTooltip] = useState(false);

  // ─── Offline cache ────────────────────────────────────────────────────────
  const {
    cachedData: cachedMatches,
    writeCache: writeMatchesCache,
    isCacheLoading: isMatchesCacheLoading,
  } = useOfflineCache<any[]>('live-matches-list', { ttl: LIVE_MATCHES_CACHE_TTL });

  // Write fresh data to cache whenever it arrives from the API
  useEffect(() => {
    if (data && data.length > 0) {
      writeMatchesCache(data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  // Determine what to display: live data > cached data > nothing
  const hasLiveData = data && data.length > 0;
  const displayData: any[] = hasLiveData ? data : (cachedMatches ?? []);

  const handleMatchPress = (item: any) => {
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

      const team = item.myParticipation.supportedTeamId === teamA.id ? 'teamA' : 'teamB';
      MetaEvents.logJoinFanRoom(item.id);
      // Track: user entering game room (direct path — already has team participation)
      FirebaseAnalytics.logGameroomEntry(String(item.id), 'live');

      navigate('LiveChat', {
        matchId: item.id,
        team: team,
        teamA: teamA,
        teamB: teamB,
        matchTitle: item.leagueName,
        supportedTeamId: item.myParticipation.supportedTeamId,
        isHome: true,
      });
      return;
    }

    setSelectedMatch(item);
    setShowTeamModal(true);
  };

  const handlePredictionPress = (item: any) => {
    const predictionParams = createPredictionScreenParams(item);

    if (!predictionParams) {
      if (__DEV__) {
        console.warn('[LiveMatches] prediction_entry_skipped', {
          reason: 'missing_match_id',
        });
      }
      return;
    }

    if (__DEV__) {
      console.debug('[LiveMatches] prediction_entry_requested', {
        matchId: predictionParams.matchId,
      });
    }

    navigate('PredictionScreen', predictionParams);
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
    MetaEvents.logJoinFanRoom(selectedMatch.id);
    // Track: user entering game room (team-selection modal path)
    FirebaseAnalytics.logGameroomEntry(String(selectedMatch.id), 'live');

    navigate('LiveChat', {
      matchId: selectedMatch.id,
      team: team,
      teamA: teamA,
      teamB: teamB,
      matchTitle: selectedMatch.leagueName,
      supportedTeamId: team === 'teamA' ? teamA.id : teamB.id,
      isHome: true,
    });
  };

  const renderMatchItem = ({ item, index }: { item: any; index: number }) => {
    const isPredictionCtaVisible = Math.abs(index - activeIndex) <= 1;
    const homeScore = item.runs?.find((r: any) => String(r.team_id) === String(item.homeTeam?.id));
    const awayScore = item.runs?.find((r: any) => String(r.team_id) === String(item.awayTeam?.id));
    const liveScore = item.liveScore;

    const homeTeamScore = formatTeamScore(liveScore?.homeTeam, homeScore);
    const awayTeamScore = formatTeamScore(liveScore?.awayTeam, awayScore);

    const matchProps = {
      teamA: {
        logo: item.homeTeam.logoUrl ? { uri: item.homeTeam.logoUrl } : null,
        score: homeTeamScore.score,
        overs: homeTeamScore.overs,
        shortName: item?.homeTeam?.shortName,
        color: getTeamColor(item?.homeTeam?.colorCode, HOME_TEAM_FALLBACK_COLOR),
      },
      teamB: {
        logo: item.awayTeam.logoUrl ? { uri: item.awayTeam.logoUrl } : null,
        score: awayTeamScore.score,
        overs: awayTeamScore.overs,
        shortName: item?.awayTeam?.shortName,
        color: getTeamColor(item?.awayTeam?.colorCode, AWAY_TEAM_FALLBACK_COLOR),
      },
      leagueName: item.leagueName,
      weekday: new Date(item.startTime).toLocaleDateString('en-US', { weekday: 'short' }),
      isLive: item.isLive,
      startTime: item.startTime,
      status: item.status || item.note,
      statusReason: item.statusReason,
      activeSponsor: item.activeSponsor,
    };

    return (
      <MatchCard
        {...matchProps}
        isActive={index === activeIndex}
        isPredictionCtaVisible={isPredictionCtaVisible}
        shouldAnimatePredictionCta={index === activeIndex && !hasMovedCarousel}
        onPress={() => handleMatchPress(item)}
        onPredictionPress={() => handlePredictionPress(item)}
      />
    );
  };

  // Show skeleton only when loading AND no data at all (live or cached)
  if (isLoading && displayData.length === 0 && isMatchesCacheLoading) {
    return <LiveMatchSkeleton />;
  }

  if (isLoading && displayData.length === 0 && !isMatchesCacheLoading) {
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
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: s(5) }}>
            <Text style={styles.title}>Live Match</Text>
            <Tooltip
              isVisible={showTooltip}
              content={
                <View>
                  <Text style={styles.tooltipText}>
                    Live match action happens here. Fans of both teams come together to react, predict, and talk cricket in real time. Join the Game Room to share your take and earn points.{' '}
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
        onMomentumScrollEnd={e => {
          const index = Math.round(
            e.nativeEvent.contentOffset.x / MATCH_CARD_SNAP_INTERVAL,
          );
          const nextActiveIndex = Math.max(0, Math.min(index, displayData.length - 1));

          if (nextActiveIndex !== activeIndex) {
            setHasMovedCarousel(true);
            setActiveIndex(nextActiveIndex);
          }
        }}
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
          teamA={{
            name: selectedMatch.homeTeam?.name,
            shortName: selectedMatch.homeTeam?.shortName,
            logo: { uri: selectedMatch.homeTeam?.logoUrl },
          }}
          teamB={{
            name: selectedMatch.awayTeam?.name,
            shortName: selectedMatch.awayTeam?.shortName,
            logo: { uri: selectedMatch.awayTeam?.logoUrl },
          }}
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
