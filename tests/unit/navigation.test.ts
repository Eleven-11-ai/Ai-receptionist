import { describe, expect, it } from "vitest";
import { PRIMARY_NAV } from "@/lib/constants/app";

describe("primary navigation", () => {
  it("includes only the Phase 1 nav items", () => {
    const labels = PRIMARY_NAV.map((n) => n.label);
    expect(labels).toEqual([
      "Dashboard",
      "AI Receptionist",
      "Calls",
      "Customers",
      "Knowledge",
      "Integrations",
      "Settings",
    ]);
  });

  it("does not include restaurant module routes", () => {
    const hrefs = PRIMARY_NAV.map((n) => n.href).join(" ");
    expect(hrefs).not.toMatch(/reservation|table|floor|waitlist|menu|employee|pos/i);
  });
});
