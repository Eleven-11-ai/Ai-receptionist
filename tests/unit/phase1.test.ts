import { describe, expect, it } from "vitest";
import {
  receptionistStatusForSubscription,
  shouldSuspendReceptionist,
} from "@/lib/services/subscriptions";
import { onboardingPayloadSchema } from "@/lib/validations/onboarding";
import { formatPhoneDisplay, titleCase } from "@/lib/utils/cn";
import { createRetellProvider } from "@/lib/services/retell";
import { resolveReservationProvider } from "@/lib/services/reservations";

describe("subscription lifecycle", () => {
  it("keeps receptionist active during trial/active", () => {
    expect(shouldSuspendReceptionist("active", null)).toBe(false);
    expect(shouldSuspendReceptionist("trialing", null)).toBe(false);
    expect(receptionistStatusForSubscription("active", null)).toBe("active");
  });

  it("suspends after grace period for past_due/cancelled", () => {
    const past = new Date(Date.now() - 60_000).toISOString();
    const future = new Date(Date.now() + 60_000).toISOString();

    expect(shouldSuspendReceptionist("past_due", future)).toBe(false);
    expect(shouldSuspendReceptionist("past_due", past)).toBe(true);
    expect(shouldSuspendReceptionist("cancelled", past)).toBe(true);
    expect(receptionistStatusForSubscription("cancelled", past)).toBe(
      "suspended",
    );
  });
});

describe("onboarding validation", () => {
  it("accepts a complete Phase 1 payload", () => {
    const result = onboardingPayloadSchema.safeParse({
      basics: {
        name: "Sonoma Grill",
        businessType: "restaurant",
        phone: "7075550100",
        address: "123 Main St",
        timezone: "America/Los_Angeles",
      },
      knowledge: { mode: "manual", manualInfo: "Farm to table" },
      hours: Array.from({ length: 7 }, (_, day_of_week) => ({
        day_of_week,
        is_open: day_of_week !== 0,
        open_time: "09:00",
        close_time: "21:00",
      })),
      languages: ["en", "es"],
      capabilities: {
        can_answer_questions: true,
        can_handle_reservations: true,
        can_handle_appointments: false,
        can_take_messages: true,
        can_transfer_calls: true,
        can_handle_after_hours: true,
        can_handle_large_parties: true,
        human_transfer_number: "7075550199",
      },
      receptionistName: "AI Receptionist",
      greeting: "Thanks for calling Sonoma Grill.",
    });

    expect(result.success).toBe(true);
  });

  it("rejects empty languages", () => {
    const result = onboardingPayloadSchema.safeParse({
      basics: {
        name: "Shop",
        businessType: "retail",
        phone: "5550100",
        address: "1 St",
        timezone: "UTC",
      },
      knowledge: { mode: "website", websiteUrl: "" },
      hours: Array.from({ length: 7 }, (_, day_of_week) => ({
        day_of_week,
        is_open: true,
        open_time: "09:00",
        close_time: "17:00",
      })),
      languages: [],
      capabilities: {
        can_answer_questions: true,
        can_handle_reservations: false,
        can_handle_appointments: false,
        can_take_messages: true,
        can_transfer_calls: false,
        can_handle_after_hours: false,
        can_handle_large_parties: false,
      },
      receptionistName: "AI Receptionist",
      greeting: "Hello",
    });

    expect(result.success).toBe(false);
  });
});

describe("utils", () => {
  it("formats US phone numbers", () => {
    expect(formatPhoneDisplay("7075550100")).toBe("(707) 555-0100");
    expect(formatPhoneDisplay(null)).toBe("—");
  });

  it("title-cases enum-like values", () => {
    expect(titleCase("not_connected")).toBe("Not Connected");
  });
});

describe("service stubs", () => {
  it("provisions a pending Retell mapping without API IDs", async () => {
    const provider = createRetellProvider();
    const mapping = await provider.provisionAgent({
      businessId: "biz_1",
      businessName: "Boba Shop",
      greeting: "Hello",
      voice: "warm_professional",
      languages: ["en"],
    });

    expect(mapping.businessId).toBe("biz_1");
    expect(mapping.retellAgentId).toBeNull();
    expect(mapping.syncStatus).toBe("pending");
  });

  it("reservation provider is not configured in Phase 1", async () => {
    const provider = resolveReservationProvider();
    await expect(
      provider.checkAvailability({
        businessId: "biz_1",
        partySize: 2,
        startsAt: new Date().toISOString(),
      }),
    ).rejects.toThrow(/Phase 2/);
  });
});
