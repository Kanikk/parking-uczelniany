/** Data kalendarzowa w formacie RRRR-MM-DD (bez godziny i strefy czasowej). */
export type CalendarDate = string;

export type AccessType = 'PERMIT' | 'GUEST_PASS';

export type PermitStatus = 'ACTIVE' | 'REVOKED' | 'EXPIRED';

export interface Permit {
  id: string;
  plate: string;
  zoneId: string;
  status: PermitStatus;
  /** Ostatni dzień ważności (włącznie). */
  validUntil: CalendarDate;
}

export type GuestPassStatus = 'ISSUED' | 'CANCELLED' | 'USED';

export interface GuestPass {
  id: string;
  plate: string;
  zoneId: string;
  status: GuestPassStatus;
  visitDate: CalendarDate;
}

export interface ParkingSession {
  id: string;
  plate: string;
  zoneId: string;
  accessType: AccessType;
  gateId: string;
  enteredAt: Date;
  exitedAt?: Date;
}

export function toCalendarDate(moment: Date): CalendarDate {
  const y = moment.getFullYear();
  const m = String(moment.getMonth() + 1).padStart(2, '0');
  const d = String(moment.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
