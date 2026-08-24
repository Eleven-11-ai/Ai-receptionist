/**
 * Future reservation provider abstraction.
 * Phase 1: interfaces only — no OpenTable / Cal.com / internal engine.
 */

export type ReservationProviderKind = "opentable" | "calcom" | "internal";

export interface AvailabilityQuery {
  businessId: string;
  partySize: number;
  startsAt: string;
  endsAt?: string;
}

export interface AvailabilitySlot {
  startsAt: string;
  endsAt: string;
  available: boolean;
}

export interface BookingInput {
  businessId: string;
  guestName: string;
  guestPhone?: string;
  partySize: number;
  reservedFor: string;
  notes?: string;
  requiresApproval?: boolean;
}

export interface Booking {
  id: string;
  businessId: string;
  provider: ReservationProviderKind;
  status: string;
  partySize: number;
  reservedFor: string;
}

export interface ReservationProvider {
  readonly kind: ReservationProviderKind;
  checkAvailability(query: AvailabilityQuery): Promise<AvailabilitySlot[]>;
  createBooking(input: BookingInput): Promise<Booking>;
  modifyBooking(
    businessId: string,
    bookingId: string,
    patch: Partial<BookingInput>,
  ): Promise<Booking>;
  cancelBooking(businessId: string, bookingId: string): Promise<void>;
}

export class ReservationProviderNotConfigured implements ReservationProvider {
  readonly kind: ReservationProviderKind = "internal";

  async checkAvailability(): Promise<AvailabilitySlot[]> {
    throw new Error("Reservation provider not configured (Phase 2+)");
  }

  async createBooking(): Promise<Booking> {
    throw new Error("Reservation provider not configured (Phase 2+)");
  }

  async modifyBooking(): Promise<Booking> {
    throw new Error("Reservation provider not configured (Phase 2+)");
  }

  async cancelBooking(): Promise<void> {
    throw new Error("Reservation provider not configured (Phase 2+)");
  }
}

export function resolveReservationProvider(
  preferred?: ReservationProviderKind,
): ReservationProvider {
  void preferred;
  return new ReservationProviderNotConfigured();
}
