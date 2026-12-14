import type { PendingPredictionSet, PredictionQuestion, UpcomingPredictionSet } from '@/service/rtkQuery/types/matchPrediction.type';
import {
  areAllPredictionQuestionsAnswered,
  createPredictionAnswers,
  findInitialPredictionSet,
  findSubmittedPredictionSet,
  getPredictionApiMessage,
  getPredictionApiStatus,
  getPredictionCountdown,
  getPredictionOptionPresentation,
  getPredictionResultPresentation,
  getPredictionResultShareMessage,
  getPredictionResultSharePresentation,
  getResultExpiryCountdown,
} from './matchPrediction.utils';

const questions: PredictionQuestion[] = [
  {
    id: 'second-question',
    questionType: 'TOTAL_RUNS',
    questionText: 'Total runs?',
    points: 15,
    displayOrder: 1,
    options: [
      { key: 'over', label: 'Over' },
      { key: 'under', label: 'Under' },
    ],
  },
  {
    id: 'first-question',
    questionType: 'MATCH_WINNER',
    questionText: 'Who wins?',
    points: 30,
    displayOrder: 0,
    options: [
      { key: 'home', label: 'Home' },
      { key: 'away', label: 'Away' },
    ],
  },
];

describe('match prediction utilities', () => {
  it('requires a valid answer for every dynamic question', () => {
    expect(
      areAllPredictionQuestionsAnswered(questions, { 'first-question': 'home' }),
    ).toBe(false);
    expect(
      areAllPredictionQuestionsAnswered(questions, {
        'first-question': 'home',
        'second-question': 'under',
      }),
    ).toBe(true);
    expect(
      areAllPredictionQuestionsAnswered(questions, {
        'first-question': 'not-an-option',
        'second-question': 'under',
      }),
    ).toBe(false);
  });

  it('builds one submit answer per question in display order', () => {
    expect(
      createPredictionAnswers(questions, {
        'first-question': 'away',
        'second-question': 'over',
      }),
    ).toEqual([
      { questionId: 'first-question', selectedOptionKey: 'away' },
      { questionId: 'second-question', selectedOptionKey: 'over' },
    ]);
  });

  it('uses match branding for match-winner options without API logo metadata', () => {
    const match = {
      homeTeamName: 'Mumbai Indians',
      homeTeamLogo: 'https://example.com/mi.png',
      homeTeamShortCode: 'MI',
      awayTeamName: 'Chennai Super Kings',
      awayTeamLogo: 'https://example.com/csk.png',
      awayTeamShortCode: 'CSK',
    } as any;
    const matchWinnerQuestion = questions[1];

    expect(
      getPredictionOptionPresentation(
        matchWinnerQuestion,
        { key: 'demo-match-home', label: 'Mumbai Indians' },
        match,
      ),
    ).toEqual({ logo: 'https://example.com/mi.png', label: 'MI' });
    expect(
      getPredictionOptionPresentation(
        matchWinnerQuestion,
        { key: 'demo-match-away', label: 'Chennai Super Kings' },
        match,
      ),
    ).toEqual({ logo: 'https://example.com/csk.png', label: 'CSK' });
  });

  it('formats a deterministic HH:MM:SS countdown and closes at zero', () => {
    const now = Date.parse('2026-08-20T10:00:00.000Z');
    expect(
      getPredictionCountdown('2026-08-20T11:02:03.000Z', now),
    ).toMatchObject({ isLocked: false, label: '01:02:03', totalSeconds: 3723 });
    expect(
      getPredictionCountdown('2026-08-20T09:59:59.000Z', now),
    ).toMatchObject({ isLocked: true, label: '00:00:00', totalSeconds: 0 });
  });

  it('expires settled results 24 hours after settlement', () => {
    const settledAt = '2026-08-20T10:00:00.000Z';
    const beforeExpiry = Date.parse('2026-08-21T09:59:58.000Z');
    const afterExpiry = Date.parse('2026-08-21T10:00:01.000Z');

    expect(getResultExpiryCountdown(settledAt, beforeExpiry).label).toBe('00:00:02');
    expect(getResultExpiryCountdown(settledAt, afterExpiry).isLocked).toBe(true);
  });

  it('uses correctOptionKey null for the documented no-result state', () => {
    const noResult = getPredictionResultPresentation({
      correctCount: 0,
      incorrectCount: 1,
      pointsEarned: 0,
      settlementNote: 'MATCH_WINNER: Provider reported no winner',
      questions: [
        {
          ...questions[0],
          selectedOptionKey: 'over',
          correctOptionKey: null,
          outcome: 'INCORRECT',
          pointsAwarded: 0,
        },
      ],
    } as any);

    expect(noResult).toMatchObject({
      isNoResult: true,
      title: 'No result',
      awardedPoints: 0,
    });
  });

  it.each([
    {
      correctCount: 3,
      expectedVariant: 'perfect',
      expectedHeadline: 'CLEAN SWEEP',
    },
    {
      correctCount: 2,
      expectedVariant: 'mixed',
      expectedHeadline: 'CALLS LANDED',
    },
    {
      correctCount: 0,
      expectedVariant: 'zero',
      expectedHeadline: 'COMEBACK LOADING',
    },
  ])(
    'builds $expectedVariant share presentation from the settled result',
    ({ correctCount, expectedVariant, expectedHeadline }) => {
      const result = {
        homeTeamShortCode: 'MI',
        awayTeamShortCode: 'CSK',
        correctCount,
        incorrectCount: 3 - correctCount,
        pointsEarned: correctCount * 15,
        settlementNote: null,
        questions: Array.from({ length: 3 }, (_, index) => ({
          ...questions[index % questions.length],
          id: `question-${index}`,
          selectedOptionKey: 'over',
          correctOptionKey: 'over',
          outcome: index < correctCount ? 'CORRECT' : 'INCORRECT',
          pointsAwarded: index < correctCount ? 15 : 0,
        })),
      } as any;

      expect(getPredictionResultSharePresentation(result)).toMatchObject({
        variant: expectedVariant,
        headline: expectedHeadline,
        awardedPoints: correctCount * 15,
        homeTeam: 'MI',
        awayTeam: 'CSK',
      });
    },
  );

  it('uses adaptive challenge copy and trims an optional deep link', () => {
    const result = {
      homeTeamShortCode: 'MI',
      awayTeamShortCode: 'CSK',
      correctCount: 2,
      incorrectCount: 1,
      pointsEarned: 30,
      settlementNote: null,
      questions: Array.from({ length: 3 }, (_, index) => ({
        ...questions[index % questions.length],
        id: `question-${index}`,
        selectedOptionKey: 'over',
        correctOptionKey: 'over',
        outcome: index < 2 ? 'CORRECT' : 'INCORRECT',
        pointsAwarded: index < 2 ? 15 : 0,
      })),
    } as any;

    expect(
      getPredictionResultShareMessage(result, ' https://fanith.example/app '),
    ).toBe(
      'I hit 2/3 and earned 30 FP on MI vs CSK. Think you can beat me? https://fanith.example/app',
    );
  });

  it('keeps no-result share copy factual', () => {
    const result = {
      homeTeamName: 'Mumbai Indians',
      awayTeamName: 'Chennai Super Kings',
      correctCount: 0,
      incorrectCount: 1,
      pointsEarned: 0,
      settlementNote: 'Provider abandoned the match',
      questions: [
        {
          ...questions[0],
          selectedOptionKey: 'over',
          correctOptionKey: null,
          outcome: 'INCORRECT',
          pointsAwarded: 0,
        },
      ],
    } as any;

    expect(getPredictionResultSharePresentation(result)).toMatchObject({
      variant: 'no_result',
      headline: 'NO RESULT',
      supportingMessage: 'Provider abandoned the match',
    });
    expect(getPredictionResultShareMessage(result, '')).toBe(
      'Mumbai Indians vs Chennai Super Kings ended with no result. I’ll be back for the next prediction.',
    );
  });

  it('prefers the incoming hub match and falls back to the first eligible set', () => {
    const sets = [
      { setId: 'first', roomId: 'one' },
      { setId: 'second', roomId: 'two' },
    ] as any;

    expect(findInitialPredictionSet(sets, 'two')?.setId).toBe('second');
    expect(findInitialPredictionSet(sets, 'missing')?.setId).toBe('first');
  });

  it('finds saved picks only for the requested set, including after it leaves Upcoming', () => {
    const pending: PendingPredictionSet = {
      setId: 'saved', roomId: 'match', sport: 'CRICKET', matchFormat: 'T20',
      scheduledStartTime: '2026-12-12T10:00:00Z', locksAt: '2026-12-12T09:00:00Z',
      submittedAt: '2026-12-12T08:00:00Z', setStatus: 'LOCKED', roomStatus: 'SCHEDULED',
      questions: [{ ...questions[0], selectedOptionKey: 'over' }],
    };
    const submitted: UpcomingPredictionSet = { ...pending, hasSubmitted: true };
    const unsubmitted = { ...submitted, hasSubmitted: false };
    const unrelated = { ...submitted, setId: 'unrelated' };

    expect(findSubmittedPredictionSet('saved', [unrelated, submitted], [])).toBe(submitted);
    expect(findSubmittedPredictionSet('saved', [unrelated, unsubmitted], [])).toBeUndefined();
    expect(findSubmittedPredictionSet('saved', [unrelated, unsubmitted], [pending])).toEqual(submitted);
    expect(findSubmittedPredictionSet('missing', [unrelated], [pending])).toBeUndefined();
  });

  it('normalizes API errors with string or array messages', () => {
    expect(getPredictionApiStatus({ status: 409 })).toBe(409);
    expect(
      getPredictionApiMessage({ data: { message: ['Answer every question', 'Try again'] } }),
    ).toBe('Answer every question\nTry again');
    expect(getPredictionApiMessage({ data: { message: '' } })).toBe(
      'Unable to save your prediction. Please try again.',
    );
  });
});
