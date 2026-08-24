import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";

export default function OnboardingPage() {
  return (
    <div className="relative min-h-screen px-4 py-10 sm:px-6">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(15,118,110,0.1),transparent_40%),linear-gradient(180deg,#f7f9fb,#eef2f5)]"
      />
      <div className="relative animate-fade-up">
        <OnboardingWizard />
      </div>
    </div>
  );
}
