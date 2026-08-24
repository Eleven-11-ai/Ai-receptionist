/**
 * Subscription lifecycle helpers (no Stripe in Phase 1).
 * ACTIVE → receptionist active
 * PAST_DUE / CANCELLED after grace → suspend receptionist (keep agent mapping)
 */

import type { ReceptionistStatus, SubscriptionStatus } from "@/types/database";

export function shouldSuspendReceptionist(
  status: SubscriptionStatus,
  gracePeriodEndsAt: string | null,
  now = new Date(),
): boolean {
  if (status === "active" || status === "trialing") {
    return false;
  }

  if (status === "past_due" || status === "cancelled" || status === "unpaid") {
    if (!gracePeriodEndsAt) return true;
    return now.getTime() >= new Date(gracePeriodEndsAt).getTime();
  }

  return status === "incomplete";
}

export function receptionistStatusForSubscription(
  status: SubscriptionStatus,
  gracePeriodEndsAt: string | null,
  now = new Date(),
): ReceptionistStatus {
  if (shouldSuspendReceptionist(status, gracePeriodEndsAt, now)) {
    return "suspended";
  }
  if (status === "active" || status === "trialing") {
    return "active";
  }
  return "inactive";
}
