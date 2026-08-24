import { createClient } from "@/lib/supabase/server";
import type {
  Business,
  BusinessMembership,
  Profile,
  ReceptionistSettings,
  TenantContext,
} from "@/types/database";

export async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { supabase, user: null };
  }

  return { supabase, user };
}

export async function getTenantContext(): Promise<TenantContext | null> {
  const { supabase, user } = await requireUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const { data: membership } = await supabase
    .from("business_memberships")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  let business: Business | null = null;
  let receptionist: ReceptionistSettings | null = null;

  if (membership) {
    const { data: businessRow } = await supabase
      .from("businesses")
      .select("*")
      .eq("id", membership.business_id)
      .maybeSingle();
    business = (businessRow as Business | null) ?? null;

    const { data: receptionistRow } = await supabase
      .from("receptionist_settings")
      .select("*")
      .eq("business_id", membership.business_id)
      .maybeSingle();
    receptionist = (receptionistRow as ReceptionistSettings | null) ?? null;
  }

  return {
    userId: user.id,
    email: user.email ?? profile?.email ?? null,
    profile: (profile as Profile | null) ?? null,
    business,
    membership: (membership as BusinessMembership | null) ?? null,
    receptionist,
  };
}

export async function requireBusinessContext() {
  const tenant = await getTenantContext();
  if (!tenant?.userId) {
    throw new Error("Unauthorized");
  }
  if (!tenant.business) {
    throw new Error("Business not found");
  }
  return tenant;
}
