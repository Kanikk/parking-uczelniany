import { BaseEntryHandler } from '../entry-handler';
import type { EntryContext } from '../../domain/entry-request';
import type { EntryDecision } from '../../domain/entry-decision';
import type { PermitRepository } from '../../domain/ports';
import { toCalendarDate } from '../../domain/model';

/**
 * Źródło podstawy wjazdu: aktywne uprawnienie ważne w dniu wjazdu (US-04, US-05).
 * Brak uprawnienia nie jest tu odmową: żądanie idzie dalej, bo pojazd może mieć przepustkę.
 */
export class PermitHandler extends BaseEntryHandler {
  constructor(private readonly permits: PermitRepository) {
    super();
  }

  override async handle(context: EntryContext): Promise<EntryDecision> {
    if (!context.access) {
      const today = toCalendarDate(context.request.at);
      const permits = await this.permits.findByPlate(context.plate);
      const valid = permits.find((p) => p.status === 'ACTIVE' && p.validUntil >= today);
      if (valid) {
        context.access = { type: 'PERMIT', zoneId: valid.zoneId, sourceId: valid.id };
      }
    }
    return super.handle(context);
  }
}
