import { BaseEntryHandler } from '../entry-handler';
import type { EntryContext } from '../../domain/entry-request';
import type { EntryDecision } from '../../domain/entry-decision';
import type { PermitRepository } from '../../domain/ports';
import { toCalendarDate } from '../../domain/model';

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
        context.access = { type: 'PERMIT', zoneId: valid.zoneId };
      }
    }
    return super.handle(context);
  }
}
