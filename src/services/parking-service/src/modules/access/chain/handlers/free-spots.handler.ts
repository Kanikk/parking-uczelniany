import { BaseEntryHandler } from '../entry-handler';
import type { EntryContext } from '../../domain/entry-request';
import { EntryDecision, RefusalReason } from '../../domain/entry-decision';
import type { ZoneOccupancy } from '../../domain/ports';

export class FreeSpotsHandler extends BaseEntryHandler {
  constructor(private readonly occupancy: ZoneOccupancy) {
    super();
  }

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
