import type { AccessType, GuestPass, ParkingSession, Permit } from './model';

/*
 * Porty: interfejsy, przez które logika autoryzacji korzysta z danych i komunikacji.
 * Implementacje w PostgreSQL (Prisma) i RabbitMQ dojdą w serwisie NestJS;
 * w demo i w testach używane są implementacje w pamięci.
 */

export interface PermitRepository {
  findByPlate(plate: string): Promise<Permit[]>;
}

export interface GuestPassRepository {
  findByPlate(plate: string): Promise<GuestPass[]>;
}

export interface NewSession {
  plate: string;
  zoneId: string;
  accessType: AccessType;
  gateId: string;
  enteredAt: Date;
}

export interface SessionRepository {
  findOpenByPlate(plate: string): Promise<ParkingSession | null>;
  open(session: NewSession): Promise<ParkingSession>;
}

export interface ZoneOccupancy {
  getFreeSpots(zoneId: string): Promise<number>;
  /**
   * Atomowo zajmuje jedno miejsce, o ile licznik jest większy od zera.
   * W PostgreSQL: UPDATE ... SET free = free - 1 WHERE id = $1 AND free > 0.
   * Zwraca false, gdy w międzyczasie zabrakło miejsc.
   */
  tryOccupy(zoneId: string): Promise<boolean>;
}

export interface VehicleEnteredEvent {
  type: 'vehicle.entered';
  sessionId: string;
  plate: string;
  zoneId: string;
  accessType: AccessType;
  gateId: string;
  at: string;
}

export interface EventPublisher {
  publish(event: VehicleEnteredEvent): Promise<void>;
}
