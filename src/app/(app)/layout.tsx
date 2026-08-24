import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { getTenantContext } from "@/lib/tenant";

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const tenant = await getTenantContext();
  if (!tenant?.userId) {
    redirect("/login");
  }
  if (!tenant.business?.onboarding_completed) {
    redirect("/onboarding");
  }

  return (
    <AppShell
      businessName={tenant.business.name}
      email={tenant.email}
    >
      {children}
    </AppShell>
  );
}
