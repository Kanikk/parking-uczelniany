import type { EntryHandler } from './chain/entry-handler';
import { EntryContext, type EntryRequest } from './domain/entry-request';
import { EntryDecision, RefusalReason } from './domain/entry-decision';
import type { EventPublisher, SessionRepository, ZoneOccupancy } from './domain/ports';

/**
 * Serwis aplikacyjny obsługujący wjazd pojazdu (UC-06).
 *
 * Najpierw pyta łańcuch ogniw o decyzję. Przy zgodzie zajmuje miejsce w strefie,
 * zapisuje sesję postoju, publikuje zdarzenie `vehicle.entered` i zwraca decyzję
 * uzupełnioną o identyfikator sesji i liczbę pozostałych wolnych miejsc.
 * Przy odmowie niczego nie zapisuje.
 *
 * @see UC-06, US-05
 * @see docs/wzorzec-projektowy.md
 */
export class EntryAuthorizationService {
  /**
   * @param chain - pierwsze ogniwo łańcucha autoryzacji (zwykle z {@link EntryChainFactory.build})
   * @param sessions - repozytorium, w którym zapisywane są sesje postoju
   * @param occupancy - licznik wolnych miejsc w strefach
   * @param events - publikator zdarzeń dla innych serwisów
   */
  constructor(
    private readonly chain: EntryHandler,
    private readonly sessions: SessionRepository,
    private readonly occupancy: ZoneOccupancy,
    private readonly events: EventPublisher,
  ) {}

  /**
   * Autoryzuje wjazd pojazdu zgłoszonego przez bramę.
   *
   * Jeśli między sprawdzeniem w łańcuchu a zajęciem miejsca ostatnie miejsce
   * zajmie inny pojazd, zwraca odmowę `NO_FREE_SPOTS`.
   *
   * @param request - żądanie wjazdu z bramy
   * @returns decyzja; przy zgodzie z ustawionymi `sessionId` i `freeSpotsLeft`
   * @throws Error - gdy zapis sesji albo publikacja zdarzenia się nie powiedzie (błąd zależności jest przekazywany dalej)
   */
  async authorizeEntry(request: EntryRequest): Promise<EntryDecision> {
    const decision = await this.chain.handle(new EntryContext(request));
    const access = decision.access;
    if (!decision.allowed || !access) {
      return decision;
    }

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
