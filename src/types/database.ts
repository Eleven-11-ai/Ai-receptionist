export type BusinessType =
  | "restaurant"
  | "cafe_boba"
  | "salon_barber"
  | "retail"
  | "auto_shop"
  | "home_services"
  | "other";

export type MembershipRole = "owner" | "admin" | "member";

export type ReceptionistStatus = "active" | "inactive" | "suspended";

export type KnowledgeSourceType = "website" | "file" | "manual" | "combination";

export type KnowledgeStatus = "pending" | "processing" | "ready" | "failed";

export type IntegrationProvider = "retell" | "calcom" | "opentable" | "other";

export type IntegrationStatus =
  | "connected"
  | "not_connected"
  | "available"
  | "coming_soon";

export type SubscriptionStatus =
  | "trialing"
  | "active"
  | "past_due"
  | "cancelled"
  | "incomplete"
  | "unpaid";

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Business {
  id: string;
  name: string;
  business_type: BusinessType;
  phone: string | null;
  address: string | null;
  timezone: string;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface BusinessMembership {
  id: string;
  business_id: string;
  user_id: string;
  role: MembershipRole;
  created_at: string;
}

export interface ReceptionistSettings {
  id: string;
  business_id: string;
  name: string;
  greeting: string;
  voice: string;
  languages: string[];
  status: ReceptionistStatus;
  can_answer_questions: boolean;
  can_handle_reservations: boolean;
  can_handle_appointments: boolean;
  can_take_messages: boolean;
  can_transfer_calls: boolean;
  can_handle_after_hours: boolean;
  can_handle_large_parties: boolean;
  human_transfer_number: string | null;
  transfer_rules: Record<string, unknown>;
  after_hours_behavior: string;
  escalation_behavior: string;
  phone_status: string;
  created_at: string;
  updated_at: string;
}

export interface BusinessHours {
  id: string;
  business_id: string;
  day_of_week: number;
  is_open: boolean;
  open_time: string | null;
  close_time: string | null;
  created_at: string;
  updated_at: string;
}

export interface KnowledgeSource {
  id: string;
  business_id: string;
  source_type: KnowledgeSourceType;
  title: string;
  content: string | null;
  url: string | null;
  file_path: string | null;
  file_name: string | null;
  mime_type: string | null;
  status: KnowledgeStatus;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Integration {
  id: string;
  business_id: string;
  provider: IntegrationProvider;
  status: IntegrationStatus;
  external_account_id: string | null;
  config: Record<string, unknown>;
  connected_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SubscriptionAccount {
  id: string;
  business_id: string;
  plan: string;
  status: SubscriptionStatus;
  billing_customer_id: string | null;
  subscription_id: string | null;
  current_period_start: string | null;
  current_period_end: string | null;
  cancelled_at: string | null;
  grace_period_ends_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CallRecord {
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
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Customer {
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
}

export interface TenantContext {
  userId: string;
  email: string | null;
  profile: Profile | null;
  business: Business | null;
  membership: BusinessMembership | null;
  receptionist: ReceptionistSettings | null;
}

/** Friendly labels — never expose Retell/LLM IDs in UI copy */
export function receptionistStatusLabel(status: ReceptionistStatus): string {
  switch (status) {
    case "active":
      return "Active";
    case "suspended":
      return "Suspended";
    default:
      return "Inactive";
  }
}

export function phoneStatusLabel(phoneStatus: string): string {
  switch (phoneStatus) {
    case "active":
      return "Phone active";
    case "provisioning":
      return "Phone provisioning";
    default:
      return "Phone not configured";
  }
}
