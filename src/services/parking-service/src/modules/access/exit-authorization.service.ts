import { ExitDecision, ExitRefusalReason } from './domain/exit-decision';
import type { ExitRequest } from './domain/exit-request';
import type { ParkingSession } from './domain/model';
import { isValidPlate, normalizePlate } from './domain/plate';
import type { EventPublisher, SessionRepository, ZoneOccupancy } from './domain/ports';

export class ExitAuthorizationService {
  constructor(
    private readonly sessions: SessionRepository,
    private readonly occupancy: ZoneOccupancy,
    private readonly events: EventPublisher,
  ) {}

  async authorizeExit(request: ExitRequest): Promise<ExitDecision> {
    const plate = normalizePlate(request.rawPlate);
    if (!isValidPlate(plate)) {
      return ExitDecision.refuse(plate, ExitRefusalReason.INVALID_PLATE);
    }
    const session = await this.sessions.findOpenByPlate(plate);
    if (!session) {
      return ExitDecision.refuse(plate, ExitRefusalReason.NO_OPEN_SESSION);
    }
    if (request.at < session.enteredAt) {
      return ExitDecision.refuse(plate, ExitRefusalReason.EXIT_BEFORE_ENTRY);
    }
    return this.completeExit(session, request);
  }

  private async completeExit(session: ParkingSession, request: ExitRequest): Promise<ExitDecision> {
    await this.sessions.close(session.id, request.at);
    await this.occupancy.release(session.zoneId);
    await this.publishExited(session, request);
    const freeSpotsLeft = await this.occupancy.getFreeSpots(session.zoneId);
    return ExitDecision.allow(session.plate, session.id, session.zoneId, freeSpotsLeft);
  }

  private async publishExited(session: ParkingSession, request: ExitRequest): Promise<void> {
    await this.events.publish({
      type: 'vehicle.exited',
      sessionId: session.id,
      plate: session.plate,
      zoneId: session.zoneId,
      gateId: request.gateId,
      at: request.at.toISOString(),
    });
  }
}
