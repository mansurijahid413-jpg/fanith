import moment from 'moment';
import type { Sponsor } from '@/components/layout/SponsorBanner';
import type { UpcomingPredictionSet } from '@/service/rtkQuery/types/matchPrediction.type';
import {
  createPredictionScreenParams,
  type PredictionMatchSource,
} from './predictionNavigation.utils';

export type MatchdayMatch = NonNullable<PredictionMatchSource> & {
  activeSponsor?: Sponsor | null;
};

export const getMatchdayDates = (now: number) => {
  const today = moment(now).startOf('day');
  return Array.from({ length: 5 }, (_, offset) => today.clone().add(offset, 'days'));
};

export const getMatchdayFixtures = (matches: MatchdayMatch[], date: moment.Moment, now: number) =>
  matches.flatMap(match => {
    const params = createPredictionScreenParams(match);
    if (!params?.matchId || !params.startTime) return [];

    const start = moment(params.startTime, [moment.ISO_8601, moment.RFC_2822], true);
    if (!start.isValid() || start.valueOf() <= now || !start.isSame(date, 'day')) return [];

    return [{ id: params.matchId, params, start, sponsor: match.activeSponsor }];
  }).sort((first, second) => first.start.valueOf() - second.start.valueOf());

export const getMatchdayPredictionCutoffs = (predictions: UpcomingPredictionSet[]) => {
  const cutoffs = new Map<string, number>();

  for (const prediction of predictions) {
    const cutoff = Date.parse(prediction.locksAt);
    if (!prediction.hasSubmitted && prediction.questions.length > 0 && Number.isFinite(cutoff)) {
      cutoffs.set(prediction.roomId, Math.max(cutoff, cutoffs.get(prediction.roomId) ?? 0));
    }
  }

  return cutoffs;
};
