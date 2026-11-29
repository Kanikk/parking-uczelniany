import { BaseEntryHandler } from '../entry-handler';
import type { EntryContext } from '../../domain/entry-request';
import { EntryDecision, RefusalReason } from '../../domain/entry-decision';
import { isValidPlate, normalizePlate } from '../../domain/plate';

/** Normalizuje numer i odrzuca odczyt, który nie jest poprawnym numerem rejestracyjnym. */
export class PlateFormatHandler extends BaseEntryHandler {
  override async handle(context: EntryContext): Promise<EntryDecision> {
    const plate = normalizePlate(context.request.rawPlate);
    context.plate = plate;
    if (!isValidPlate(plate)) {
      return EntryDecision.refuse(plate, RefusalReason.INVALID_PLATE);
    }
    return super.handle(context);
  }
}
