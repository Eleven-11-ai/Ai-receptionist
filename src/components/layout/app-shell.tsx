import { AppSidebar } from "@/components/layout/sidebar";

export function AppShell({
  businessName,
  email,
  children,
}: {
  businessName: string;
  email: string | null;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen lg:flex">
      <AppSidebar businessName={businessName} email={email} />
      <div className="relative min-h-screen flex-1 bg-[var(--workspace)]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(15,118,110,0.06),transparent_45%),linear-gradient(180deg,#f5f7f9_0%,#eef2f5_100%)]"
        />
        <main className="relative mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
