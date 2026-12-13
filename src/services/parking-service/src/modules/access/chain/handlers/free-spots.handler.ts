import { BaseEntryHandler } from '../entry-handler';
import type { EntryContext } from '../../domain/entry-request';
import { EntryDecision, RefusalReason } from '../../domain/entry-decision';
import type { ZoneOccupancy } from '../../domain/ports';

/**
 * Ogniwo sprawdzające wolne miejsca w strefie przyznanego dostępu.
 *
 * Przerywa łańcuch odmową `NO_FREE_SPOTS`, gdy w strefie nie ma wolnych miejsc
 * (UC-06 scenariusz 4a). Ta odmowa nie trafia do ochrony. Samo ogniwo miejsca
 * nie zajmuje - robi to {@link EntryAuthorizationService} po zakończeniu łańcucha.
 * Gdy dostęp nie został przyznany, przekazuje dalej bez sprawdzania.
 *
 * @see US-05, US-08
 * @see docs/wzorzec-projektowy.md
 */
export class FreeSpotsHandler extends BaseEntryHandler {
  /**
   * @param occupancy - licznik wolnych miejsc w strefach
   */
  constructor(private readonly occupancy: ZoneOccupancy) {
    super();
  }

  /**
   * @param context - kontekst wjazdu z przyznanym dostępem
   * @returns odmowa `NO_FREE_SPOTS` albo decyzja dalszej części łańcucha
   */
  override async handle(context: EntryContext): Promise<EntryDecision> {
    if (!context.access) {
      return super.handle(context);
    }
    const free = await this.occupancy.getFreeSpots(context.access.zoneId);
    if (free <= 0) {
      return EntryDecision.refuse(context.plate, RefusalReason.NO_FREE_SPOTS);
    }
    return super.handle(context);
  }
}
