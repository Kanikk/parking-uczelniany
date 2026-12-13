import { BaseEntryHandler } from '../entry-handler';
import type { EntryContext } from '../../domain/entry-request';
import { EntryDecision, RefusalReason } from '../../domain/entry-decision';
import { isValidPlate, normalizePlate } from '../../domain/plate';

/**
 * Pierwsze ogniwo łańcucha: normalizuje numer rejestracyjny i sprawdza jego format.
 *
 * Zawsze ustawia `context.plate` na numer w postaci kanonicznej.
 * Przerywa łańcuch odmową `INVALID_PLATE`, gdy numer ma niepoprawny format
 * (odpowiednik "tablica nierozpoznana", UC-06 sytuacja 2a). W przeciwnym razie przekazuje dalej.
 *
 * @see US-03
 * @see docs/wzorzec-projektowy.md
 */
export class PlateFormatHandler extends BaseEntryHandler {
  /**
   * @param context - kontekst wjazdu; `context.request.rawPlate` to numer z bramy
   * @returns odmowa `INVALID_PLATE` albo decyzja dalszej części łańcucha
   */
  override async handle(context: EntryContext): Promise<EntryDecision> {
    const plate = normalizePlate(context.request.rawPlate);
    context.plate = plate;
    if (!isValidPlate(plate)) {
      return EntryDecision.refuse(plate, RefusalReason.INVALID_PLATE);
    }
    return super.handle(context);
  }
}
