import { AuthForm } from "@/components/auth/auth-form";

export default function SignupPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(15,118,110,0.12),transparent_50%),linear-gradient(180deg,#f8fafc,#e8eef3)]"
      />
      <div className="relative w-full animate-fade-up">
        <AuthForm mode="signup" />
      </div>
    </div>
  );
}
