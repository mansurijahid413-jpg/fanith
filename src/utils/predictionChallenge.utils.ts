import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  JoinedPredictionChallenge,
  PendingPredictionChallenge,
} from '@/store/ConfigSlice';

export const PREDICTION_CHALLENGES_STORAGE_KEY =
  '@fanith/prediction-challenges';

type PersistedPredictionChallenges = {
  pendingPredictionChallenge: PendingPredictionChallenge | null;
  joinedPredictionChallenges: Record<string, JoinedPredictionChallenge>;
};

const EMPTY_CHALLENGE_STATE: PersistedPredictionChallenges = {
  pendingPredictionChallenge: null,
  joinedPredictionChallenges: {},
};

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

const normalizePendingChallenge = (
  value: unknown,
): PendingPredictionChallenge | null => {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const candidate = value as Partial<PendingPredictionChallenge>;
  return isNonEmptyString(candidate.challengeCode) && isNonEmptyString(candidate.receivedAt)
    ? { challengeCode: candidate.challengeCode, receivedAt: candidate.receivedAt }
    : null;
};

const normalizeJoinedChallenges = (
  value: unknown,
): Record<string, JoinedPredictionChallenge> => {
  if (!value || typeof value !== 'object') {
    return {};
  }

  return Object.entries(value as Record<string, unknown>).reduce<
    Record<string, JoinedPredictionChallenge>
  >((result, [setId, item]) => {
    if (!item || typeof item !== 'object') {
      return result;
    }

    const candidate = item as Partial<JoinedPredictionChallenge>;
    if (
      isNonEmptyString(setId) &&
      isNonEmptyString(candidate.challengeCode) &&
      isNonEmptyString(candidate.joinedAt)
    ) {
      result[setId] = {
        setId,
        challengeCode: candidate.challengeCode,
        joinedAt: candidate.joinedAt,
        ...(isNonEmptyString(candidate.resultExpiresAt)
          ? { resultExpiresAt: candidate.resultExpiresAt }
          : {}),
      };
    }
    return result;
  }, {});
};

export const loadPredictionChallenges = async (): Promise<PersistedPredictionChallenges> => {
  try {
    const raw = await AsyncStorage.getItem(PREDICTION_CHALLENGES_STORAGE_KEY);
    if (!raw) {
      return EMPTY_CHALLENGE_STATE;
    }

    const parsed = JSON.parse(raw) as Partial<PersistedPredictionChallenges>;
    return {
      pendingPredictionChallenge: normalizePendingChallenge(
        parsed.pendingPredictionChallenge,
      ),
      joinedPredictionChallenges: normalizeJoinedChallenges(
        parsed.joinedPredictionChallenges,
      ),
    };
  } catch {
    return EMPTY_CHALLENGE_STATE;
  }
};

export const savePredictionChallenges = async (
  state: PersistedPredictionChallenges,
): Promise<void> => {
  await AsyncStorage.setItem(
    PREDICTION_CHALLENGES_STORAGE_KEY,
    JSON.stringify(state),
  );
};

export const updateStoredPredictionChallenges = async (
  update: (
    state: PersistedPredictionChallenges,
  ) => PersistedPredictionChallenges,
): Promise<PersistedPredictionChallenges> => {
  const current = await loadPredictionChallenges();
  const next = update(current);
  await savePredictionChallenges(next);
  return next;
};

export const clearStoredPredictionChallenges = async (): Promise<void> => {
  await AsyncStorage.removeItem(PREDICTION_CHALLENGES_STORAGE_KEY);
};

export const getPredictionChallengeCodeFromUrl = (
  url: string | null | undefined,
): string | null => {
  if (!url) {
    return null;
  }

  const match = url.match(/^fanithapp:\/\/prediction-challenge\/([^/?#]+)/i);
  if (!match?.[1]) {
    return null;
  }

  try {
    const challengeCode = decodeURIComponent(match[1]).trim();
    return challengeCode || null;
  } catch {
    return null;
  }
};

export const getPredictionChallengeExpiry = (
  settledAt: string,
): string | undefined => {
  const settledAtMilliseconds = Date.parse(settledAt);
  if (!Number.isFinite(settledAtMilliseconds)) {
    return undefined;
  }

  return new Date(settledAtMilliseconds + 24 * 60 * 60 * 1000).toISOString();
};
