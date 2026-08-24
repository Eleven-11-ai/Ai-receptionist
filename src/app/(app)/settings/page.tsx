import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import {
  BUSINESS_TYPES,
  TIMEZONES,
  WEEKDAYS,
} from "@/lib/constants/app";
import { requireBusinessContext } from "@/lib/tenant";
import { createClient } from "@/lib/supabase/server";
import {
  updateBusinessHoursAction,
  updateBusinessSettingsAction,
} from "@/app/actions/business";
import { HoursEditor } from "@/components/settings/hours-editor";

export default async function SettingsPage() {
  const tenant = await requireBusinessContext();
  const supabase = await createClient();
  const business = tenant.business!;

  const { data: hours } = await supabase
    .from("business_hours")
    .select("day_of_week, is_open, open_time, close_time")
    .eq("business_id", business.id)
    .order("day_of_week", { ascending: true });

  const { data: subscription } = await supabase
    .from("subscription_accounts")
    .select("plan, status, current_period_end")
    .eq("business_id", business.id)
    .maybeSingle();

  const hoursInitial =
    hours?.map((h) => ({
      day_of_week: h.day_of_week,
      is_open: h.is_open,
      open_time: h.open_time?.slice(0, 5) ?? "09:00",
      close_time: h.close_time?.slice(0, 5) ?? "17:00",
    })) ??
    WEEKDAYS.map((d) => ({
      day_of_week: d.day,
      is_open: d.day !== 0,
      open_time: "09:00",
      close_time: "17:00",
    }));

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        title="Settings"
        description="Business configuration, hours, and subscription readiness."
      />

      <Card>
        <CardHeader title="Business profile" />
        <CardBody>
          <form action={updateBusinessSettingsAction} className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="name">Business name</Label>
              <Input id="name" name="name" defaultValue={business.name} required />
            </div>
            <div>
              <Label htmlFor="business_type">Business type</Label>
              <Select
                id="business_type"
                name="business_type"
                defaultValue={business.business_type}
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
              <Input id="phone" name="phone" defaultValue={business.phone ?? ""} />
            </div>
            <div>
              <Label htmlFor="timezone">Timezone</Label>
              <Select
                id="timezone"
                name="timezone"
                defaultValue={business.timezone}
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                name="address"
                defaultValue={business.address ?? ""}
              />
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit">Save business</Button>
            </div>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Business hours"
          description="Source of truth for the AI. Special hours and holidays are modeled for later."
        />
        <CardBody>
          <HoursEditor
            initialHours={hoursInitial}
            saveAction={updateBusinessHoursAction}
          />
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Subscription"
          description="Billing is prepared in the database. Stripe is not connected yet."
        />
        <CardBody className="flex flex-wrap items-center gap-3 text-sm">
          <Badge tone="accent">{subscription?.plan ?? "starter"}</Badge>
          <Badge tone="neutral">{subscription?.status ?? "trialing"}</Badge>
          {subscription?.current_period_end ? (
            <span className="text-[var(--ink-muted)]">
              Period ends{" "}
              {new Date(subscription.current_period_end).toLocaleDateString()}
            </span>
          ) : (
            <span className="text-[var(--ink-muted)]">
              Trial / unpaid billing period not started
            </span>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
