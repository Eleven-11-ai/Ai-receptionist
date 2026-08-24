import Link from "next/link";
import {
  BookOpen,
  Bot,
  Phone,
  Settings2,
  AlertCircle,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireBusinessContext } from "@/lib/tenant";
import { createClient } from "@/lib/supabase/server";
import {
  phoneStatusLabel,
  receptionistStatusLabel,
} from "@/types/database";
import { formatPhoneDisplay } from "@/lib/utils/cn";

export default async function DashboardPage() {
  const tenant = await requireBusinessContext();
  const supabase = await createClient();
  const businessId = tenant.business!.id;
  const receptionist = tenant.receptionist;

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const { count: callsToday } = await supabase
    .from("calls")
    .select("*", { count: "exact", head: true })
    .eq("business_id", businessId)
    .gte("started_at", startOfDay.toISOString());

  const { count: attentionCount } = await supabase
    .from("calls")
    .select("*", { count: "exact", head: true })
    .eq("business_id", businessId)
    .eq("outcome", "needs_attention");

  const { data: recentCalls } = await supabase
    .from("calls")
    .select("id, caller_name, caller_phone, started_at, outcome, summary")
    .eq("business_id", businessId)
    .order("started_at", { ascending: false })
    .limit(5);

  const status = receptionist?.status ?? "inactive";
  const statusTone =
    status === "active" ? "success" : status === "suspended" ? "danger" : "neutral";

  const summary = [
    { label: "Calls", value: callsToday ?? 0 },
    { label: "AI handled", value: 0 },
    { label: "Transfers", value: 0 },
    { label: "Bookings/actions", value: 0 },
    { label: "Needs attention", value: attentionCount ?? 0 },
  ];

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        title="Dashboard"
        description={`How ${tenant.business!.name} and your AI receptionist are doing.`}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader
            title="AI Receptionist"
            description="High-level status overview"
          />
          <CardBody className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[var(--ink-muted)]">Status</span>
              <Badge tone={statusTone}>
                <span
                  className={`mr-1.5 inline-block h-1.5 w-1.5 rounded-full ${
                    status === "active"
                      ? "bg-emerald-500 animate-soft-pulse"
                      : "bg-slate-400"
                  }`}
                />
                {receptionistStatusLabel(status)}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-[var(--ink-muted)]">Phone</span>
              <span className="text-sm font-medium">
                {phoneStatusLabel(receptionist?.phone_status ?? "not_configured")}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-[var(--ink-muted)]">Business line</span>
              <span className="text-sm font-medium">
                {formatPhoneDisplay(tenant.business!.phone)}
              </span>
            </div>
            <Link href="/ai-receptionist">
              <Button variant="secondary" className="w-full">
                Open control center
              </Button>
            </Link>
          </CardBody>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Today's summary" description="Live once calls sync" />
          <CardBody>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {summary.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl bg-[var(--surface-muted)] px-3 py-4 text-center"
                >
                  <p className="text-2xl font-semibold tabular-nums text-[var(--ink)]">
                    {item.value}
                  </p>
                  <p className="mt-1 text-xs text-[var(--ink-muted)]">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Recent activity"
            description="Compact preview of latest calls"
            action={
              <Link href="/calls">
                <Button variant="ghost" size="sm">
                  View all
                </Button>
              </Link>
            }
          />
          <CardBody>
            {!recentCalls?.length ? (
              <div className="flex items-start gap-3 rounded-lg bg-[var(--surface-muted)] px-4 py-5 text-sm text-[var(--ink-muted)]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                No calls yet. Activity will appear here after your AI receptionist
                starts answering.
              </div>
            ) : (
              <ul className="divide-y divide-[var(--border)]">
                {recentCalls.map((call) => (
                  <li
                    key={call.id}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium">
                        {call.caller_name || call.caller_phone || "Unknown caller"}
                      </p>
                      <p className="text-[var(--ink-muted)]">
                        {call.summary || "No summary"}
                      </p>
                    </div>
                    <Badge tone="neutral">{call.outcome || "—"}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Quick actions" />
          <CardBody className="space-y-2">
            <QuickAction
              href="/ai-receptionist"
              icon={<Bot className="h-4 w-4" />}
              label="Set up AI Receptionist"
            />
            <QuickAction
              href="/knowledge"
              icon={<BookOpen className="h-4 w-4" />}
              label="Add Knowledge"
            />
            <QuickAction
              href="/settings"
              icon={<Settings2 className="h-4 w-4" />}
              label="Configure Business"
            />
            <QuickAction
              href="/calls"
              icon={<Phone className="h-4 w-4" />}
              label="View Calls"
            />
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

function QuickAction({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-lg border border-[var(--border)] px-3 py-2.5 text-sm font-medium text-[var(--ink)] transition hover:bg-[var(--surface-muted)]"
    >
      <span className="text-[var(--accent)]">{icon}</span>
      {label}
    </Link>
  );
}
