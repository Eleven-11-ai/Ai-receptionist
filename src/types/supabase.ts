/**
 * Database types for Supabase client.
 * Keep aligned with supabase/migrations/* Phase 1 schema.
 */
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
      profiles: {
        Row: {
          id: string;
          email: string | null;
          full_name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
         Relationships: [];
      };
      businesses: {
        Row: {
          id: string;
          name: string;
          business_type:
            | "restaurant"
            | "cafe_boba"
            | "salon_barber"
            | "retail"
            | "auto_shop"
            | "home_services"
            | "other";
          phone: string | null;
          address: string | null;
          timezone: string;
          onboarding_completed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          business_type?: Database["public"]["Tables"]["businesses"]["Row"]["business_type"];
          phone?: string | null;
          address?: string | null;
          timezone?: string;
          onboarding_completed?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["businesses"]["Insert"]>;
         Relationships: [];
      };
      business_memberships: {
        Row: {
          id: string;
          business_id: string;
          user_id: string;
          role: "owner" | "admin" | "member";
          created_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          user_id: string;
          role?: "owner" | "admin" | "member";
        };
        Update: Partial<
          Database["public"]["Tables"]["business_memberships"]["Insert"]
        >;
         Relationships: [];
      };
      receptionist_settings: {
        Row: {
          id: string;
          business_id: string;
          name: string;
          greeting: string;
          voice: string;
          languages: string[];
          status: "active" | "inactive" | "suspended";
          can_answer_questions: boolean;
          can_handle_reservations: boolean;
          can_handle_appointments: boolean;
          can_take_messages: boolean;
          can_transfer_calls: boolean;
          can_handle_after_hours: boolean;
          can_handle_large_parties: boolean;
          human_transfer_number: string | null;
          transfer_rules: Json;
          after_hours_behavior: string;
          escalation_behavior: string;
          phone_status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          business_id: string;
          name?: string;
          greeting?: string;
          voice?: string;
          languages?: string[];
          status?: "active" | "inactive" | "suspended";
          can_answer_questions?: boolean;
          can_handle_reservations?: boolean;
          can_handle_appointments?: boolean;
          can_take_messages?: boolean;
          can_transfer_calls?: boolean;
          can_handle_after_hours?: boolean;
          can_handle_large_parties?: boolean;
          human_transfer_number?: string | null;
          transfer_rules?: Json;
          after_hours_behavior?: string;
          escalation_behavior?: string;
          phone_status?: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["receptionist_settings"]["Insert"]
        >;
         Relationships: [];
      };
      business_hours: {
        Row: {
          id: string;
          business_id: string;
          day_of_week: number;
          is_open: boolean;
          open_time: string | null;
          close_time: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          business_id: string;
          day_of_week: number;
          is_open?: boolean;
          open_time?: string | null;
          close_time?: string | null;
        };
        Update: Partial<
          Database["public"]["Tables"]["business_hours"]["Insert"]
        >;
         Relationships: [];
      };
      knowledge_sources: {
        Row: {
          id: string;
          business_id: string;
          source_type: "website" | "file" | "manual" | "combination";
          title: string;
          content: string | null;
          url: string | null;
          file_path: string | null;
          file_name: string | null;
          mime_type: string | null;
          status: "pending" | "processing" | "ready" | "failed";
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          business_id: string;
          source_type: "website" | "file" | "manual" | "combination";
          title: string;
          content?: string | null;
          url?: string | null;
          file_path?: string | null;
          file_name?: string | null;
          mime_type?: string | null;
          status?: "pending" | "processing" | "ready" | "failed";
          metadata?: Json;
        };
        Update: Partial<
          Database["public"]["Tables"]["knowledge_sources"]["Insert"]
        >;
         Relationships: [];
      };
      integrations: {
        Row: {
          id: string;
          business_id: string;
          provider: "retell" | "calcom" | "opentable" | "other";
          status:
            | "connected"
            | "not_connected"
            | "available"
            | "coming_soon";
          external_account_id: string | null;
          config: Json;
          connected_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          business_id: string;
          provider: "retell" | "calcom" | "opentable" | "other";
          status?:
            | "connected"
            | "not_connected"
            | "available"
            | "coming_soon";
          external_account_id?: string | null;
          config?: Json;
          connected_at?: string | null;
        };
        Update: Partial<
          Database["public"]["Tables"]["integrations"]["Insert"]
        >;
         Relationships: [];
      };
      subscription_accounts: {
        Row: {
          id: string;
          business_id: string;
          plan: string;
          status:
            | "trialing"
            | "active"
            | "past_due"
            | "cancelled"
            | "incomplete"
            | "unpaid";
          billing_customer_id: string | null;
          subscription_id: string | null;
          current_period_start: string | null;
          current_period_end: string | null;
          cancelled_at: string | null;
          grace_period_ends_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          business_id: string;
          plan?: string;
          status?: Database["public"]["Tables"]["subscription_accounts"]["Row"]["status"];
          billing_customer_id?: string | null;
          subscription_id?: string | null;
          current_period_start?: string | null;
          current_period_end?: string | null;
          cancelled_at?: string | null;
          grace_period_ends_at?: string | null;
        };
        Update: Partial<
          Database["public"]["Tables"]["subscription_accounts"]["Insert"]
        >;
         Relationships: [];
      };
      calls: {
        Row: {
          id: string;
          business_id: string;
          caller_name: string | null;
          caller_phone: string | null;
          started_at: string;
          ended_at: string | null;
          duration_seconds: number | null;
          direction: "inbound" | "outbound";
          outcome: string | null;
          transfer_status: string | null;
          summary: string | null;
          transcript: string | null;
          recording_ref: string | null;
          external_call_id: string | null;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          business_id: string;
          caller_name?: string | null;
          caller_phone?: string | null;
          started_at?: string;
          ended_at?: string | null;
          duration_seconds?: number | null;
          direction?: "inbound" | "outbound";
          outcome?: string | null;
          transfer_status?: string | null;
          summary?: string | null;
          transcript?: string | null;
          recording_ref?: string | null;
          external_call_id?: string | null;
          metadata?: Json;
        };
        Update: Partial<Database["public"]["Tables"]["calls"]["Insert"]>;
         Relationships: [];
      };
      customers: {
        Row: {
          id: string;
          business_id: string;
          name: string | null;
          phone: string | null;
          email: string | null;
          notes: string | null;
          last_interaction_at: string | null;
          interaction_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          business_id: string;
          name?: string | null;
          phone?: string | null;
          email?: string | null;
          notes?: string | null;
          last_interaction_at?: string | null;
          interaction_count?: number;
        };
        Update: Partial<Database["public"]["Tables"]["customers"]["Insert"]>;
         Relationships: [];
      };
      retell_agents: {
        Row: {
          id: string;
          business_id: string;
          retell_agent_id: string | null;
          retell_phone_number: string | null;
          sync_status: string;
          last_synced_at: string | null;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          business_id: string;
          retell_agent_id?: string | null;
          retell_phone_number?: string | null;
          sync_status?: string;
          last_synced_at?: string | null;
          metadata?: Json;
        };
        Update: Partial<
          Database["public"]["Tables"]["retell_agents"]["Insert"]
        >;
         Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_business_member: {
        Args: { target_business_id: string };
        Returns: boolean;
      };
      user_business_ids: {
        Args: Record<string, never>;
        Returns: string[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
