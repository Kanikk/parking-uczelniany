import { BaseEntryHandler } from '../entry-handler';
import type { EntryContext } from '../../domain/entry-request';
import { EntryDecision, RefusalReason } from '../../domain/entry-decision';
import type { SessionRepository } from '../../domain/ports';

/** Pojazd z otwartą sesją postoju nie tworzy drugiej sesji (US-05). */
export class AlreadyInsideHandler extends BaseEntryHandler {
  constructor(private readonly sessions: SessionRepository) {
    super();
  }

  override async handle(context: EntryContext): Promise<EntryDecision> {
    const open = await this.sessions.findOpenByPlate(context.plate);
    if (open) {
      return EntryDecision.refuse(context.plate, RefusalReason.ALREADY_INSIDE);
    }
    return super.handle(context);
  }
}
