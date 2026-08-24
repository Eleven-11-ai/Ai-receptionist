"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants/app";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label } from "@/components/ui/field";
import { signInAction, signUpAction } from "@/app/actions/auth";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [error, setError] = useState<string | undefined>();
  const [pending, startTransition] = useTransition();

  function onSubmit(formData: FormData) {
    setError(undefined);
    startTransition(async () => {
      const result =
        mode === "login"
          ? await signInAction(formData)
          : await signUpAction(formData);
      if (result && !result.ok) {
        setError(result.error);
      }
    });
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="mb-8 text-center">
        <p className="font-[family-name:var(--font-display)] text-3xl tracking-tight text-[var(--ink)]">
          {APP_NAME}
        </p>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">{APP_TAGLINE}</p>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-white/90 p-6 shadow-[0_8px_30px_rgba(15,23,42,0.06)] backdrop-blur">
        <h1 className="text-lg font-semibold text-[var(--ink)]">
          {mode === "login" ? "Welcome back" : "Create your account"}
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          {mode === "login"
            ? "Sign in to manage your AI receptionist."
            : "Set up your business workspace in a few minutes."}
        </p>

        <form action={onSubmit} className="mt-6 space-y-4">
          {mode === "signup" ? (
            <div>
              <Label htmlFor="fullName">Full name</Label>
              <Input id="fullName" name="fullName" required autoComplete="name" />
            </div>
          ) : null}
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
            />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
            />
          </div>
          <FieldError message={error} />
          <Button type="submit" className="w-full" disabled={pending}>
            {pending
              ? "Please wait…"
              : mode === "login"
                ? "Sign in"
                : "Create account"}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-[var(--ink-muted)]">
          {mode === "login" ? (
            <>
              New here?{" "}
              <Link href="/signup" className="font-medium text-[var(--accent)]">
                Sign up
              </Link>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-[var(--accent)]">
                Sign in
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
