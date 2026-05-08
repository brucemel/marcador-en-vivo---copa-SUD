export type Sport = 'football' | 'volleyball';
export type MatchStatus = 'scheduled' | 'live' | 'halftime' | 'second_half' | 'finished';
export type UserRole = 'admin' | 'viewer';

export interface User {
  id: number;
  username: string;
  role: UserRole;
  created_at: string;
}

export interface Goal {
  id: number;
  match_id: number;
  team: 'A' | 'B';
  minute: number;
  player_name: string | null;
  created_at: string;
}

export interface SetResult {
  id: number;
  match_id: number;
  set_number: number;
  score_a: number;
  score_b: number;
  winner: 'A' | 'B';
  created_at: string;
}

export interface Match {
  id: number;
  sport: Sport;
  team_a: string;
  team_b: string;
  color_a: string;
  color_b: string;
  status: MatchStatus;
  scheduled_at: string | null;
  started_at: string | null;
  // Football
  score_a: number;
  score_b: number;
  timer_seconds: number;
  timer_running: boolean;
  timer_started_at: string | null;
  half: number;
  half_offset_seconds: number;
  // Volleyball
  sets_a: number;
  sets_b: number;
  current_set_a: number;
  current_set_b: number;
  points_to_win: number;
  sets_to_win: number;
  duration_minutes: number;
  created_at: string;
  goals?: Goal[];
  sets?: SetResult[];
}

export interface MatchWithDetails extends Match {
  goals: Goal[];
  sets: SetResult[];
}

// Computed live timer for football
export function computeTimer(match: Match): number {
  if (!match.timer_running || !match.timer_started_at) {
    return match.timer_seconds;
  }
  const elapsed = Math.floor((Date.now() - new Date(match.timer_started_at).getTime()) / 1000);
  return match.timer_seconds + elapsed;
}

export function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
