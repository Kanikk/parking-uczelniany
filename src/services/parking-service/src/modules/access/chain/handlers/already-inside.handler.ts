import { BaseEntryHandler } from '../entry-handler';
import type { EntryContext } from '../../domain/entry-request';
import { EntryDecision, RefusalReason } from '../../domain/entry-decision';
import type { SessionRepository } from '../../domain/ports';

/**
 * Ogniwo sprawdzające, czy pojazd nie jest już na parkingu.
 *
 * Przerywa łańcuch odmową `ALREADY_INSIDE`, gdy pojazd ma otwartą sesję postoju,
 * dzięki czemu ten sam pojazd nie otworzy drugiej sesji. Taka odmowa trafia do ochrony.
 * Nie zmienia kontekstu; w przeciwnym razie przekazuje dalej.
 *
 * @see US-05
 * @see docs/wzorzec-projektowy.md
 */
export class AlreadyInsideHandler extends BaseEntryHandler {
  /**
   * @param sessions - repozytorium sesji, w którym ogniwo szuka otwartej sesji pojazdu
   */
  constructor(private readonly sessions: SessionRepository) {
    super();
  }

  /**
   * @param context - kontekst wjazdu ze znormalizowanym numerem
   * @returns odmowa `ALREADY_INSIDE` albo decyzja dalszej części łańcucha
   */
  override async handle(context: EntryContext): Promise<EntryDecision> {
    const open = await this.sessions.findOpenByPlate(context.plate);
    if (open) {
      return EntryDecision.refuse(context.plate, RefusalReason.ALREADY_INSIDE);
    }
    return super.handle(context);
  }
}
