import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { useSelector } from 'react-redux';

import {
  CalendarIcon,
  GameRoomButtonSvg,
  HomeMatchCardFrame,
  TimerIcon,
  VSIcon,
} from '@/assets/svg/GameRoomComponentSvg';
import type { PredictionTeamContext } from '@/interface/navigation.type';
import type { themeType } from '@/interface/theme.type';
import type { PendingPredictionSet, UpcomingPredictionSet } from '@/service/rtkQuery/types/matchPrediction.type';
import type { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import {
  getMatchdayDates,
  getMatchdayFixtures,
  getMatchdayPredictionCutoffs,
  type MatchdayMatch,
} from '@/utils/matchday.utils';
import { navigate } from '@/utils/navigation.utils';
import { ms, s } from '@/utils/responsive.utils';
import SponsorBanner from '../SponsorBanner';

const NO_MATCHES: MatchdayMatch[] = [];
const NO_PREDICTIONS: UpcomingPredictionSet[] = [];
const NO_PENDING_PREDICTIONS: PendingPredictionSet[] = [];

interface MatchdayProps {
  matches?: MatchdayMatch[];
  predictions?: UpcomingPredictionSet[];
  pendingPredictions?: PendingPredictionSet[];
  isLoading: boolean;
  isError: boolean;
}

const FixtureTeam = ({ team, away, styles }: {
  team?: PredictionTeamContext;
  away?: boolean;
  styles: ReturnType<typeof createStyles>;
}) => {
  const [failedLogo, setFailedLogo] = useState<string>();
  const name = team?.name || (away ? 'Away' : 'Home');
  const logoUrl = team?.logoUrl;

  return (
    <View style={[styles.team, away && styles.awayTeam]}>
      <View style={styles.logoSlot}>
        {logoUrl && logoUrl !== failedLogo ? (
          <FastImage
            source={{ uri: logoUrl }}
            style={StyleSheet.absoluteFill}
            resizeMode={FastImage.resizeMode.contain}
            onError={() => setFailedLogo(logoUrl)}
          />
        ) : (
          <Text style={styles.logoFallback}>{(team?.shortName || name).slice(0, 3).toUpperCase()}</Text>
        )}
      </View>
      <Text style={styles.teamName} numberOfLines={3} adjustsFontSizeToFit minimumFontScale={0.8}>
        {name}
      </Text>
    </View>
  );
};

const Matchday = ({
  matches = NO_MATCHES,
  predictions = NO_PREDICTIONS,
  pendingPredictions = NO_PENDING_PREDICTIONS,
  isLoading,
  isError,
}: MatchdayProps) => {
  const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyles(themeColor, isDarkTheme), [themeColor, isDarkTheme]);
  const [now, setNow] = useState(Date.now);
  const [selectedDayKey, setSelectedDayKey] = useState<string>();
  const dates = useMemo(() => getMatchdayDates(now), [now]);
  const selectedDay = dates.find(date => date.format('YYYY-MM-DD') === selectedDayKey) ?? dates[0];
  const fixtures = useMemo(() => getMatchdayFixtures(matches, selectedDay, now), [matches, selectedDay, now]);
  const predictionCutoffs = useMemo(() => getMatchdayPredictionCutoffs(predictions), [predictions]);
  const submittedSetIds = useMemo(() => {
    const ids = new Map(pendingPredictions.map(set => [set.roomId, set.setId]));
    for (const set of predictions) {
      if (set.hasSubmitted) ids.set(set.roomId, set.setId);
    }
    return ids;
  }, [pendingPredictions, predictions]);

  useEffect(() => {
    setNow(Date.now());
  }, [matches, predictions]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') setNow(Date.now());
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    const nextMidnight = dates[1].valueOf();
    const nextChange = fixtures.reduce((earliest, fixture) => {
      const cutoff = predictionCutoffs.get(fixture.id) ?? 0;
      return Math.min(earliest, fixture.start.valueOf(), cutoff > now ? cutoff : Infinity);
    }, nextMidnight);
    const timeout = setTimeout(() => setNow(Date.now()), Math.max(1, nextChange - Date.now()));
    return () => clearTimeout(timeout);
  }, [dates, fixtures, now, predictionCutoffs]);

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.heading}>Matchday</Text>
      <View accessibilityRole="tablist" style={styles.dates}>
        {dates.map(date => {
          const key = date.format('YYYY-MM-DD');
          const selected = date === selectedDay;
          return (
            <Pressable
              key={key}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={date.format('dddd, D MMMM')}
              onPress={() => {
                setSelectedDayKey(key);
                setNow(Date.now());
              }}
              style={[styles.date, selected && styles.selectedDate]}
            >
              <Text style={[styles.weekday, selected && styles.selectedDateText]} numberOfLines={1}>
                {date.format('ddd').toUpperCase()}
              </Text>
              <Text style={[styles.dateText, selected && styles.selectedDateText]} numberOfLines={1} adjustsFontSizeToFit>
                {date.format('D MMM')}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {fixtures.length ? fixtures.map(({ id, params, start, sponsor }) => {
        const cutoff = predictionCutoffs.get(id) ?? 0;
        const canPredict = cutoff > now;
        const submittedSetId = submittedSetIds.get(id);
        const actionLabel = submittedSetId ? 'My prediction' : 'Predict';
        return (
          <View key={id} style={styles.fixture}>
            <View style={styles.card}>
              <View style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
                <HomeMatchCardFrame
                  homeColor={params.homeTeam?.colorCode}
                  awayColor={params.awayTeam?.colorCode}
                  surfaceColor={themeColor.primary}
                  width="100%"
                  height="100%"
                  preserveAspectRatio="none"
                />
              </View>
              <View style={styles.kickoff}>
                <CalendarIcon width={s(12)} height={s(12)} fill={themeColor.text} />
                <Text style={styles.kickoffText}>{start.format('MMM D')}</Text>
                <TimerIcon width={s(12)} height={s(12)} fill={themeColor.text} />
                <Text style={styles.kickoffText}>{start.format('h:mm A')}</Text>
              </View>
              <View style={styles.matchup}>
                <FixtureTeam team={params.homeTeam} styles={styles} />
                <VSIcon width={s(27)} height={s(27)} fill={themeColor.text} />
                <FixtureTeam team={params.awayTeam} away styles={styles} />
              </View>
            </View>
            {(submittedSetId || canPredict) && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${actionLabel} ${params.homeTeam?.name || 'Home'} vs ${params.awayTeam?.name || 'Away'}`}
                onPress={() => {
                  const pressedAt = Date.now();
                  if (pressedAt >= start.valueOf() || (!submittedSetId && pressedAt >= cutoff)) {
                    setNow(pressedAt);
                    return;
                  }

                  if (__DEV__) console.debug('[Matchday] prediction_opened', { submitted: Boolean(submittedSetId) });
                  navigate('PredictionScreen', submittedSetId ? { ...params, submittedSetId } : params);
                }}
                style={({ pressed }) => [styles.predict, submittedSetId && styles.viewPrediction, pressed && styles.pressed]}
              >
                <GameRoomButtonSvg width="100%" height="100%" preserveAspectRatio="none" style={StyleSheet.absoluteFill} />
                <Text style={styles.predictText} numberOfLines={1} adjustsFontSizeToFit>{actionLabel}</Text>
              </Pressable>
            )}
            {sponsor?.isActive && <SponsorBanner sponsor={sponsor} />}
          </View>
        );
      }) : isLoading ? (
        <ActivityIndicator style={styles.status} color={themeColor.secondery} accessibilityLabel="Loading matches" />
      ) : (
        <Text style={styles.status}>{isError ? 'Couldn’t load matches' : 'No upcoming matches on this day'}</Text>
      )}
    </View>
  );
};

export default Matchday;

const createStyles = (theme: themeType, isDarkTheme: boolean) => StyleSheet.create({
  section: {
    paddingHorizontal: s(15),
    marginBottom: s(16),
    rowGap: s(10),
  },
  heading: {
    color: theme.text,
    fontFamily: fontFamily.boldfont,
    fontSize: ms(19),
  },
  dates: {
    flexDirection: 'row',
    columnGap: s(5),
  },
  date: {
    flex: 1,
    minWidth: 0,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: isDarkTheme ? '#181A1C' : theme.backgroundColor2,
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: s(12),
    paddingHorizontal: s(2),
  },
  selectedDate: {
    borderColor: theme.text,
  },
  weekday: {
    color: isDarkTheme ? '#9799A6' : '#565960',
    fontFamily: fontFamily.boldfont,
    fontSize: ms(10),
    includeFontPadding: false,
  },
  dateText: {
    color: isDarkTheme ? '#C5C6D0' : '#454850',
    fontFamily: fontFamily.boldfont,
    fontSize: ms(12),
    includeFontPadding: false,
  },
  selectedDateText: {
    color: theme.text,
  },
  fixture: {
    rowGap: s(4),
  },
  card: {
    minHeight: s(112),
    paddingTop: s(12),
    paddingBottom: s(18),
    paddingHorizontal: s(24),
    rowGap: s(6),
  },
  kickoff: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: s(3),
  },
  kickoffText: {
    color: theme.text,
    fontFamily: fontFamily.semifont,
    fontSize: ms(10),
  },
  matchup: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: s(8),
  },
  team: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: s(4),
  },
  awayTeam: {
    flexDirection: 'row-reverse',
  },
  logoSlot: {
    width: s(44),
    height: s(44),
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoFallback: {
    color: theme.text,
    fontFamily: fontFamily.boldfont,
    fontSize: ms(11),
  },
  teamName: {
    flex: 1,
    color: theme.text,
    fontFamily: fontFamily.boldfont,
    fontSize: ms(11),
    textAlign: 'center',
  },
  predict: {
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    width: s(122),
    height: Math.max(44, s(46)),
    marginTop: -s(32),
  },
  pressed: {
    opacity: 0.8,
  },
  viewPrediction: {
    width: s(184),
    paddingHorizontal: s(14),
  },
  predictText: {
    color: theme.white,
    fontFamily: fontFamily.semifont,
    fontSize: ms(14),
    textAlign: 'center',
  },
  status: {
    paddingVertical: s(12),
    color: theme.text,
    textAlign: 'center',
    fontFamily: fontFamily.normalfont,
    fontSize: ms(12),
  },
});
