import { Phone } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Card, CardBody } from "@/components/ui/card";
import { requireBusinessContext } from "@/lib/tenant";
import { createClient } from "@/lib/supabase/server";
import { formatPhoneDisplay } from "@/lib/utils/cn";

export default async function CallsPage() {
  const tenant = await requireBusinessContext();
  const supabase = await createClient();

  const { data: calls } = await supabase
    .from("calls")
    .select(
      "id, caller_name, caller_phone, started_at, duration_seconds, direction, outcome, transfer_status, summary, transcript, recording_ref",
    )
    .eq("business_id", tenant.business!.id)
    .order("started_at", { ascending: false })
    .limit(50);

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        title="Calls"
        description="Call history prepared for live voice events. No sample production data."
      />

      {!calls?.length ? (
        <EmptyState
          icon={<Phone className="h-5 w-5" />}
          title="No calls yet"
          description="When your AI receptionist answers the phone, caller details, summaries, transcripts, and recordings will appear here."
          actionLabel="Configure AI Receptionist"
          actionHref="/ai-receptionist"
        />
      ) : (
        <Card>
          <CardBody className="overflow-x-auto p-0">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-[var(--border)] bg-[var(--surface-muted)] text-xs uppercase tracking-wide text-[var(--ink-muted)]">
                <tr>
                  <th className="px-4 py-3 font-medium">Caller</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium">Date/time</th>
                  <th className="px-4 py-3 font-medium">Duration</th>
                  <th className="px-4 py-3 font-medium">Direction</th>
                  <th className="px-4 py-3 font-medium">Outcome</th>
                  <th className="px-4 py-3 font-medium">Transfer</th>
                  <th className="px-4 py-3 font-medium">Summary</th>
                </tr>
              </thead>
              <tbody>
                {calls.map((call) => (
                  <tr
                    key={call.id}
                    className="border-b border-[var(--border)] last:border-0"
                  >
                    <td className="px-4 py-3">{call.caller_name || "—"}</td>
                    <td className="px-4 py-3">
                      {formatPhoneDisplay(call.caller_phone)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {new Date(call.started_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      {call.duration_seconds != null
                        ? `${call.duration_seconds}s`
                        : "—"}
                    </td>
                    <td className="px-4 py-3">{call.direction}</td>
                    <td className="px-4 py-3">{call.outcome || "—"}</td>
                    <td className="px-4 py-3">{call.transfer_status || "—"}</td>
                    <td className="px-4 py-3 max-w-xs truncate">
                      {call.summary || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
