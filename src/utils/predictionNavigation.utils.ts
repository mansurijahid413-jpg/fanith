import type {
  PredictionScreenParams,
  PredictionTeamContext,
} from '@/interface/navigation.type';

type PredictionTeamSource =
  | {
      id?: unknown;
      name?: unknown;
      shortName?: unknown;
      colorCode?: unknown;
      logoUrl?: unknown;
    }
  | null
  | undefined;

export type PredictionMatchSource =
  | {
      id?: unknown;
      leagueName?: unknown;
      startTime?: unknown;
      homeTeam?: PredictionTeamSource;
      awayTeam?: PredictionTeamSource;
    }
  | null
  | undefined;

const toStringValue = (value: unknown): string => {
  if (typeof value === 'string') {
    return value.trim();
  }

  if (typeof value === 'number') {
    return String(value);
  }

  return '';
};

const toOptionalString = (value: unknown): string | undefined => {
  const normalizedValue = toStringValue(value);
  return normalizedValue || undefined;
};

const toPredictionTeamContext = (
  team: PredictionTeamSource,
): PredictionTeamContext => {
  const name = toStringValue(team?.name);
  const shortName = toStringValue(team?.shortName);

  return {
    id: toStringValue(team?.id),
    name: name || shortName,
    shortName: shortName || name,
    colorCode: toOptionalString(team?.colorCode),
    logoUrl: toOptionalString(team?.logoUrl),
  };
};

export const createPredictionScreenParams = (
  match: PredictionMatchSource,
): PredictionScreenParams | null => {
  const matchId = toStringValue(match?.id);

  if (!matchId) {
    return null;
  }

  return {
    matchId,
    leagueName: toStringValue(match?.leagueName),
    startTime: toOptionalString(match?.startTime),
    homeTeam: toPredictionTeamContext(match?.homeTeam),
    awayTeam: toPredictionTeamContext(match?.awayTeam),
  };
};
