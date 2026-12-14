import type { Sponsor } from '@/components/layout/SponsorBanner';

export type Sport = 'CRICKET' | 'FOOTBALL';

export interface RoomTeam {
  id?: string | number;
  name?: string | null;
  shortName?: string | null;
  logoUrl?: string | null;
  colorCode?: string | null;
  fanRank?: number | null;
  fanPoints?: number;
}

export interface RoomScore {
  score?: string | number | null;
  wickets?: string | number | null;
  overs?: string | number | null;
}

export interface RoomListItem {
  id: string | number;
  sport?: Sport;
  status?: string;
  statusReason?: string | null;
  note?: string | null;
  leagueName?: string | null;
  startTime?: string | null;
  reminderEnabled?: boolean;
  homeTeam?: RoomTeam | null;
  awayTeam?: RoomTeam | null;
  liveScore?: { homeTeam?: RoomScore; awayTeam?: RoomScore } | null;
  runs?: (RoomScore & { team_id: string | number })[] | null;
  myParticipation?: { supportedTeamId: string | number } | null;
  activeSponsor?: Sponsor | null;
}

interface RoomListMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface RoomList {
  data: RoomListItem[];
  meta?: RoomListMeta;
}
