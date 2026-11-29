import { BaseEntryHandler } from '../entry-handler';
import type { EntryContext } from '../../domain/entry-request';
import { EntryDecision, RefusalReason } from '../../domain/entry-decision';
import type { ZoneOccupancy } from '../../domain/ports';

/** Przy braku wolnych miejsc w strefie szlaban pozostaje zamknięty (US-05). */
export class FreeSpotsHandler extends BaseEntryHandler {
  constructor(private readonly occupancy: ZoneOccupancy) {
    super();
  }

  override async handle(context: EntryContext): Promise<EntryDecision> {
    if (!context.access) {
      // Bez ustalonej strefy nie ma czego liczyć; decyzję podejmie dalsza część łańcucha.
      return super.handle(context);
    }
    const free = await this.occupancy.getFreeSpots(context.access.zoneId);
    if (free <= 0) {
      return EntryDecision.refuse(context.plate, RefusalReason.NO_FREE_SPOTS);
    }
    return super.handle(context);
  }
}
