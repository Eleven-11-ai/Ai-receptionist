/**
 * Notification architecture stub — full delivery in a later phase.
 */

export type NotificationEventType =
  | "large_party_request"
  | "reservation_request"
  | "transferred_call"
  | "failed_call"
  | "callback_required"
  | "attention";

export interface NotificationEvent {
  businessId: string;
  type: NotificationEventType;
  title: string;
  body?: string;
  severity?: "info" | "warning" | "urgent";
  relatedEntityType?: string;
  relatedEntityId?: string;
}

export interface NotificationDispatcher {
  enqueue(event: NotificationEvent): Promise<void>;
}

export class NoopNotificationDispatcher implements NotificationDispatcher {
  async enqueue(): Promise<void> {
    return;
  }
}

export function createNotificationDispatcher(): NotificationDispatcher {
  return new NoopNotificationDispatcher();
}
