import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { INTEGRATION_CATALOG } from "@/lib/constants/app";
import { requireBusinessContext } from "@/lib/tenant";
import { createClient } from "@/lib/supabase/server";
import { titleCase } from "@/lib/utils/cn";
import type { IntegrationStatus } from "@/types/database";

function statusTone(status: IntegrationStatus) {
  switch (status) {
    case "connected":
      return "success" as const;
    case "coming_soon":
      return "neutral" as const;
    case "available":
      return "accent" as const;
    default:
      return "warning" as const;
  }
}

function statusLabel(status: IntegrationStatus) {
  switch (status) {
    case "connected":
      return "Connected";
    case "coming_soon":
      return "Coming soon";
    case "available":
      return "Available";
    default:
      return "Not connected";
  }
}

export default async function IntegrationsPage() {
  const tenant = await requireBusinessContext();
  const supabase = await createClient();

  const { data: rows } = await supabase
    .from("integrations")
    .select("provider, status")
    .eq("business_id", tenant.business!.id);

  const byProvider = new Map(
    (rows ?? []).map((r) => [r.provider, r.status as IntegrationStatus]),
  );

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        title="Integrations"
        description="Connect tools when you are ready. Nothing is faked as connected."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {INTEGRATION_CATALOG.map((item) => {
          const status =
            byProvider.get(item.provider) ?? item.defaultStatus;
          return (
            <Card key={item.provider}>
              <CardBody className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-[var(--ink)]">
                      {item.provider === "retell" ? "Voice AI" : item.name}
                    </h2>
                    <p className="mt-1 text-sm text-[var(--ink-muted)]">
                      {item.description}
                    </p>
                  </div>
                  <Badge tone={statusTone(status)}>
                    {statusLabel(status)}
                  </Badge>
                </div>
                <p className="text-xs text-[var(--ink-subtle)]">
                  Provider key: {titleCase(item.provider)} · API wiring deferred
                  to Phase 2
                </p>
              </CardBody>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
