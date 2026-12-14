import { ExitRefusalReason, type ExitDecision } from './domain/exit-decision';
import type { ExitRequest } from './domain/exit-request';
import { isValidPlate } from './domain/plate';
import type { EventPublisher, SessionRepository, ZoneOccupancy } from './domain/ports';

export class ExitAuthorizationService {
  constructor(
    private readonly sessions: SessionRepository,
    private readonly occupancy: ZoneOccupancy,
    private readonly events: EventPublisher,
  ) {}

  async authorizeExit(request: ExitRequest): Promise<ExitDecision> {
    const plate = request.rawPlate;
    if (!isValidPlate(plate)) {
      return { allowed: false, plate, reason: ExitRefusalReason.INVALID_PLATE, needsAttention: true };
    }
    const session = await this.sessions.findOpenByPlate(plate);
    if (!session) {
      return { allowed: false, plate, reason: ExitRefusalReason.NO_OPEN_SESSION, needsAttention: true };
    }
    await this.sessions.close(session.id, request.at);
    await this.occupancy.release(session.zoneId);
    const freeSpotsLeft = await this.occupancy.getFreeSpots(session.zoneId);
    await this.events.publish({
      type: 'vehicle.exited',
      sessionId: session.id,
      plate,
      zoneId: session.zoneId,
      gateId: request.gateId,
      at: request.at.toISOString(),
    });
    return { allowed: true, plate, sessionId: session.id, zoneId: session.zoneId, freeSpotsLeft, needsAttention: false };
  }
}
