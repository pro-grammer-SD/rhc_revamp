export interface Player {
  abv: string;
  elo: number;
}

export interface Team {
  id: number;
  name: string;
  elo: number;
}

export interface TeamPlayer {
  team_id: number;
  player_abv: string;
}

export enum Rank {
  GL = "😵 Get Lost",
  Newbie = "🟢 Newbie",
  Pro = "🔵 Pro",
  Hacker = "🟣 Hacker",
  God = "🏅 God",
  Legend = "👑 Legend"
}

export type ViewState = 'STATS' | 'TEAMS' | 'COMPARISON' | 'ADMIN' | 'RULES';

export interface AdminSession {
  email: string;
  expiresAt: number;
}
