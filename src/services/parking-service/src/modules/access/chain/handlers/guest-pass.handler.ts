import { BaseEntryHandler } from '../entry-handler';
import type { EntryContext } from '../../domain/entry-request';
import type { EntryDecision } from '../../domain/entry-decision';
import type { GuestPassRepository } from '../../domain/ports';
import { toCalendarDate } from '../../domain/model';

/**
 * Ogniwo sprawdzające jednorazową przepustkę gościa.
 *
 * Działa tylko wtedy, gdy wcześniejsze ogniwa nie przyznały dostępu (uprawnienie
 * ma pierwszeństwo). Jeśli pojazd ma przepustkę o statusie `ISSUED` z dniem wizyty
 * równym dniowi wjazdu, ustawia `context.access` na typ `GUEST_PASS`.
 * Nigdy nie przerywa łańcucha.
 *
 * @see US-10
 * @see docs/wzorzec-projektowy.md
 */
export class GuestPassHandler extends BaseEntryHandler {
  /**
   * @param guestPasses - repozytorium, z którego ogniwo pobiera przepustki danego pojazdu
   */
  constructor(private readonly guestPasses: GuestPassRepository) {
    super();
  }

  /**
   * @param context - kontekst wjazdu ze znormalizowanym numerem
   * @returns decyzja dalszej części łańcucha
   */
  override async handle(context: EntryContext): Promise<EntryDecision> {
    if (!context.access) {
      const today = toCalendarDate(context.request.at);
      const passes = await this.guestPasses.findByPlate(context.plate);
      const valid = passes.find((p) => p.status === 'ISSUED' && p.visitDate === today);
      if (valid) {
        context.access = { type: 'GUEST_PASS', zoneId: valid.zoneId };
      }
    }
    return super.handle(context);
  }
}
