import { BaseEntryHandler } from '../entry-handler';
import type { EntryContext } from '../../domain/entry-request';
import { EntryDecision, RefusalReason } from '../../domain/entry-decision';

export class AccessRequiredHandler extends BaseEntryHandler {
  override async handle(context: EntryContext): Promise<EntryDecision> {
    if (!context.access) {
      return EntryDecision.refuse(context.plate, RefusalReason.NO_PERMISSION);
    }
    return super.handle(context);
  }
}
