import { ExitDecision, ExitRefusalReason } from './domain/exit-decision';
import type { ExitRequest } from './domain/exit-request';
import type { ParkingSession } from './domain/model';
import { isValidPlate, normalizePlate } from './domain/plate';
import type { EventPublisher, SessionRepository, ZoneOccupancy } from './domain/ports';

/**
 * Serwis aplikacyjny obsługujący wyjazd pojazdu z parkingu (UC-07).
 *
 * Normalizuje i sprawdza numer rejestracyjny, szuka otwartej sesji postoju
 * i kontroluje, czy czas wyjazdu nie jest wcześniejszy niż czas wjazdu.
 * Przy zgodzie zamyka sesję, zwalnia miejsce w strefie i publikuje zdarzenie
 * `vehicle.exited`. Przy odmowie niczego nie zmienia.
 *
 * Funkcjonalność powstała metodą TDD; testy: `test/unit/access/exit-authorization.service.spec.ts`.
 *
 * @see UC-07, US-06
 */
export class ExitAuthorizationService {
  /**
   * @param sessions - repozytorium sesji postoju (wyszukanie i zamknięcie sesji)
   * @param occupancy - licznik wolnych miejsc (zwolnienie miejsca po wyjeździe)
   * @param events - publikator zdarzeń dla innych serwisów
   */
  constructor(
    private readonly sessions: SessionRepository,
    private readonly occupancy: ZoneOccupancy,
    private readonly events: EventPublisher,
  ) {}

  /**
   * Autoryzuje wyjazd pojazdu zgłoszonego przez bramę wyjazdową.
   *
   * @param request - żądanie wyjazdu z bramy
   * @returns zgoda z danymi zamkniętej sesji albo odmowa z powodem
   * @throws Error - gdy zapis w repozytorium albo publikacja zdarzenia się nie powiedzie
   */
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
