export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      players: {
        Row: {
          id: string;
          name: string;
          phone: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          phone?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          phone?: string | null;
          updated_at?: string;
        };
      };
      banned_teams: {
        Row: {
          id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          created_at?: string;
        };
        Update: {
          name?: string;
        };
      };
      tournaments: {
        Row: {
          id: string;
          name: string;
          event_date: string;
          event_time: string;
          entry_fee: number;
          max_players: number;
          prize: string | null;
          status:
            | "draft"
            | "registration"
            | "drawn"
            | "group_stage"
            | "group_quarters"
            | "group_finals"
            | "grand_final"
            | "finished";
          champion_participant_id: string | null;
          runner_up_participant_id: string | null;
          started_at: string | null;
          finished_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          event_date: string;
          event_time: string;
          entry_fee?: number;
          max_players?: number;
          prize?: string | null;
          status?: Database["public"]["Tables"]["tournaments"]["Row"]["status"];
        };
        Update: Partial<Database["public"]["Tables"]["tournaments"]["Row"]>;
      };
      tournament_participants: {
        Row: {
          id: string;
          tournament_id: string;
          player_id: string;
          team_name: string;
          group_key: "A" | "B" | null;
          seed: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          tournament_id: string;
          player_id: string;
          team_name: string;
          group_key?: "A" | "B" | null;
          seed?: number | null;
        };
        Update: Partial<
          Database["public"]["Tables"]["tournament_participants"]["Row"]
        >;
      };
      matches: {
        Row: {
          id: string;
          tournament_id: string;
          stage:
            | "group_round_1"
            | "group_quarter"
            | "group_final"
            | "grand_final";
          group_key: "A" | "B" | null;
          round_label: string | null;
          leg: number;
          home_participant_id: string | null;
          away_participant_id: string | null;
          home_goals: number | null;
          away_goals: number | null;
          home_penalties: number | null;
          away_penalties: number | null;
          status: "scheduled" | "completed";
          decided_by_penalties: boolean;
          sort_order: number;
          played_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tournament_id: string;
          stage: Database["public"]["Tables"]["matches"]["Row"]["stage"];
          group_key?: "A" | "B" | null;
          round_label?: string | null;
          leg?: number;
          home_participant_id?: string | null;
          away_participant_id?: string | null;
          sort_order?: number;
        };
        Update: Partial<Database["public"]["Tables"]["matches"]["Row"]>;
      };
      player_stats: {
        Row: {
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
        };
        Insert: {
          player_id: string;
          tournaments_played?: number;
          matches_played?: number;
          wins?: number;
          losses?: number;
          goals_for?: number;
          goals_against?: number;
          titles?: number;
          runner_ups?: number;
          points?: number;
        };
        Update: Partial<Database["public"]["Tables"]["player_stats"]["Row"]>;
      };
      profiles: {
        Row: {
          id: string;
          email: string | null;
          display_name: string | null;
          role: "admin";
          created_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          display_name?: string | null;
          role?: "admin";
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Row"]>;
      };
    };
  };
}
