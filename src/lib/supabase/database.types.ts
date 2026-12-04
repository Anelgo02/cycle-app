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
          privacy_policy_version: string;
          health_data_consent_at: string | null;
          onboarding_completed_at: string | null;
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
          privacy_policy_version?: string;
          health_data_consent_at?: string | null;
          onboarding_completed_at?: string | null;
        };
        Update: {
          display_name?: string;
          default_cycle_length?: number;
          default_period_length?: number;
          default_visibility?: SharingVisibility;
          community_opt_in?: boolean;
          privacy_policy_version?: string;
          health_data_consent_at?: string | null;
          onboarding_completed_at?: string | null;
        };
        Relationships: [];
      };
      cycle_logs: {
        Row: {
          id: string;
          user_id: string;
          period_start_date: string;
          period_end_date: string | null;
          cycle_length_override: number | null;
          flow_intensity: string | null;
          notes: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          period_start_date: string;
          period_end_date?: string | null;
          cycle_length_override?: number | null;
          flow_intensity?: string | null;
          notes?: string;
        };
        Update: {
          period_start_date?: string;
          period_end_date?: string | null;
          cycle_length_override?: number | null;
          flow_intensity?: string | null;
          notes?: string;
        };
        Relationships: [];
      },
      diary_entries: {
        Row: {
          id: string;
          user_id: string;
          entry_date: string;
          mood?: string;
          symptoms: string[];
          content: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          entry_date: string;
          mood?: string;
          symptoms?: string[];
          content?: string;
        };
        Update: {
          entry_date?: string;
          mood?: string;
          symptoms?: string[];
          content?: string;
        };
        Relationships: [];
      },
    };
    Views: Record<string, never>;
    Functions: {
      reset_my_privacy_to_private: {
        Args: Record<string, never>;
        Returns: Database['public']['Tables']['profiles']['Row'];
      };
    };
    Enums: {
      cycle_phase: CyclePhase;
      sharing_visibility: SharingVisibility;
    };
  };
}
