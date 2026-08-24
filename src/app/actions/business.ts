"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireBusinessContext } from "@/lib/tenant";
export type ActionResult = {
  ok: boolean;
  error?: string;
};

export async function updateBusinessSettingsAction(
  formData: FormData,
): Promise<void> {
  const tenant = await requireBusinessContext();
  const supabase = await createClient();

  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const timezone = String(formData.get("timezone") ?? "").trim();
  const businessType = String(formData.get("business_type") ?? "").trim();

  if (!name) {
    return;
  }

  const { error } = await supabase
    .from("businesses")
    .update({
      name,
      phone,
      address,
      timezone,
      business_type: businessType as never,
    })
    .eq("id", tenant.business!.id);

  if (error) {
    return;
  }

  revalidatePath("/settings");
  revalidatePath("/dashboard");
}

export async function updateReceptionistAction(
  formData: FormData,
): Promise<void> {
  const tenant = await requireBusinessContext();
  const supabase = await createClient();

  const languages = formData.getAll("languages").map(String);
  const status = String(formData.get("status") ?? "inactive");

  const { error } = await supabase
    .from("receptionist_settings")
    .update({
      name: String(formData.get("name") ?? "AI Receptionist"),
      greeting: String(formData.get("greeting") ?? ""),
      voice: String(formData.get("voice") ?? "warm_professional"),
      languages: languages.length ? languages : ["en"],
      status: status === "active" ? "active" : "inactive",
      human_transfer_number:
        String(formData.get("human_transfer_number") ?? "") || null,
      after_hours_behavior: String(
        formData.get("after_hours_behavior") ?? "take_message",
      ),
      escalation_behavior: String(
        formData.get("escalation_behavior") ?? "notify_staff",
      ),
      can_answer_questions: formData.get("can_answer_questions") === "on",
      can_handle_reservations: formData.get("can_handle_reservations") === "on",
      can_handle_appointments: formData.get("can_handle_appointments") === "on",
      can_take_messages: formData.get("can_take_messages") === "on",
      can_transfer_calls: formData.get("can_transfer_calls") === "on",
      can_handle_after_hours: formData.get("can_handle_after_hours") === "on",
      can_handle_large_parties:
        formData.get("can_handle_large_parties") === "on",
    })
    .eq("business_id", tenant.business!.id);

  if (error) {
    return;
  }

  revalidatePath("/ai-receptionist");
  revalidatePath("/dashboard");
}

export async function updateBusinessHoursAction(
  hours: Array<{
    day_of_week: number;
    is_open: boolean;
    open_time: string | null;
    close_time: string | null;
  }>,
): Promise<ActionResult> {
  const tenant = await requireBusinessContext();
  const supabase = await createClient();
  const businessId = tenant.business!.id;

  for (const day of hours) {
    const { error } = await supabase.from("business_hours").upsert(
      {
        business_id: businessId,
        day_of_week: day.day_of_week,
        is_open: day.is_open,
        open_time: day.is_open ? day.open_time : null,
        close_time: day.is_open ? day.close_time : null,
      },
      { onConflict: "business_id,day_of_week" },
    );

    if (error) {
      return { ok: false, error: error.message };
    }
  }

  revalidatePath("/settings");
  return { ok: true };
}

export async function addKnowledgeSourceAction(
  formData: FormData,
): Promise<void> {
  const tenant = await requireBusinessContext();
  const supabase = await createClient();

  const sourceType = String(formData.get("source_type") ?? "manual");
  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const url = String(formData.get("url") ?? "").trim();

  if (!title) {
    return;
  }

  const { error } = await supabase.from("knowledge_sources").insert({
    business_id: tenant.business!.id,
    source_type: sourceType as "website" | "file" | "manual" | "combination",
    title,
    content: content || null,
    url: url || null,
    status: sourceType === "manual" ? "ready" : "pending",
  });

  if (error) {
    return;
  }

  revalidatePath("/knowledge");
}

export async function addCustomerAction(formData: FormData): Promise<void> {
  const tenant = await requireBusinessContext();
  const supabase = await createClient();

  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();

  if (!name && !phone) {
    return;
  }

  const { error } = await supabase.from("customers").insert({
    business_id: tenant.business!.id,
    name: name || null,
    phone: phone || null,
    notes: notes || null,
    interaction_count: 0,
  });

  if (error) {
    return;
  }

  revalidatePath("/customers");
}
