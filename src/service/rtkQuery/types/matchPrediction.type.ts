export type PredictionOptionMeta = {
  side?: string;
  logo?: string;
  shortCode?: string;
  [key: string]: unknown;
};

export type PredictionOption = {
  key: string;
  label: string;
  meta?: PredictionOptionMeta;
};

export type PredictionQuestion = {
  id: string;
  questionType: string;
  questionText: string;
  points: number;
  displayOrder: number;
  options: PredictionOption[];
  selectedOptionKey?: string;
};

export type PredictionMatchSummary = {
  setId: string;
  roomId: string;
  sport: string;
  matchFormat: string;
  leagueName?: string | null;
  leagueLogo?: string | null;
  homeTeamName?: string | null;
  homeTeamLogo?: string | null;
  homeTeamShortCode?: string | null;
  awayTeamName?: string | null;
  awayTeamLogo?: string | null;
  awayTeamShortCode?: string | null;
  scheduledStartTime: string;
};

export type UpcomingPredictionSet = PredictionMatchSummary & {
  locksAt: string;
  hasSubmitted: boolean;
  submittedAt?: string;
  questions: PredictionQuestion[];
};

export type PendingPredictionSet = PredictionMatchSummary & {
  locksAt: string;
  submittedAt: string;
  setStatus: string;
  roomStatus: string;
  questions: PredictionQuestion[];
};

export type ChallengePredictionSet = UpcomingPredictionSet & {
  challengeCode: string;
  status: 'OPEN' | 'LOCKED' | 'SETTLED';
  canSubmit: boolean;
};

export type SettledPredictionQuestion = PredictionQuestion & {
  selectedOptionKey: string;
  correctOptionKey: string | null;
  outcome: 'CORRECT' | 'INCORRECT';
  pointsAwarded: number;
};

export type MatchPredictionResultSet = PredictionMatchSummary & {
  correctCount: number;
  incorrectCount: number;
  pointsEarned: number;
  settledAt: string;
  settlementNote: string | null;
  questions: SettledPredictionQuestion[];
};

export type MatchPredictionAnswer = {
  questionId: string;
  selectedOptionKey: string;
};

export type SubmitMatchPredictionArgs = {
  setId: string;
  answers: MatchPredictionAnswer[];
  challengeCode?: string;
};

export type PredictionSubmissionReceipt = {
  submissionId: string;
  submittedAt: string;
  challengeCode?: string;
};

export type MatchPredictionChallenge = {
  challengeCode: string;
  setId: string;
  roomId: string;
  shareUrl: string;
};

export type ChallengeLeaderboardParticipant = {
  rank: number;
  userId: string;
  username: string;
  profilePhoto?: string | null;
  pointsEarned: number;
  correctCount: number;
  isCurrentUser: boolean;
};

export type ChallengeLeaderboard = {
  challengeCode: string;
  setId: string;
  roomId: string;
  isSettled: boolean;
  total: number;
  leaderboard: ChallengeLeaderboardParticipant[];
};

export type ChallengeLeaderboardArgs = {
  challengeCode: string;
  page: number;
  limit: number;
};

export type ApiSuccessResponse<T> = {
  success: true;
  data: T;
};

export type PredictionDrafts = Record<string, Record<string, string>>;
