import type { UpcomingPredictionSet } from '@/service/rtkQuery/types/matchPrediction.type';
import { getMatchdayDates, getMatchdayFixtures, getMatchdayPredictionCutoffs } from './matchday.utils';

const localDate = (day: number, hour = 0) => new Date(2026, 4, day, hour);

describe('Matchday schedule', () => {
  it('generates five local calendar dates from today across month boundaries', () => {
    expect(getMatchdayDates(localDate(29, 14).getTime()).map(date => date.format('YYYY-MM-DD'))).toEqual([
      '2026-05-29', '2026-05-30', '2026-05-31', '2026-06-01', '2026-06-02',
    ]);
  });

  it('returns only the selected day’s future fixtures in kickoff order', () => {
    const now = localDate(28, 9).getTime();
    const fixture = (id: string, day: number, hour: number) => ({ id, startTime: localDate(day, hour).toISOString() });
    const matches = [
      fixture('later', 28, 20),
      fixture('started', 28, 9),
      fixture('following-day', 29, 0),
      fixture('earlier', 28, 11),
      { id: 'invalid', startTime: 'unknown' },
    ];
    const [today, tomorrow] = getMatchdayDates(now);

    expect(getMatchdayFixtures(matches, today, now).map(item => item.id)).toEqual(['earlier', 'later']);
    expect(getMatchdayFixtures(matches, tomorrow, now).map(item => item.id)).toEqual(['following-day']);
  });

  it('tracks only rooms with answerable, unsubmitted prediction sets and valid cutoffs', () => {
    const locksAt = localDate(28, 17).toISOString();
    const open: UpcomingPredictionSet = {
      setId: 'set', roomId: 'open', sport: 'cricket', matchFormat: 'T20',
      scheduledStartTime: localDate(28, 18).toISOString(), locksAt, hasSubmitted: false,
      questions: [{
        id: 'winner', questionType: 'MATCH_WINNER', questionText: 'Who wins?', points: 1, displayOrder: 0,
        options: [{ key: 'HOME', label: 'Home' }, { key: 'AWAY', label: 'Away' }],
      }],
    };

    expect(getMatchdayPredictionCutoffs([
      open,
      { ...open, roomId: 'submitted', hasSubmitted: true },
      { ...open, roomId: 'empty', questions: [] },
      { ...open, roomId: 'missing-cutoff', locksAt: '' },
    ])).toEqual(new Map([['open', Date.parse(locksAt)]]));
  });
});
