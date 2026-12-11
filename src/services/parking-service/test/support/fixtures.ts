import { EntryContext, type EntryRequest } from '../../src/modules/access';

/** Stała chwila "teraz" dla wszystkich testów: 3 grudnia 2026, 8:15. */
export const NOW = new Date(2026, 11, 3, 8, 15);

/** Dzisiejsza data dla {@link NOW} w formacie RRRR-MM-DD. */
export const TODAY = '2026-12-03';

/** Buduje żądanie wjazdu z sensownymi wartościami domyślnymi. */
export function entryRequest(overrides: Partial<EntryRequest> = {}): EntryRequest {
  return { rawPlate: 'SB12345', gateId: 'BRAMA-1', at: NOW, ...overrides };
}

/** Buduje kontekst łańcucha do testów pojedynczego ogniwa. */
export function entryContext(overrides: Partial<EntryRequest> = {}): EntryContext {
  return new EntryContext(entryRequest(overrides));
}
