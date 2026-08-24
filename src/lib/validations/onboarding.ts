import { z } from "zod";
import { BUSINESS_TYPES, SUPPORTED_LANGUAGES } from "@/lib/constants/app";

const businessTypeValues = BUSINESS_TYPES.map((t) => t.value) as [
  (typeof BUSINESS_TYPES)[number]["value"],
  ...(typeof BUSINESS_TYPES)[number]["value"][],
];

const languageCodes = SUPPORTED_LANGUAGES.map((l) => l.code) as [
  (typeof SUPPORTED_LANGUAGES)[number]["code"],
  ...(typeof SUPPORTED_LANGUAGES)[number]["code"][],
];

export const authSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  fullName: z.string().min(1, "Name is required").optional(),
});

export const businessBasicsSchema = z.object({
  name: z.string().min(1, "Business name is required"),
  businessType: z.enum(businessTypeValues),
  phone: z.string().min(7, "Phone number is required"),
  address: z.string().min(3, "Address is required"),
  timezone: z.string().min(1, "Timezone is required"),
});

export const knowledgePreferenceSchema = z.object({
  mode: z.enum(["website", "upload", "manual", "combination"]),
  websiteUrl: z.string().url().optional().or(z.literal("")),
  manualInfo: z.string().optional(),
});

export const hoursDaySchema = z.object({
  day_of_week: z.number().int().min(0).max(6),
  is_open: z.boolean(),
  open_time: z.string().nullable(),
  close_time: z.string().nullable(),
});

export const languagesSchema = z
  .array(z.enum(languageCodes))
  .min(1, "Select at least one language");

export const capabilitiesSchema = z.object({
  can_answer_questions: z.boolean(),
  can_handle_reservations: z.boolean(),
  can_handle_appointments: z.boolean(),
  can_take_messages: z.boolean(),
  can_transfer_calls: z.boolean(),
  can_handle_after_hours: z.boolean(),
  can_handle_large_parties: z.boolean(),
  human_transfer_number: z.string().optional(),
});

export const onboardingPayloadSchema = z.object({
  basics: businessBasicsSchema,
  knowledge: knowledgePreferenceSchema,
  hours: z.array(hoursDaySchema).length(7),
  languages: languagesSchema,
  capabilities: capabilitiesSchema,
  receptionistName: z.string().min(1).default("AI Receptionist"),
  greeting: z.string().min(1),
});

export type OnboardingPayload = z.infer<typeof onboardingPayloadSchema>;
