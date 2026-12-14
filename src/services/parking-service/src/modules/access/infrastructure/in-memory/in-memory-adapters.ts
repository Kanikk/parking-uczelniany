/**
 * Implementacje portów w pamięci. Służą do testów i demo: zachowują się jak
 * prawdziwe repozytoria, ale trzymają dane w tablicach, więc nie wymagają bazy danych.
 *
 * @module in-memory
 */
import { randomUUID } from 'node:crypto';
import type { GuestPass, ParkingSession, Permit } from '../../domain/model';
import type {
  EventPublisher,
  GuestPassRepository,
  NewSession,
  ParkingEvent,
  PermitRepository,
  SessionRepository,
  ZoneOccupancy,
} from '../../domain/ports';

/** Repozytorium uprawnień trzymane w pamięci. */
export class InMemoryPermitRepository implements PermitRepository {
  /**
   * @param permits - początkowa lista uprawnień
   */
  constructor(private readonly permits: Permit[] = []) {}

  /** Zwraca uprawnienia z listy, których numer rejestracyjny jest równy podanemu. */
  async findByPlate(plate: string): Promise<Permit[]> {
    return this.permits.filter((p) => p.plate === plate);
  }
}

/** Repozytorium przepustek gości trzymane w pamięci. */
export class InMemoryGuestPassRepository implements GuestPassRepository {
  /**
   * @param passes - początkowa lista przepustek
   */
  constructor(private readonly passes: GuestPass[] = []) {}

  /** Zwraca przepustki z listy, których numer rejestracyjny jest równy podanemu. */
  async findByPlate(plate: string): Promise<GuestPass[]> {
    return this.passes.filter((p) => p.plate === plate);
  }
}

/** Repozytorium sesji postoju trzymane w pamięci. */
export class InMemorySessionRepository implements SessionRepository {
  /** Wszystkie zapisane sesje; publiczne, żeby testy mogły sprawdzić stan. */
  readonly sessions: ParkingSession[] = [];

  /** Szuka w liście sesji pojazdu bez ustawionego czasu wyjazdu. */
  async findOpenByPlate(plate: string): Promise<ParkingSession | null> {
    return this.sessions.find((s) => s.plate === plate && !s.exitedAt) ?? null;
  }

  /** Nadaje sesji losowy identyfikator (UUID) i dopisuje ją do listy. */
  async open(data: NewSession): Promise<ParkingSession> {
    const session: ParkingSession = { id: randomUUID(), ...data };
    this.sessions.push(session);
    return session;
  }

  /** Ustawia czas wyjazdu w sesji z listy; rzuca błąd, gdy sesji nie ma. */
  async close(sessionId: string, exitedAt: Date): Promise<ParkingSession> {
    const session = this.sessions.find((s) => s.id === sessionId);
    if (!session) {
      throw new Error(`Nie znaleziono sesji ${sessionId}`);
    }
    session.exitedAt = exitedAt;
    return session;
  }
}

/** Licznik wolnych miejsc trzymany w pamięci. */
export class InMemoryZoneOccupancy implements ZoneOccupancy {
  private readonly free: Map<string, number>;

  /**
   * @param freeSpotsByZone - początkowa liczba wolnych miejsc w każdej strefie, np. `{ A: 2, B: 0 }`
   */
  constructor(freeSpotsByZone: Record<string, number>) {
    this.free = new Map(Object.entries(freeSpotsByZone));
  }

  /** Odczytuje licznik strefy; dla nieznanej strefy zwraca 0. */
  async getFreeSpots(zoneId: string): Promise<number> {
    return this.free.get(zoneId) ?? 0;
  }

  /** Zmniejsza licznik strefy o 1, jeśli jest większy od 0. */
  async tryOccupy(zoneId: string): Promise<boolean> {
    const free = this.free.get(zoneId) ?? 0;
    if (free <= 0) {
      return false;
    }
    this.free.set(zoneId, free - 1);
    return true;
  }

  /** Zwiększa licznik strefy o 1. */
  async release(zoneId: string): Promise<void> {
    this.free.set(zoneId, (this.free.get(zoneId) ?? 0) + 1);
  }
}

/** Publikator zdarzeń, który zapamiętuje zdarzenia zamiast je wysyłać. */
export class InMemoryEventPublisher implements EventPublisher {
  /** Opublikowane zdarzenia w kolejności publikacji. */
  readonly published: ParkingEvent[] = [];

  /** Dopisuje zdarzenie do listy `published`. */
  async publish(event: ParkingEvent): Promise<void> {
    this.published.push(event);
  }
}
