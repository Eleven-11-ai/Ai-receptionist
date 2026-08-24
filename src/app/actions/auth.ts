"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  onboardingPayloadSchema,
  type OnboardingPayload,
} from "@/lib/validations/onboarding";
import { INTEGRATION_CATALOG } from "@/lib/constants/app";
import { createRetellProvider } from "@/lib/services/retell";

export type ActionResult = {
  ok: boolean;
  error?: string;
  businessId?: string;
};

export async function signUpAction(formData: FormData): Promise<ActionResult> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const fullName = String(formData.get("fullName") ?? "");

  if (!email || password.length < 8) {
    return { ok: false, error: "Valid email and password (8+ chars) required." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
    },
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  redirect("/onboarding");
}

export async function signInAction(formData: FormData): Promise<ActionResult> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { ok: false, error: error.message };
  }

  redirect("/dashboard");
}

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function completeOnboardingAction(
  payload: OnboardingPayload,
): Promise<ActionResult> {
  const parsed = onboardingPayloadSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid data",
    };
  }

  const data = parsed.data;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "You must be signed in." };
  }

  const { data: existingMembership } = await supabase
    .from("business_memberships")
    .select("business_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (existingMembership) {
    return { ok: false, error: "Business already set up for this account." };
  }

  const { data: business, error: businessError } = await supabase
    .from("businesses")
    .insert({
      name: data.basics.name,
      business_type: data.basics.businessType,
      phone: data.basics.phone,
      address: data.basics.address,
      timezone: data.basics.timezone,
      onboarding_completed: true,
    })
    .select("*")
    .single();

  if (businessError || !business) {
    return {
      ok: false,
      error: businessError?.message ?? "Failed to create business",
    };
  }

  const businessId = business.id;

  const { error: membershipError } = await supabase
    .from("business_memberships")
    .insert({
      business_id: businessId,
      user_id: user.id,
      role: "owner",
    });

  if (membershipError) {
    return { ok: false, error: membershipError.message };
  }

  const { error: receptionistError } = await supabase
    .from("receptionist_settings")
    .insert({
      business_id: businessId,
      name: data.receptionistName,
      greeting: data.greeting,
      languages: data.languages,
      status: "inactive",
      phone_status: "not_configured",
      can_answer_questions: data.capabilities.can_answer_questions,
      can_handle_reservations: data.capabilities.can_handle_reservations,
      can_handle_appointments: data.capabilities.can_handle_appointments,
      can_take_messages: data.capabilities.can_take_messages,
      can_transfer_calls: data.capabilities.can_transfer_calls,
      can_handle_after_hours: data.capabilities.can_handle_after_hours,
      can_handle_large_parties: data.capabilities.can_handle_large_parties,
      human_transfer_number:
        data.capabilities.human_transfer_number || data.basics.phone,
    });

  if (receptionistError) {
    return { ok: false, error: receptionistError.message };
  }

  const hoursRows = data.hours.map((h) => ({
    business_id: businessId,
    day_of_week: h.day_of_week,
    is_open: h.is_open,
    open_time: h.is_open ? h.open_time : null,
    close_time: h.is_open ? h.close_time : null,
  }));

  const { error: hoursError } = await supabase
    .from("business_hours")
    .insert(hoursRows);

  if (hoursError) {
    return { ok: false, error: hoursError.message };
  }

  if (
    (data.knowledge.mode === "website" ||
      data.knowledge.mode === "combination") &&
    data.knowledge.websiteUrl
  ) {
    await supabase.from("knowledge_sources").insert({
      business_id: businessId,
      source_type: "website",
      title: "Business website",
      url: data.knowledge.websiteUrl,
      status: "pending",
    });
  }

  if (
    (data.knowledge.mode === "manual" ||
      data.knowledge.mode === "combination") &&
    data.knowledge.manualInfo?.trim()
  ) {
    await supabase.from("knowledge_sources").insert({
      business_id: businessId,
      source_type: "manual",
      title: "Manual business information",
      content: data.knowledge.manualInfo.trim(),
      status: "ready",
    });
  }

  await supabase.from("integrations").insert(
    INTEGRATION_CATALOG.map((item) => ({
      business_id: businessId,
      provider: item.provider,
      status: item.defaultStatus,
    })),
  );

  await supabase.from("subscription_accounts").insert({
    business_id: businessId,
    plan: "starter",
    status: "trialing",
  });

  // Prepare per-business Retell mapping only — no API call in Phase 1
  const retell = createRetellProvider();
  await retell.provisionAgent({
    businessId,
    businessName: data.basics.name,
    greeting: data.greeting,
    voice: "warm_professional",
    languages: data.languages,
    transferNumber:
      data.capabilities.human_transfer_number || data.basics.phone,
  });

  await supabase.from("retell_agents").insert({
    business_id: businessId,
    retell_agent_id: null,
    retell_phone_number: null,
    sync_status: "pending",
  });

  redirect("/dashboard");
}
