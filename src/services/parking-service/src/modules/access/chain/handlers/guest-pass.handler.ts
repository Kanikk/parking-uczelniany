import { BaseEntryHandler } from '../entry-handler';
import type { EntryContext } from '../../domain/entry-request';
import type { EntryDecision } from '../../domain/entry-decision';
import type { GuestPassRepository } from '../../domain/ports';
import { toCalendarDate } from '../../domain/model';

/** Źródło podstawy wjazdu: przepustka gościa działa wyłącznie w dniu wizyty (US-10). */
export class GuestPassHandler extends BaseEntryHandler {
  constructor(private readonly guestPasses: GuestPassRepository) {
    super();
  }

  override async handle(context: EntryContext): Promise<EntryDecision> {
    if (!context.access) {
      const today = toCalendarDate(context.request.at);
      const passes = await this.guestPasses.findByPlate(context.plate);
      const valid = passes.find((p) => p.status === 'ISSUED' && p.visitDate === today);
      if (valid) {
        context.access = { type: 'GUEST_PASS', zoneId: valid.zoneId, sourceId: valid.id };
      }
    }
    return super.handle(context);
  }
}
