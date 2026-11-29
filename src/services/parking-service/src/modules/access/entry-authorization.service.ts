import type { EntryHandler } from './chain/entry-handler';
import { EntryContext, type EntryRequest } from './domain/entry-request';
import { EntryDecision, RefusalReason } from './domain/entry-decision';
import type { EventPublisher, SessionRepository, ZoneOccupancy } from './domain/ports';

/**
 * Klient łańcucha. Przekazuje żądanie do pierwszego ogniwa i nie wie,
 * ile jest ogniw ani w jakiej kolejności. Przy zgodzie wykonuje skutki wjazdu:
 * zajęcie miejsca, otwarcie sesji postoju i publikację zdarzenia vehicle.entered.
 * Czas wjazdu przychodzi w żądaniu, więc logika nie zależy od zegara systemowego.
 */
export class EntryAuthorizationService {
  constructor(
    private readonly chain: EntryHandler,
    private readonly sessions: SessionRepository,
    private readonly occupancy: ZoneOccupancy,
    private readonly events: EventPublisher,
  ) {}

  async authorizeEntry(request: EntryRequest): Promise<EntryDecision> {
    const decision = await this.chain.handle(new EntryContext(request));
    const access = decision.access;
    if (!decision.allowed || !access) {
      return decision;
    }

    // Między sprawdzeniem a zajęciem miejsca mógł wjechać inny pojazd, więc zajęcie musi być atomowe.
    const occupied = await this.occupancy.tryOccupy(access.zoneId);
    if (!occupied) {
      return EntryDecision.refuse(decision.plate, RefusalReason.NO_FREE_SPOTS);
    }

    const session = await this.sessions.open({
      plate: decision.plate,
      zoneId: access.zoneId,
      accessType: access.type,
      gateId: request.gateId,
      enteredAt: request.at,
    });

    await this.events.publish({
      type: 'vehicle.entered',
      sessionId: session.id,
      plate: session.plate,
      zoneId: session.zoneId,
      accessType: session.accessType,
      gateId: session.gateId,
      at: session.enteredAt.toISOString(),
    });

    return decision.withSession(session.id, await this.occupancy.getFreeSpots(access.zoneId));
  }
}
