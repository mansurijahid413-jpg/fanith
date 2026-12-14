import type {
  MatchPredictionResultSet,
  MatchPredictionAnswer,
  PendingPredictionSet,
  PredictionMatchSummary,
  PredictionOption,
  PredictionQuestion,
  UpcomingPredictionSet,
} from '@/service/rtkQuery/types/matchPrediction.type';

export type PredictionCountdown = {
  isLocked: boolean;
  label: string;
  totalSeconds: number;
};

export type PredictionResultPresentation = {
  isNoResult: boolean;
  title: string;
  message: string;
  awardedPoints: number;
};

export type PredictionShareVariant = 'perfect' | 'mixed' | 'zero' | 'no_result';

export type PredictionResultSharePresentation = {
  variant: PredictionShareVariant;
  eyebrow: string;
  headline: string;
  supportingMessage: string;
  challengeText: string;
  awardedPoints: number;
  correctCount: number;
  questionCount: number;
  homeTeam: string;
  awayTeam: string;
};

export type PredictionOptionPresentation = {
  logo?: string;
  label: string;
};

const RESULTS_VISIBILITY_WINDOW_MS = 24 * 60 * 60 * 1000;

export const getSortedPredictionQuestions = <T extends PredictionQuestion>(
  questions: T[],
): T[] =>
  [...questions].sort((first, second) => first.displayOrder - second.displayOrder);

export const getQuestionSelection = (
  question: PredictionQuestion,
  draftAnswers: Record<string, string> | undefined,
): string | undefined => draftAnswers?.[question.id] ?? question.selectedOptionKey;

const getNonEmptyString = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() ? value : undefined;

const getMatchWinnerOptionSide = (
  option: PredictionOption,
  match: PredictionMatchSummary,
): 'HOME' | 'AWAY' | undefined => {
  const metaSide = getNonEmptyString(option.meta?.side)?.toUpperCase();
  if (metaSide === 'HOME' || metaSide === 'AWAY') {
    return metaSide;
  }

  const optionKey = option.key.trim().toUpperCase();
  if (/(^|[-_])HOME$/.test(optionKey)) {
    return 'HOME';
  }
  if (/(^|[-_])AWAY$/.test(optionKey)) {
    return 'AWAY';
  }

  const optionLabel = option.label.trim().toLowerCase();
  const homeLabels = [match.homeTeamName, match.homeTeamShortCode]
    .map(getNonEmptyString)
    .map(value => value?.toLowerCase());
  const awayLabels = [match.awayTeamName, match.awayTeamShortCode]
    .map(getNonEmptyString)
    .map(value => value?.toLowerCase());

  if (homeLabels.includes(optionLabel)) {
    return 'HOME';
  }
  if (awayLabels.includes(optionLabel)) {
    return 'AWAY';
  }

  return undefined;
};

export const getPredictionOptionPresentation = (
  question: PredictionQuestion,
  option: PredictionOption,
  match?: PredictionMatchSummary,
): PredictionOptionPresentation => {
  const optionLogo = getNonEmptyString(option.meta?.logo);
  const optionShortCode = getNonEmptyString(option.meta?.shortCode);

  if (question.questionType !== 'MATCH_WINNER' || !match) {
    return { logo: optionLogo, label: optionShortCode || option.label };
  }

  const optionSide = getMatchWinnerOptionSide(option, match);
  const team = optionSide === 'HOME'
    ? { logo: match.homeTeamLogo, shortCode: match.homeTeamShortCode }
    : optionSide === 'AWAY'
      ? { logo: match.awayTeamLogo, shortCode: match.awayTeamShortCode }
      : undefined;

  return {
    logo: optionLogo || getNonEmptyString(team?.logo),
    label: optionShortCode || getNonEmptyString(team?.shortCode) || option.label,
  };
};

export const areAllPredictionQuestionsAnswered = (
  questions: PredictionQuestion[],
  draftAnswers: Record<string, string> | undefined,
): boolean =>
  questions.length > 0 &&
  questions.every(question => {
    const selectedOptionKey = getQuestionSelection(question, draftAnswers);
    return question.options.some(option => option.key === selectedOptionKey);
  });

export const createPredictionAnswers = (
  questions: PredictionQuestion[],
  draftAnswers: Record<string, string> | undefined,
): MatchPredictionAnswer[] =>
  getSortedPredictionQuestions(questions).flatMap(question => {
    const selectedOptionKey = getQuestionSelection(question, draftAnswers);
    const isValidOption = question.options.some(
      option => option.key === selectedOptionKey,
    );

    return isValidOption && selectedOptionKey
      ? [{ questionId: question.id, selectedOptionKey }]
      : [];
  });

export const getPredictionCountdown = (
  locksAt: string | undefined,
  now: number = Date.now(),
): PredictionCountdown => {
  const locksAtMilliseconds = locksAt ? Date.parse(locksAt) : Number.NaN;
  const remainingMilliseconds = Number.isFinite(locksAtMilliseconds)
    ? locksAtMilliseconds - now
    : 0;
  const totalSeconds = Math.max(0, Math.floor(remainingMilliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    isLocked: totalSeconds === 0,
    label: [hours, minutes, seconds]
      .map(value => String(value).padStart(2, '0'))
      .join(':'),
    totalSeconds,
  };
};

export const getResultExpiryCountdown = (
  settledAt: string,
  now: number = Date.now(),
): PredictionCountdown => {
  const settledAtMilliseconds = Date.parse(settledAt);
  if (!Number.isFinite(settledAtMilliseconds)) {
    return getPredictionCountdown(undefined, now);
  }

  return getPredictionCountdown(
    new Date(settledAtMilliseconds + RESULTS_VISIBILITY_WINDOW_MS).toISOString(),
    now,
  );
};

export const getPredictionResultPresentation = (
  predictionResult: MatchPredictionResultSet,
): PredictionResultPresentation => {
  const isNoResult = predictionResult.questions.some(
    question => question.correctOptionKey === null,
  );
  const awardedPoints = predictionResult.questions.reduce(
    (total, question) => total + question.pointsAwarded,
    0,
  );

  if (isNoResult) {
    return {
      isNoResult: true,
      title: 'No result',
      message:
        predictionResult.settlementNote ||
        'This match had no result. No points were awarded.',
      awardedPoints,
    };
  }

  const questionCount = predictionResult.questions.length;
  if (questionCount > 0 && predictionResult.correctCount === questionCount) {
    return {
      isNoResult: false,
      title: 'Perfect prediction!',
      message: `You got all ${questionCount} predictions correct.`,
      awardedPoints,
    };
  }

  if (predictionResult.correctCount === 0) {
    return {
      isNoResult: false,
      title: 'Match settled',
      message: 'Keep predicting — your next match can be different.',
      awardedPoints,
    };
  }

  return {
    isNoResult: false,
    title: 'Match settled',
    message: `You got ${predictionResult.correctCount} of ${questionCount} predictions correct.`,
    awardedPoints,
  };
};

export const getPredictionResultSharePresentation = (
  predictionResult: MatchPredictionResultSet,
): PredictionResultSharePresentation => {
  const resultPresentation = getPredictionResultPresentation(predictionResult);
  const questionCount = predictionResult.questions.length;
  const correctCount = predictionResult.correctCount;
  const homeTeam =
    getNonEmptyString(predictionResult.homeTeamShortCode) ||
    getNonEmptyString(predictionResult.homeTeamName) ||
    'Home';
  const awayTeam =
    getNonEmptyString(predictionResult.awayTeamShortCode) ||
    getNonEmptyString(predictionResult.awayTeamName) ||
    'Away';

  if (resultPresentation.isNoResult) {
    return {
      variant: 'no_result',
      eyebrow: 'MATCH UPDATE',
      headline: 'NO RESULT',
      supportingMessage: resultPresentation.message,
      challengeText: 'BACK FOR THE NEXT ONE',
      awardedPoints: resultPresentation.awardedPoints,
      correctCount,
      questionCount,
      homeTeam,
      awayTeam,
    };
  }

  if (questionCount > 0 && correctCount === questionCount) {
    return {
      variant: 'perfect',
      eyebrow: 'PERFECT PREDICTION',
      headline: 'CLEAN SWEEP',
      supportingMessage: `${correctCount}/${questionCount} picks hit. Every call landed.`,
      challengeText: 'THINK YOU CAN BEAT ME?',
      awardedPoints: resultPresentation.awardedPoints,
      correctCount,
      questionCount,
      homeTeam,
      awayTeam,
    };
  }

  if (correctCount === 0) {
    return {
      variant: 'zero',
      eyebrow: 'PREDICTION RESULT',
      headline: 'COMEBACK LOADING',
      supportingMessage: `0/${questionCount} picks hit. The next call starts now.`,
      challengeText: 'CAN YOU DO BETTER?',
      awardedPoints: resultPresentation.awardedPoints,
      correctCount,
      questionCount,
      homeTeam,
      awayTeam,
    };
  }

  return {
    variant: 'mixed',
    eyebrow: 'PREDICTION RESULT',
    headline: 'CALLS LANDED',
    supportingMessage: `${correctCount}/${questionCount} picks hit.`,
    challengeText: 'THINK YOU CAN BEAT ME?',
    awardedPoints: resultPresentation.awardedPoints,
    correctCount,
    questionCount,
    homeTeam,
    awayTeam,
  };
};

export const getPredictionResultShareMessage = (
  predictionResult: MatchPredictionResultSet,
  deepLink: string,
): string => {
  const presentation = getPredictionResultSharePresentation(predictionResult);
  const match = `${presentation.homeTeam} vs ${presentation.awayTeam}`;
  let message: string;

  switch (presentation.variant) {
    case 'perfect':
      message = `Clean sweep — ${presentation.correctCount}/${presentation.questionCount} and ${presentation.awardedPoints} FP on ${match}. Think you can beat me?`;
      break;
    case 'mixed':
      message = `I hit ${presentation.correctCount}/${presentation.questionCount} and earned ${presentation.awardedPoints} FP on ${match}. Think you can beat me?`;
      break;
    case 'zero':
      message = `0/${presentation.questionCount} today on ${match} — the comeback starts now. Can you beat my next prediction?`;
      break;
    case 'no_result':
      message = `${match} ended with no result. I’ll be back for the next prediction.`;
      break;
  }

  return [message, deepLink.trim()].filter(Boolean).join(' ');
};

export const formatPredictionDateTime = (dateTime: string): string => {
  const parsedDate = new Date(dateTime);
  if (Number.isNaN(parsedDate.getTime())) {
    return 'Date to be confirmed';
  }

  return parsedDate.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

export const findInitialPredictionSet = (
  predictionSets: UpcomingPredictionSet[],
  routeMatchId: string,
): UpcomingPredictionSet | undefined =>
  predictionSets.find(set => set.roomId === routeMatchId) ?? predictionSets[0];

export const findSubmittedPredictionSet = (
  setId: string,
  upcomingSets: UpcomingPredictionSet[],
  pendingSets: PendingPredictionSet[],
): UpcomingPredictionSet | undefined => {
  const upcomingSet = upcomingSets.find(set => set.setId === setId && set.hasSubmitted);
  if (upcomingSet) return upcomingSet;

  const pendingSet = pendingSets.find(set => set.setId === setId);
  return pendingSet ? { ...pendingSet, hasSubmitted: true } : undefined;
};

export const getPredictionApiStatus = (error: unknown): number | undefined => {
  if (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    typeof error.status === 'number'
  ) {
    return error.status;
  }

  return undefined;
};

export const getPredictionApiMessage = (
  error: unknown,
  fallback: string = 'Unable to save your prediction. Please try again.',
): string => {
  if (typeof error !== 'object' || error === null) {
    return fallback;
  }

  const candidate = error as {
    data?: { message?: unknown };
    message?: unknown;
  };
  const message = candidate.data?.message ?? candidate.message;

  if (typeof message === 'string' && message.trim()) {
    return message;
  }

  if (Array.isArray(message)) {
    const messages = message.filter(
      item => typeof item === 'string' && item.trim(),
    );
    if (messages.length > 0) {
      return messages.join('\n');
    }
  }

  return fallback;
};
