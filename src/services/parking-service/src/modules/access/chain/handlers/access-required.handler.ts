import { BaseEntryHandler } from '../entry-handler';
import type { EntryContext } from '../../domain/entry-request';
import { EntryDecision, RefusalReason } from '../../domain/entry-decision';

/**
 * Ogniwo wymagające podstawy wjazdu.
 *
 * Przerywa łańcuch odmową `NO_PERMISSION`, gdy żadne wcześniejsze ogniwo nie ustawiło
 * `context.access` (pojazd nie ma ważnego uprawnienia ani przepustki, UC-06 sytuacja 3b).
 * Taka odmowa trafia do ochrony. W przeciwnym razie przekazuje dalej.
 *
 * @see US-05, US-07
 * @see docs/wzorzec-projektowy.md
 */
export class AccessRequiredHandler extends BaseEntryHandler {
  /**
   * @param context - kontekst wjazdu po ogniwach uprawnień i przepustek
   * @returns odmowa `NO_PERMISSION` albo decyzja dalszej części łańcucha
   */
  override async handle(context: EntryContext): Promise<EntryDecision> {
    if (!context.access) {
      return EntryDecision.refuse(context.plate, RefusalReason.NO_PERMISSION);
    }
    return super.handle(context);
  }
}
