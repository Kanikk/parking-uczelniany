import { randomUUID } from 'node:crypto';
import type { GuestPass, ParkingSession, Permit } from '../../domain/model';
import type {
  EventPublisher,
  GuestPassRepository,
  NewSession,
  PermitRepository,
  SessionRepository,
  VehicleEnteredEvent,
  ZoneOccupancy,
} from '../../domain/ports';

/* Implementacje portów w pamięci: do demo i testów jednostkowych (etap 3). */

export class InMemoryPermitRepository implements PermitRepository {
  constructor(private readonly permits: Permit[] = []) {}

  async findByPlate(plate: string): Promise<Permit[]> {
    return this.permits.filter((p) => p.plate === plate);
  }
}

export class InMemoryGuestPassRepository implements GuestPassRepository {
  constructor(private readonly passes: GuestPass[] = []) {}

  async findByPlate(plate: string): Promise<GuestPass[]> {
    return this.passes.filter((p) => p.plate === plate);
  }
}

export class InMemorySessionRepository implements SessionRepository {
  readonly sessions: ParkingSession[] = [];

  async findOpenByPlate(plate: string): Promise<ParkingSession | null> {
    return this.sessions.find((s) => s.plate === plate && !s.exitedAt) ?? null;
  }

  async open(data: NewSession): Promise<ParkingSession> {
    const session: ParkingSession = { id: randomUUID(), ...data };
    this.sessions.push(session);
    return session;
  }
}

export class InMemoryZoneOccupancy implements ZoneOccupancy {
  private readonly free: Map<string, number>;

  constructor(freeSpotsByZone: Record<string, number>) {
    this.free = new Map(Object.entries(freeSpotsByZone));
  }

  async getFreeSpots(zoneId: string): Promise<number> {
    return this.free.get(zoneId) ?? 0;
  }

  async tryOccupy(zoneId: string): Promise<boolean> {
    const free = this.free.get(zoneId) ?? 0;
    if (free <= 0) {
      return false;
    }
    this.free.set(zoneId, free - 1);
    return true;
  }
}

export class InMemoryEventPublisher implements EventPublisher {
  readonly published: VehicleEnteredEvent[] = [];

  async publish(event: VehicleEnteredEvent): Promise<void> {
    this.published.push(event);
  }
}
