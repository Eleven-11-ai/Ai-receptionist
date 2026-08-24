export const APP_NAME = "Deskline";
export const APP_TAGLINE = "AI receptionist for local businesses";

export const BUSINESS_TYPES = [
  { value: "restaurant", label: "Restaurant" },
  { value: "cafe_boba", label: "Cafe / Boba" },
  { value: "salon_barber", label: "Salon / Barber" },
  { value: "retail", label: "Retail" },
  { value: "auto_shop", label: "Auto Shop" },
  { value: "home_services", label: "Home Services" },
  { value: "other", label: "Other Local Business" },
] as const;

export type BusinessTypeValue = (typeof BUSINESS_TYPES)[number]["value"];

export const SUPPORTED_LANGUAGES = [
  { code: "en", label: "English" },
  { code: "es", label: "Spanish" },
  { code: "ne", label: "Nepali" },
  { code: "hi", label: "Hindi" },
] as const;

export type LanguageCode = (typeof SUPPORTED_LANGUAGES)[number]["code"];

export const WEEKDAYS = [
  { day: 0, label: "Sunday" },
  { day: 1, label: "Monday" },
  { day: 2, label: "Tuesday" },
  { day: 3, label: "Wednesday" },
  { day: 4, label: "Thursday" },
  { day: 5, label: "Friday" },
  { day: 6, label: "Saturday" },
] as const;

export const DEFAULT_HOURS = WEEKDAYS.map((d) => ({
  day_of_week: d.day,
  is_open: d.day !== 0,
  open_time: "09:00",
  close_time: "17:00",
}));

export const VOICE_OPTIONS = [
  { value: "warm_professional", label: "Warm Professional" },
  { value: "friendly_casual", label: "Friendly Casual" },
  { value: "clear_concise", label: "Clear & Concise" },
] as const;

export const PRIMARY_NAV = [
  { href: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
  { href: "/ai-receptionist", label: "AI Receptionist", icon: "Bot" },
  { href: "/calls", label: "Calls", icon: "Phone" },
  { href: "/customers", label: "Customers", icon: "Users" },
  { href: "/knowledge", label: "Knowledge", icon: "BookOpen" },
  { href: "/integrations", label: "Integrations", icon: "Puzzle" },
  { href: "/settings", label: "Settings", icon: "Settings" },
] as const;

export const INTEGRATION_CATALOG = [
  {
    provider: "retell",
    name: "Voice AI",
    description: "Powers phone answering for your AI receptionist.",
    defaultStatus: "not_connected" as const,
  },
  {
    provider: "calcom",
    name: "Cal.com",
    description: "Sync appointment availability when you are ready.",
    defaultStatus: "not_connected" as const,
  },
  {
    provider: "opentable",
    name: "OpenTable",
    description: "Optional restaurant reservation sync — coming soon.",
    defaultStatus: "coming_soon" as const,
  },
  {
    provider: "other",
    name: "More integrations",
    description: "Additional tools will appear here over time.",
    defaultStatus: "coming_soon" as const,
  },
] as const;

export const TIMEZONES = [
  "America/Los_Angeles",
  "America/Denver",
  "America/Chicago",
  "America/New_York",
  "America/Phoenix",
  "Pacific/Honolulu",
  "Asia/Kathmandu",
  "Asia/Kolkata",
  "Europe/London",
  "UTC",
] as const;
