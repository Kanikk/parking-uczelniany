import type { EntryHandler } from './entry-handler';
import type { GuestPassRepository, PermitRepository, SessionRepository, ZoneOccupancy } from '../domain/ports';
import { PlateFormatHandler } from './handlers/plate-format.handler';
import { AlreadyInsideHandler } from './handlers/already-inside.handler';
import { PermitHandler } from './handlers/permit.handler';
import { GuestPassHandler } from './handlers/guest-pass.handler';
import { AccessRequiredHandler } from './handlers/access-required.handler';
import { FreeSpotsHandler } from './handlers/free-spots.handler';

/** Zależności potrzebne ogniwom łańcucha autoryzacji wjazdu. */
export interface EntryChainDependencies {
  /** Repozytorium uprawnień, używane przez {@link PermitHandler}. */
  permits: PermitRepository;
  /** Repozytorium przepustek gości, używane przez {@link GuestPassHandler}. */
  guestPasses: GuestPassRepository;
  /** Repozytorium sesji postoju, używane przez {@link AlreadyInsideHandler}. */
  sessions: SessionRepository;
  /** Licznik wolnych miejsc, używany przez {@link FreeSpotsHandler}. */
  occupancy: ZoneOccupancy;
}

/**
 * Składa łańcuch autoryzacji wjazdu w jednym miejscu, dzięki czemu kolejność ogniw
 * jest zdefiniowana raz i nie trzeba jej powtarzać w kodzie, który z łańcucha korzysta.
 *
 * Kolejność ogniw i powód:
 * 1. {@link PlateFormatHandler} - bez poprawnego numeru nie ma czego szukać w bazie,
 * 2. {@link AlreadyInsideHandler} - pojazd na parkingu nie może otworzyć drugiej sesji,
 * 3. {@link PermitHandler} - uprawnienie ma pierwszeństwo przed przepustką,
 * 4. {@link GuestPassHandler} - przepustka gościa, gdy nie ma uprawnienia,
 * 5. {@link AccessRequiredHandler} - odmowa, gdy żadna podstawa nie została znaleziona,
 * 6. {@link FreeSpotsHandler} - na końcu, bo strefa jest znana dopiero po przyznaniu dostępu.
 *
 * @see docs/wzorzec-projektowy.md
 */
export class EntryChainFactory {
  /**
   * Tworzy nowy łańcuch ogniw.
   *
   * @param deps - repozytoria i licznik miejsc, z których korzystają ogniwa
   * @returns pierwsze ogniwo łańcucha; na nim wywołuje się `handle`
   */
  static build(deps: EntryChainDependencies): EntryHandler {
    const head = new PlateFormatHandler();
    head
      .setNext(new AlreadyInsideHandler(deps.sessions))
      .setNext(new PermitHandler(deps.permits))
      .setNext(new GuestPassHandler(deps.guestPasses))
      .setNext(new AccessRequiredHandler())
      .setNext(new FreeSpotsHandler(deps.occupancy));
    return head;
  }
}
