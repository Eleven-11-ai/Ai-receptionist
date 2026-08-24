import { Users } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/field";
import { requireBusinessContext } from "@/lib/tenant";
import { createClient } from "@/lib/supabase/server";
import { addCustomerAction } from "@/app/actions/business";
import { formatPhoneDisplay } from "@/lib/utils/cn";

export default async function CustomersPage() {
  const tenant = await requireBusinessContext();
  const supabase = await createClient();

  const { data: customers } = await supabase
    .from("customers")
    .select(
      "id, name, phone, last_interaction_at, interaction_count, notes",
    )
    .eq("business_id", tenant.business!.id)
    .order("updated_at", { ascending: false })
    .limit(100);

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        title="Customers"
        description="Lightweight contact directory — not a full CRM."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader title="Add contact" />
          <CardBody>
            <form action={addCustomerAction} className="space-y-3">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input id="name" name="name" />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" name="phone" />
              </div>
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" name="notes" />
              </div>
              <Button type="submit" className="w-full">
                Save contact
              </Button>
            </form>
          </CardBody>
        </Card>

        <div className="lg:col-span-2">
          {!customers?.length ? (
            <EmptyState
              icon={<Users className="h-5 w-5" />}
              title="No customers yet"
              description="Contacts will collect here from calls and manual additions. Keep notes short and practical."
            />
          ) : (
            <Card>
              <CardBody className="overflow-x-auto p-0">
                <table className="min-w-full text-left text-sm">
                  <thead className="border-b border-[var(--border)] bg-[var(--surface-muted)] text-xs uppercase tracking-wide text-[var(--ink-muted)]">
                    <tr>
                      <th className="px-4 py-3 font-medium">Name</th>
                      <th className="px-4 py-3 font-medium">Phone</th>
                      <th className="px-4 py-3 font-medium">Last interaction</th>
                      <th className="px-4 py-3 font-medium">Interactions</th>
                      <th className="px-4 py-3 font-medium">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((c) => (
                      <tr
                        key={c.id}
                        className="border-b border-[var(--border)] last:border-0"
                      >
                        <td className="px-4 py-3 font-medium">
                          {c.name || "—"}
                        </td>
                        <td className="px-4 py-3">
                          {formatPhoneDisplay(c.phone)}
                        </td>
                        <td className="px-4 py-3">
                          {c.last_interaction_at
                            ? new Date(c.last_interaction_at).toLocaleString()
                            : "—"}
                        </td>
                        <td className="px-4 py-3">{c.interaction_count}</td>
                        <td className="px-4 py-3 max-w-xs truncate">
                          {c.notes || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
