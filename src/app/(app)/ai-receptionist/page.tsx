import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { requireBusinessContext } from "@/lib/tenant";
import { updateReceptionistAction } from "@/app/actions/business";
import {
  SUPPORTED_LANGUAGES,
  VOICE_OPTIONS,
} from "@/lib/constants/app";
import {
  phoneStatusLabel,
  receptionistStatusLabel,
} from "@/types/database";

export default async function AiReceptionistPage() {
  const tenant = await requireBusinessContext();
  const r = tenant.receptionist;

  if (!r) {
    return (
      <div>
        <PageHeader title="AI Receptionist" />
        <p className="text-sm text-[var(--ink-muted)]">
          Receptionist settings are not configured yet.
        </p>
      </div>
    );
  }

  const capabilities = [
    { key: "can_answer_questions", label: "Answer questions", on: r.can_answer_questions },
    { key: "can_handle_reservations", label: "Reservations", on: r.can_handle_reservations },
    { key: "can_handle_appointments", label: "Appointments", on: r.can_handle_appointments },
    { key: "can_take_messages", label: "Take messages", on: r.can_take_messages },
    { key: "can_transfer_calls", label: "Transfer calls", on: r.can_transfer_calls },
    { key: "can_handle_after_hours", label: "After-hours", on: r.can_handle_after_hours },
    {
      key: "can_handle_large_parties",
      label: "Large-party / group requests",
      on: r.can_handle_large_parties,
    },
  ] as const;

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        title="AI Receptionist"
        description="Control center for how your AI answers, transfers, and helps callers."
        actions={
          <Button type="button" variant="secondary" disabled title="Coming in Phase 2">
            Test AI Receptionist
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardBody>
            <p className="text-xs text-[var(--ink-muted)]">Status</p>
            <div className="mt-2 flex items-center gap-2">
              <Badge tone={r.status === "active" ? "success" : "neutral"}>
                {receptionistStatusLabel(r.status)}
              </Badge>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-xs text-[var(--ink-muted)]">Voice AI</p>
            <p className="mt-2 text-sm font-medium">
              {r.status === "active" ? "Voice AI connected" : "Voice AI not connected"}
            </p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-xs text-[var(--ink-muted)]">Phone</p>
            <p className="mt-2 text-sm font-medium">
              {phoneStatusLabel(r.phone_status)}
            </p>
          </CardBody>
        </Card>
      </div>

      <form action={updateReceptionistAction} className="space-y-4">
        <Card>
          <CardHeader
            title="Receptionist profile"
            description="Friendly identity callers hear — no infrastructure IDs shown."
          />
          <CardBody className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" defaultValue={r.name} />
            </div>
            <div>
              <Label htmlFor="voice">Voice</Label>
              <Select id="voice" name="voice" defaultValue={r.voice}>
                {VOICE_OPTIONS.map((v) => (
                  <option key={v.value} value={v.value}>
                    {v.label}
                  </option>
                ))}
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="greeting">Greeting</Label>
              <Textarea id="greeting" name="greeting" defaultValue={r.greeting} />
            </div>
            <div className="sm:col-span-2">
              <Label>Languages</Label>
              <div className="mt-2 flex flex-wrap gap-3">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <label
                    key={lang.code}
                    className="flex items-center gap-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      name="languages"
                      value={lang.code}
                      defaultChecked={r.languages.includes(lang.code)}
                    />
                    {lang.label}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <Label htmlFor="status">Availability</Label>
              <Select id="status" name="status" defaultValue={r.status === "active" ? "active" : "inactive"}>
                <option value="inactive">Inactive</option>
                <option value="active">Active</option>
              </Select>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Call behavior" />
          <CardBody className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="human_transfer_number">Human transfer number</Label>
              <Input
                id="human_transfer_number"
                name="human_transfer_number"
                defaultValue={r.human_transfer_number ?? ""}
              />
            </div>
            <div>
              <Label htmlFor="after_hours_behavior">After-hours behavior</Label>
              <Select
                id="after_hours_behavior"
                name="after_hours_behavior"
                defaultValue={r.after_hours_behavior}
              >
                <option value="take_message">Take a message</option>
                <option value="share_hours">Share business hours</option>
                <option value="urgent_transfer">Urgent transfer if available</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="escalation_behavior">Escalation behavior</Label>
              <Select
                id="escalation_behavior"
                name="escalation_behavior"
                defaultValue={r.escalation_behavior}
              >
                <option value="notify_staff">Notify staff</option>
                <option value="transfer_immediately">Transfer immediately</option>
                <option value="take_message">Take a message</option>
              </Select>
            </div>
            <div className="rounded-lg bg-[var(--surface-muted)] px-4 py-3 text-sm text-[var(--ink-muted)] sm:col-span-2">
              Transfer rules are stored for Phase 2 voice routing. Configure the
              human transfer number and escalation preferences now.
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Capabilities" description="What the AI can handle" />
          <CardBody className="grid gap-3 sm:grid-cols-2">
            {capabilities.map((cap) => (
              <label
                key={cap.key}
                className="flex items-center justify-between rounded-lg border border-[var(--border)] px-4 py-3 text-sm"
              >
                <span>{cap.label}</span>
                <input
                  type="checkbox"
                  name={cap.key}
                  defaultChecked={cap.on}
                />
              </label>
            ))}
          </CardBody>
        </Card>

        <div className="flex justify-end">
          <Button type="submit">Save changes</Button>
        </div>
      </form>
    </div>
  );
}
