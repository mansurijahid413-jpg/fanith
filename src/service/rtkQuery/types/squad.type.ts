import type { Sport } from './match.type';

export interface SquadPlayer {
  playerId: string | null;
  externalPlayerId: string;
  name: string;
  imageUrl: string | null;
  role: string | null;
  isCaptain: boolean;
  isWicketKeeper: boolean;
  isSubstitute: boolean;
  globalRank: number | null;
  fanithPoints: number;
  isFollowing: boolean;
}

export interface SquadTeam {
  teamId: string;
  name: string;
  shortCode: string | null;
  logo: string | null;
  isHome: boolean;
  players: SquadPlayer[];
  substitutes: SquadPlayer[];
}

export interface RoomSquadResponse {
  roomId: string;
  sport: Sport;
  source: 'SQUAD' | 'LINEUP';
  isLineupAnnounced: boolean;
  teams: SquadTeam[];
}
