import { BookOpen, FileUp, Globe, PenLine } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { requireBusinessContext } from "@/lib/tenant";
import { createClient } from "@/lib/supabase/server";
import { addKnowledgeSourceAction } from "@/app/actions/business";
import { titleCase } from "@/lib/utils/cn";

export default async function KnowledgePage() {
  const tenant = await requireBusinessContext();
  const supabase = await createClient();

  const { data: sources } = await supabase
    .from("knowledge_sources")
    .select(
      "id, source_type, title, content, url, file_name, status, created_at",
    )
    .eq("business_id", tenant.business!.id)
    .order("created_at", { ascending: false });

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        title="Knowledge"
        description="Business knowledge hub. Website is optional. AI extraction comes later."
      />

      <div className="grid gap-3 sm:grid-cols-4">
        {[
          { icon: Globe, label: "Website" },
          { icon: FileUp, label: "Uploads" },
          { icon: PenLine, label: "Manual" },
          { icon: BookOpen, label: "Combined" },
        ].map((item) => (
          <div
            key={item.label}
            className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-white px-4 py-3 text-sm"
          >
            <item.icon className="h-4 w-4 text-[var(--accent)]" />
            {item.label}
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader
            title="Add knowledge"
            description="Menus, flyers, policies, hours signs, pricing, and more."
          />
          <CardBody>
            <form action={addKnowledgeSourceAction} className="space-y-3">
              <div>
                <Label htmlFor="source_type">Source type</Label>
                <Select id="source_type" name="source_type" defaultValue="manual">
                  <option value="website">Website</option>
                  <option value="file">Uploaded file / image</option>
                  <option value="manual">Manual information</option>
                  <option value="combination">Combination note</option>
                </Select>
              </div>
              <div>
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" required placeholder="Dinner menu PDF" />
              </div>
              <div>
                <Label htmlFor="url">Website URL</Label>
                <Input id="url" name="url" placeholder="https:// (optional)" />
              </div>
              <div>
                <Label htmlFor="content">Manual details</Label>
                <Textarea
                  id="content"
                  name="content"
                  placeholder="Paste policies, service list, or notes"
                />
              </div>
              <p className="text-xs text-[var(--ink-muted)]">
                File upload UI stores metadata in Phase 1. Binary storage path is
                ready (`knowledge-files` bucket). Extraction is deferred.
              </p>
              <Button type="submit" className="w-full">
                Save source
              </Button>
            </form>
          </CardBody>
        </Card>

        <div className="lg:col-span-2 space-y-3">
          {!sources?.length ? (
            <EmptyState
              icon={<BookOpen className="h-5 w-5" />}
              title="No knowledge sources yet"
              description="Add a website, upload a menu or flyer, or write details manually so your AI can learn your business."
            />
          ) : (
            sources.map((source) => (
              <Card key={source.id}>
                <CardBody className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold">{source.title}</h3>
                      <Badge tone="neutral">{titleCase(source.source_type)}</Badge>
                      <Badge
                        tone={
                          source.status === "ready"
                            ? "success"
                            : source.status === "failed"
                              ? "danger"
                              : "warning"
                        }
                      >
                        {titleCase(source.status)}
                      </Badge>
                    </div>
                    {source.url ? (
                      <p className="mt-1 text-sm text-[var(--accent)]">
                        {source.url}
                      </p>
                    ) : null}
                    {source.content ? (
                      <p className="mt-2 line-clamp-3 text-sm text-[var(--ink-muted)]">
                        {source.content}
                      </p>
                    ) : null}
                    {source.file_name ? (
                      <p className="mt-1 text-xs text-[var(--ink-muted)]">
                        File: {source.file_name}
                      </p>
                    ) : null}
                  </div>
                  <p className="text-xs text-[var(--ink-subtle)]">
                    {new Date(source.created_at).toLocaleDateString()}
                  </p>
                </CardBody>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
