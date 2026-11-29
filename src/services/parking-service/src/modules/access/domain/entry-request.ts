import type { AccessType } from './model';

/** Żądanie "autoryzuj wjazd" przychodzące z gate-service (architektura, punkt 4). */
export interface EntryRequest {
  /** Numer w postaci odczytanej lub wpisanej w aplikacji bramowej, przed normalizacją. */
  rawPlate: string;
  gateId: string;
  at: Date;
}

/** Ustalona podstawa wjazdu: z jakiego tytułu i do której strefy pojazd może wjechać. */
export interface GrantedAccess {
  type: AccessType;
  zoneId: string;
  /** Identyfikator uprawnienia albo przepustki. */
  sourceId: string;
}

/**
 * Obiekt przekazywany wzdłuż łańcucha. Ogniwa mogą go uzupełniać
 * (znormalizowana tablica, ustalona podstawa wjazdu), żeby kolejne ogniwa
 * nie powtarzały tej samej pracy.
 */
export class EntryContext {
  plate: string;
  access?: GrantedAccess;

  constructor(readonly request: EntryRequest) {
    this.plate = request.rawPlate;
  }
}
