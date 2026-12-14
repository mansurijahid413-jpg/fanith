export interface ScorecardPlayerName {
  id: string;
  name: string;
  shortName: string;
}

export interface ScorecardPlayer extends ScorecardPlayerName {
  imageUrl: string | null;
  isCaptain: boolean;
  isWicketKeeper: boolean;
}

export interface ScorecardBatter extends ScorecardPlayer {
  battingOrder: number;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  strikeRate: number;
  dismissal: string;
  isOut: boolean;
  isBatting: boolean;
}

export interface ScorecardBowler extends ScorecardPlayerName {
  imageUrl: string | null;
  overs: number;
  maidens: number;
  runs: number;
  wickets: number;
  economy: number;
  wides: number;
  noBalls: number;
  isBowling: boolean;
}

export interface ScorecardInnings {
  inningsNumber: number;
  isSuperOver: boolean;
  isCurrent: boolean;
  battingTeam: { id: string; name: string; code: string } | null;
  bowlingTeam: { id: string; name: string; code: string } | null;
  total: { runs: number; wickets: number; overs: number; runRate: number };
  extras: { total: number; byes: number; legByes: number; wides: number; noBalls: number; penalty: number };
  batting: ScorecardBatter[];
  yetToBat: ScorecardPlayer[];
  bowling: ScorecardBowler[];
  fallOfWickets: { wicket: number; score: number; player: ScorecardPlayerName; playerRuns: number; overs: number }[];
  partnerships: {
    wicket: number;
    runs: number;
    balls: number;
    batters: (ScorecardPlayerName & { runs: number; balls: number })[];
    endedAtOvers: number | null;
    isUnbroken: boolean;
  }[];
}

export interface CricketScorecard {
  matchId: string;
  status: string;
  note: string;
  innings: ScorecardInnings[];
  isFinal: boolean;
  updatedAt: string;
}

export interface RoomScorecardResponse {
  roomId: string;
  scorecard: CricketScorecard | null;
}
