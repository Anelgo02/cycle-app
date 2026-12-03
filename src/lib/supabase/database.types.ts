import type { CyclePhase, SharingVisibility } from '@/domain/cycle/types';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string;
          default_cycle_length: number;
          default_period_length: number;
          default_visibility: SharingVisibility;
          community_opt_in: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name?: string;
          default_cycle_length?: number;
          default_period_length?: number;
          default_visibility?: SharingVisibility;
          community_opt_in?: boolean;
        };
        Update: {
          display_name?: string;
          default_cycle_length?: number;
          default_period_length?: number;
          default_visibility?: SharingVisibility;
          community_opt_in?: boolean;
        };
      };
      cycle_logs: {
        Row: {
          id: string;
          user_id: string;
          period_start_date: string;
          period_end_date: string | null;
          cycle_length_override: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          period_start_date: string;
          period_end_date?: string | null;
          cycle_length_override?: number | null;
        };
        Update: {
          period_start_date?: string;
          period_end_date?: string | null;
          cycle_length_override?: number | null;
        };
      };
    };
    Enums: {
      cycle_phase: CyclePhase;
      sharing_visibility: SharingVisibility;
    };
  };
}
