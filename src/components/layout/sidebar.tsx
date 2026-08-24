"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Bot,
  LayoutDashboard,
  Menu,
  Phone,
  Puzzle,
  Settings,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { APP_NAME, PRIMARY_NAV } from "@/lib/constants/app";
import { cn } from "@/lib/utils/cn";
import { signOutAction } from "@/app/actions/auth";

const icons = {
  LayoutDashboard,
  Bot,
  Phone,
  Users,
  BookOpen,
  Puzzle,
  Settings,
} as const;

export function AppSidebar({
  businessName,
  email,
}: {
  businessName: string;
  email: string | null;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
      {PRIMARY_NAV.map((item) => {
        const Icon = icons[item.icon as keyof typeof icons];
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition",
              active
                ? "bg-white/10 text-white"
                : "text-slate-300 hover:bg-white/5 hover:text-white",
            )}
          >
            <Icon className="h-4 w-4 shrink-0 opacity-90" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--border)] bg-white/90 px-4 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
            className="rounded-lg p-2 text-[var(--ink)] hover:bg-[var(--surface-muted)]"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-[family-name:var(--font-display)] text-lg text-[var(--ink)]">
            {APP_NAME}
          </span>
        </div>
        <span className="truncate text-xs text-[var(--ink-muted)]">
          {businessName}
        </span>
      </div>

      {open ? (
        <button
          type="button"
          aria-label="Close menu overlay"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      ) : null}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[var(--sidebar)] text-white transition-transform lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-white/10 px-4">
          <div>
            <p className="font-[family-name:var(--font-display)] text-lg tracking-tight">
              {APP_NAME}
            </p>
            <p className="truncate text-[11px] text-slate-400">{businessName}</p>
          </div>
          <button
            type="button"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 lg:hidden"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {nav}

        <div className="border-t border-white/10 p-3">
          <p className="truncate px-2 text-xs text-slate-400">{email}</p>
          <form action={signOutAction} className="mt-2">
            <button
              type="submit"
              className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-300 hover:bg-white/5 hover:text-white"
            >
              Log out
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
