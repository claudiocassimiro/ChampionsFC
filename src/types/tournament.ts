export type TournamentStatus =
  | "draft"
  | "registration"
  | "drawn"
  | "group_stage"
  | "group_quarters"
  | "group_finals"
  | "grand_final"
  | "finished";

export type GroupKey = "A" | "B";

export type MatchStage =
  | "group_round_1"
  | "group_quarter"
  | "group_final"
  | "grand_final";

export type MatchStatus = "scheduled" | "completed";

export interface Player {
  id: string;
  name: string;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface BannedTeam {
  id: string;
  name: string;
  created_at: string;
}

export interface Tournament {
  id: string;
  name: string;
  event_date: string;
  event_time: string;
  entry_fee: number;
  max_players: number;
  prize: string | null;
  status: TournamentStatus;
  champion_participant_id: string | null;
  runner_up_participant_id: string | null;
  started_at: string | null;
  finished_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TournamentParticipant {
  id: string;
  tournament_id: string;
  player_id: string;
  team_name: string;
  group_key: GroupKey | null;
  seed: number | null;
  created_at: string;
  player?: Player;
}

export interface Match {
  id: string;
  tournament_id: string;
  stage: MatchStage;
  group_key: GroupKey | null;
  round_label: string | null;
  leg: number;
  home_participant_id: string | null;
  away_participant_id: string | null;
  home_goals: number | null;
  away_goals: number | null;
  home_penalties: number | null;
  away_penalties: number | null;
  status: MatchStatus;
  decided_by_penalties: boolean;
  sort_order: number;
  played_at: string | null;
  created_at: string;
  updated_at: string;
  home_participant?: TournamentParticipant;
  away_participant?: TournamentParticipant;
}

export interface PlayerStats {
  player_id: string;
  tournaments_played: number;
  matches_played: number;
  wins: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  titles: number;
  runner_ups: number;
  points: number;
  updated_at: string;
  player?: Player;
}

export interface MatchResultInput {
  homeGoals: number;
  awayGoals: number;
  homePenalties?: number | null;
  awayPenalties?: number | null;
}

export interface NewMatchDraft {
  tournament_id: string;
  stage: MatchStage;
  group_key: GroupKey | null;
  round_label: string | null;
  leg: number;
  home_participant_id: string | null;
  away_participant_id: string | null;
  sort_order: number;
}

export interface LoserCandidate {
  participantId: string;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
}
