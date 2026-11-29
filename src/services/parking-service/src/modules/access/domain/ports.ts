import type { AccessType, GuestPass, ParkingSession, Permit } from './model';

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
