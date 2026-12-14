import type { AccessType, GuestPass, ParkingSession, Permit } from './model';

/*
 * Porty modułu access: interfejsy, przez które logika autoryzacji korzysta z danych
 * i komunikacji. Logika zależy tylko od tych interfejsów, a konkretne implementacje
 * (baza danych, kolejka zdarzeń albo adaptery w pamięci w testach) podaje się z zewnątrz.
 */

/** Dostęp do uprawnień do parkowania. */
export interface PermitRepository {
  /**
   * Zwraca wszystkie uprawnienia pojazdu, niezależnie od statusu i daty ważności.
   *
   * @param plate - numer rejestracyjny w postaci kanonicznej
   * @returns lista uprawnień (pusta, gdy pojazd nie ma żadnego)
   */
  findByPlate(plate: string): Promise<Permit[]>;
}

/** Dostęp do przepustek gości. */
export interface GuestPassRepository {
  /**
   * Zwraca wszystkie przepustki wydane dla pojazdu, niezależnie od statusu i dnia wizyty.
   *
   * @param plate - numer rejestracyjny w postaci kanonicznej
   * @returns lista przepustek (pusta, gdy pojazd nie ma żadnej)
   */
  findByPlate(plate: string): Promise<GuestPass[]>;
}

/** Dane potrzebne do otwarcia nowej sesji postoju. */
export interface NewSession {
  /** Numer rejestracyjny w postaci kanonicznej. */
  plate: string;
  /** Strefa, do której pojazd wjeżdża. */
  zoneId: string;
  /** Podstawa wjazdu. */
  accessType: AccessType;
  /** Brama wjazdowa. */
  gateId: string;
  /** Chwila wjazdu. */
  enteredAt: Date;
}

/** Dostęp do sesji postoju. */
export interface SessionRepository {
  /**
   * Szuka otwartej sesji postoju pojazdu (bez czasu wyjazdu).
   *
   * @param plate - numer rejestracyjny w postaci kanonicznej
   * @returns otwarta sesja albo `null`, gdy pojazdu nie ma na parkingu
   */
  findOpenByPlate(plate: string): Promise<ParkingSession | null>;

  /**
   * Zapisuje nową, otwartą sesję postoju.
   *
   * @param session - dane wjazdu
   * @returns zapisana sesja z nadanym identyfikatorem
   */
  open(session: NewSession): Promise<ParkingSession>;

  close(sessionId: string, exitedAt: Date): Promise<ParkingSession>;
}

/** Licznik wolnych miejsc w strefach. */
export interface ZoneOccupancy {
  /**
   * Zwraca liczbę wolnych miejsc w strefie.
   *
   * @param zoneId - identyfikator strefy
   * @returns liczba wolnych miejsc; `0` dla nieznanej strefy
   */
  getFreeSpots(zoneId: string): Promise<number>;

  /**
   * Zajmuje jedno miejsce w strefie, jeśli jest wolne.
   * Sprawdzenie i zajęcie odbywają się w jednym kroku, co chroni
   * przed sytuacją, w której dwa pojazdy zajmują to samo ostatnie miejsce.
   *
   * @param zoneId - identyfikator strefy
   * @returns `true`, jeśli miejsce zostało zajęte; `false`, jeśli nie było wolnych miejsc
   */
  tryOccupy(zoneId: string): Promise<boolean>;

  release(zoneId: string): Promise<void>;
}

/**
 * Zdarzenie publikowane po wjeździe pojazdu na parking.
 *
 * @see docs/architektura.md, sekcja 3
 */
export interface VehicleEnteredEvent {
  /** Typ zdarzenia. */
  type: 'vehicle.entered';
  /** Identyfikator otwartej sesji postoju. */
  sessionId: string;
  /** Numer rejestracyjny pojazdu. */
  plate: string;
  /** Strefa, do której pojazd wjechał. */
  zoneId: string;
  /** Podstawa wjazdu. */
  accessType: AccessType;
  /** Brama wjazdowa. */
  gateId: string;
  /** Chwila wjazdu w formacie ISO 8601. */
  at: string;
}

export interface VehicleExitedEvent {
  type: 'vehicle.exited';
  sessionId: string;
  plate: string;
  zoneId: string;
  gateId: string;
  at: string;
}

export type ParkingEvent = VehicleEnteredEvent | VehicleExitedEvent;

/** Publikacja zdarzeń domenowych do innych serwisów. */
export interface EventPublisher {
  /**
   * Publikuje zdarzenie.
   *
   * @param event - zdarzenie do opublikowania
   */
  publish(event: ParkingEvent): Promise<void>;
}
