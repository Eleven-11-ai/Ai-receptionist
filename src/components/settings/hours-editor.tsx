"use client";

import { useState, useTransition } from "react";
import { WEEKDAYS } from "@/lib/constants/app";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";

type DayHours = {
  day_of_week: number;
  is_open: boolean;
  open_time: string | null;
  close_time: string | null;
};

export function HoursEditor({
  initialHours,
  saveAction,
}: {
  initialHours: DayHours[];
  saveAction: (hours: DayHours[]) => Promise<{ ok: boolean; error?: string }>;
}) {
  const [hours, setHours] = useState(initialHours);
  const [message, setMessage] = useState<string | undefined>();
  const [pending, startTransition] = useTransition();

  function save() {
    setMessage(undefined);
    startTransition(async () => {
      const result = await saveAction(hours);
      setMessage(result.ok ? "Hours saved." : result.error);
    });
  }

  return (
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
      <div className="flex items-center justify-between gap-3 pt-2">
        {message ? (
          <p className="text-sm text-[var(--ink-muted)]">{message}</p>
        ) : (
          <span />
        )}
        <Button type="button" onClick={save} disabled={pending}>
          {pending ? "Saving…" : "Save hours"}
        </Button>
      </div>
    </div>
  );
}
