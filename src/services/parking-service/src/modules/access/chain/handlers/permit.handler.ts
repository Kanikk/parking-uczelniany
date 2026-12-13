import { BaseEntryHandler } from '../entry-handler';
import type { EntryContext } from '../../domain/entry-request';
import type { EntryDecision } from '../../domain/entry-decision';
import type { PermitRepository } from '../../domain/ports';
import { toCalendarDate } from '../../domain/model';

/**
 * Ogniwo sprawdzające aktywne uprawnienie do parkowania (abonament).
 *
 * Jeśli pojazd nie ma jeszcze przyznanego dostępu i istnieje dla niego uprawnienie
 * o statusie `ACTIVE`, ważne co najmniej do dnia wjazdu włącznie, ustawia
 * `context.access` na typ `PERMIT` w strefie z uprawnienia. Nigdy nie przerywa
 * łańcucha - decyzję o odmowie podejmuje {@link AccessRequiredHandler}.
 *
 * @see US-04, US-05
 * @see docs/wzorzec-projektowy.md
 */
export class PermitHandler extends BaseEntryHandler {
  /**
   * @param permits - repozytorium, z którego ogniwo pobiera uprawnienia danego pojazdu
   */
  constructor(private readonly permits: PermitRepository) {
    super();
  }

  /**
   * @param context - kontekst wjazdu ze znormalizowanym numerem
   * @returns decyzja dalszej części łańcucha
   */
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
