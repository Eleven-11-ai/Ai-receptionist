"use client";

import { useMemo, useState, useTransition } from "react";
import {
  BUSINESS_TYPES,
  DEFAULT_HOURS,
  SUPPORTED_LANGUAGES,
  TIMEZONES,
  WEEKDAYS,
} from "@/lib/constants/app";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { completeOnboardingAction } from "@/app/actions/auth";
import type { OnboardingPayload } from "@/lib/validations/onboarding";
import { cn } from "@/lib/utils/cn";

const STEPS = [
  "Business",
  "Knowledge",
  "Hours",
  "Languages",
  "Capabilities",
  "Review",
] as const;

type KnowledgeMode = OnboardingPayload["knowledge"]["mode"];

export function OnboardingWizard() {
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | undefined>();
  const [pending, startTransition] = useTransition();

  const [basics, setBasics] = useState({
    name: "",
    businessType: "restaurant" as OnboardingPayload["basics"]["businessType"],
    phone: "",
    address: "",
    timezone: "America/Los_Angeles",
  });

  const [knowledge, setKnowledge] = useState({
    mode: "manual" as KnowledgeMode,
    websiteUrl: "",
    manualInfo: "",
  });

  const [hours, setHours] = useState(
    DEFAULT_HOURS.map((h) => ({
      day_of_week: h.day_of_week,
      is_open: h.is_open,
      open_time: h.open_time,
      close_time: h.close_time,
    })),
  );

  const [languages, setLanguages] = useState<string[]>(["en"]);

  const [capabilities, setCapabilities] = useState({
    can_answer_questions: true,
    can_handle_reservations: false,
    can_handle_appointments: false,
    can_take_messages: true,
    can_transfer_calls: true,
    can_handle_after_hours: true,
    can_handle_large_parties: false,
    human_transfer_number: "",
  });

  const greeting = useMemo(() => {
    const name = basics.name.trim() || "our business";
    return `Thank you for calling ${name}. How can I help you today?`;
  }, [basics.name]);

  function toggleLanguage(code: string) {
    setLanguages((prev) =>
      prev.includes(code)
        ? prev.filter((c) => c !== code)
        : [...prev, code],
    );
  }

  function next() {
    setError(undefined);
    if (step === 0) {
      if (!basics.name || !basics.phone || !basics.address) {
        setError("Please fill in business name, phone, and address.");
        return;
      }
    }
    if (step === 3 && languages.length === 0) {
      setError("Select at least one language.");
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function finish() {
    setError(undefined);
    const payload: OnboardingPayload = {
      basics: {
        name: basics.name,
        businessType: basics.businessType,
        phone: basics.phone,
        address: basics.address,
        timezone: basics.timezone,
      },
      knowledge,
      hours,
      languages: languages as OnboardingPayload["languages"],
      capabilities,
      receptionistName: "AI Receptionist",
      greeting,
    };

    startTransition(async () => {
      const result = await completeOnboardingAction(payload);
      if (result && !result.ok) {
        setError(result.error);
      }
    });
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="mb-8">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--accent)]">
          Setup
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl tracking-tight text-[var(--ink)]">
          Set up your AI receptionist
        </h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">
          Six quick steps. You can refine everything later.
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {STEPS.map((label, index) => (
          <div
            key={label}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-medium",
              index === step
                ? "bg-[var(--accent)] text-white"
                : index < step
                  ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "bg-white text-[var(--ink-muted)] ring-1 ring-[var(--border)]",
            )}
          >
            {index + 1}. {label}
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-white p-6 shadow-sm">
        {step === 0 ? (
          <div className="space-y-4">
            <h2 className="text-base font-semibold">Business basics</h2>
            <div>
              <Label htmlFor="name">Business name</Label>
              <Input
                id="name"
                value={basics.name}
                onChange={(e) =>
                  setBasics((b) => ({ ...b, name: e.target.value }))
                }
              />
            </div>
            <div>
              <Label htmlFor="type">Business type</Label>
              <Select
                id="type"
                value={basics.businessType}
                onChange={(e) =>
                  setBasics((b) => ({
                    ...b,
                    businessType: e.target
                      .value as OnboardingPayload["basics"]["businessType"],
                  }))
                }
              >
                {BUSINESS_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={basics.phone}
                onChange={(e) =>
                  setBasics((b) => ({ ...b, phone: e.target.value }))
                }
              />
            </div>
            <div>
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                value={basics.address}
                onChange={(e) =>
                  setBasics((b) => ({ ...b, address: e.target.value }))
                }
              />
            </div>
            <div>
              <Label htmlFor="timezone">Timezone</Label>
              <Select
                id="timezone"
                value={basics.timezone}
                onChange={(e) =>
                  setBasics((b) => ({ ...b, timezone: e.target.value }))
                }
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="space-y-4">
            <h2 className="text-base font-semibold">
              How would you like to tell your AI about your business?
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  ["website", "Website"],
                  ["upload", "Upload files/photos"],
                  ["manual", "Manual information"],
                  ["combination", "Combination"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() =>
                    setKnowledge((k) => ({ ...k, mode: value }))
                  }
                  className={cn(
                    "rounded-xl border px-4 py-3 text-left text-sm transition",
                    knowledge.mode === value
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                      : "border-[var(--border)] hover:bg-[var(--surface-muted)]",
                  )}
                >
                  {label}
                  {value === "website" ? (
                    <span className="mt-1 block text-xs text-[var(--ink-muted)]">
                      Optional
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
            {knowledge.mode === "website" ||
            knowledge.mode === "combination" ? (
              <div>
                <Label htmlFor="website">Website URL (optional)</Label>
                <Input
                  id="website"
                  placeholder="https://"
                  value={knowledge.websiteUrl}
                  onChange={(e) =>
                    setKnowledge((k) => ({
                      ...k,
                      websiteUrl: e.target.value,
                    }))
                  }
                />
              </div>
            ) : null}
            {knowledge.mode === "manual" ||
            knowledge.mode === "combination" ? (
              <div>
                <Label htmlFor="manual">Business information</Label>
                <Textarea
                  id="manual"
                  placeholder="Hours overview, services, policies, special notes…"
                  value={knowledge.manualInfo}
                  onChange={(e) =>
                    setKnowledge((k) => ({
                      ...k,
                      manualInfo: e.target.value,
                    }))
                  }
                />
              </div>
            ) : null}
            {knowledge.mode === "upload" ? (
              <p className="rounded-lg bg-[var(--surface-muted)] px-4 py-3 text-sm text-[var(--ink-muted)]">
                You can upload menus, flyers, pricing, and other documents from
                Knowledge after setup. Extraction arrives in a later phase.
              </p>
            ) : null}
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-4">
            <h2 className="text-base font-semibold">Weekly hours</h2>
            <p className="text-sm text-[var(--ink-muted)]">
              Timezone: {basics.timezone}
            </p>
            <div className="space-y-3">
              {hours.map((day) => {
                const label =
                  WEEKDAYS.find((w) => w.day === day.day_of_week)?.label ??
                  `Day ${day.day_of_week}`;
                return (
                  <div
                    key={day.day_of_week}
                    className="grid grid-cols-1 gap-2 rounded-lg border border-[var(--border)] p-3 sm:grid-cols-[1fr_auto_auto_auto] sm:items-center"
                  >
                    <label className="flex items-center gap-2 text-sm font-medium">
                      <input
                        type="checkbox"
                        checked={day.is_open}
                        onChange={(e) =>
                          setHours((prev) =>
                            prev.map((h) =>
                              h.day_of_week === day.day_of_week
                                ? { ...h, is_open: e.target.checked }
                                : h,
                            ),
                          )
                        }
                      />
                      {label}
                    </label>
                    <Input
                      type="time"
                      disabled={!day.is_open}
                      value={day.open_time ?? ""}
                      onChange={(e) =>
                        setHours((prev) =>
                          prev.map((h) =>
                            h.day_of_week === day.day_of_week
                              ? { ...h, open_time: e.target.value }
                              : h,
                          ),
                        )
                      }
                    />
                    <Input
                      type="time"
                      disabled={!day.is_open}
                      value={day.close_time ?? ""}
                      onChange={(e) =>
                        setHours((prev) =>
                          prev.map((h) =>
                            h.day_of_week === day.day_of_week
                              ? { ...h, close_time: e.target.value }
                              : h,
                          ),
                        )
                      }
                    />
                    <span className="text-xs text-[var(--ink-muted)]">
                      {day.is_open ? "Open" : "Closed"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-4">
            <h2 className="text-base font-semibold">Languages</h2>
            <p className="text-sm text-[var(--ink-muted)]">
              Select the languages your AI receptionist should support.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {SUPPORTED_LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => toggleLanguage(lang.code)}
                  className={cn(
                    "rounded-xl border px-4 py-3 text-left text-sm",
                    languages.includes(lang.code)
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                      : "border-[var(--border)]",
                  )}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {step === 4 ? (
          <div className="space-y-4">
            <h2 className="text-base font-semibold">Capabilities</h2>
            {(
              [
                ["can_answer_questions", "Answer questions"],
                ["can_handle_reservations", "Reservations"],
                ["can_handle_appointments", "Appointments"],
                ["can_take_messages", "Take messages"],
                ["can_transfer_calls", "Human transfer"],
                ["can_handle_after_hours", "After-hours"],
                ["can_handle_large_parties", "Large-party requests"],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center justify-between rounded-lg border border-[var(--border)] px-4 py-3 text-sm"
              >
                <span>{label}</span>
                <input
                  type="checkbox"
                  checked={capabilities[key]}
                  onChange={(e) =>
                    setCapabilities((c) => ({
                      ...c,
                      [key]: e.target.checked,
                    }))
                  }
                />
              </label>
            ))}
            <div>
              <Label htmlFor="transfer">Human transfer number</Label>
              <Input
                id="transfer"
                placeholder={basics.phone || "Optional"}
                value={capabilities.human_transfer_number}
                onChange={(e) =>
                  setCapabilities((c) => ({
                    ...c,
                    human_transfer_number: e.target.value,
                  }))
                }
              />
            </div>
          </div>
        ) : null}

        {step === 5 ? (
          <div className="space-y-4 text-sm">
            <h2 className="text-base font-semibold">Review</h2>
            <dl className="space-y-3 rounded-xl bg-[var(--surface-muted)] p-4">
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--ink-muted)]">Business</dt>
                <dd className="font-medium">{basics.name}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--ink-muted)]">Type</dt>
                <dd className="font-medium">
                  {
                    BUSINESS_TYPES.find((t) => t.value === basics.businessType)
                      ?.label
                  }
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--ink-muted)]">Languages</dt>
                <dd className="font-medium">
                  {languages
                    .map(
                      (c) =>
                        SUPPORTED_LANGUAGES.find((l) => l.code === c)?.label ??
                        c,
                    )
                    .join(", ")}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--ink-muted)]">Greeting</dt>
                <dd className="max-w-[60%] text-right font-medium">
                  {greeting}
                </dd>
              </div>
            </dl>
            <p className="text-[var(--ink-muted)]">
              Finish setup to open your dashboard. Voice AI connection and phone
              activation come in a later phase.
            </p>
          </div>
        ) : null}

        {error ? (
          <p className="mt-4 text-sm text-red-600">{error}</p>
        ) : null}

        <div className="mt-6 flex items-center justify-between gap-3">
          <Button
            type="button"
            variant="secondary"
            disabled={step === 0 || pending}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            Back
          </Button>
          {step < STEPS.length - 1 ? (
            <Button type="button" onClick={next}>
              Continue
            </Button>
          ) : (
            <Button type="button" onClick={finish} disabled={pending}>
              {pending ? "Saving…" : "Finish Setup"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
