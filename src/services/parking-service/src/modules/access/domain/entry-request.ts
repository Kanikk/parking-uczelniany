import type { AccessType } from './model';

/**
 * Żądanie wjazdu przekazane przez urządzenie wjazdowe (aplikację bramową).
 *
 * @see UC-06 krok 2
 */
export interface EntryRequest {
  /** Numer rejestracyjny w postaci wpisanej na bramie, przed normalizacją. */
  rawPlate: string;
  /** Identyfikator bramy, przy której stoi pojazd. */
  gateId: string;
  /** Chwila zgłoszenia pojazdu przy bramie. */
  at: Date;
}

/** Dostęp przyznany pojazdowi przez łańcuch autoryzacji. */
export interface GrantedAccess {
  /** Podstawa wjazdu (uprawnienie albo przepustka gościa). */
  type: AccessType;
  /** Strefa, do której pojazd ma wjechać. */
  zoneId: string;
}

/**
 * Kontekst przekazywany między ogniwami łańcucha autoryzacji wjazdu.
 * Ogniwa uzupełniają go po kolei: najpierw numer zostaje znormalizowany,
 * potem może zostać ustawiony przyznany dostęp.
 *
 * @see docs/wzorzec-projektowy.md
 */
export class EntryContext {
  /** Numer rejestracyjny; po ogniwie formatu ma postać kanoniczną. */
  plate: string;
  /** Dostęp przyznany przez ogniwo uprawnień lub przepustek; brak oznacza "jeszcze bez podstawy". */
  access?: GrantedAccess;

  /**
   * @param request - żądanie wjazdu z bramy; numer jest na początku kopiowany bez zmian
   */
  constructor(readonly request: EntryRequest) {
    this.plate = request.rawPlate;
  }
}
