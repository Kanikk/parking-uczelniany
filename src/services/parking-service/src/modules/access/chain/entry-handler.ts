import type { EntryContext } from '../domain/entry-request';
import { EntryDecision, RefusalReason } from '../domain/entry-decision';

/**
 * Ogniwo łańcucha autoryzacji wjazdu (wzorzec Chain of Responsibility).
 * Każde ogniwo sprawdza jeden warunek i albo przerywa łańcuch decyzją o odmowie,
 * albo przekazuje kontekst do następnego ogniwa.
 *
 * @see docs/wzorzec-projektowy.md
 */
export interface EntryHandler {
  /**
   * Ustawia następne ogniwo łańcucha.
   *
   * @param handler - ogniwo, które dostanie kontekst po bieżącym
   * @returns przekazane ogniwo, co pozwala łączyć wywołania: `a.setNext(b).setNext(c)`
   */
  setNext(handler: EntryHandler): EntryHandler;

  /**
   * Przetwarza kontekst wjazdu.
   *
   * @param context - kontekst z żądaniem z bramy i danymi ustawionymi przez wcześniejsze ogniwa
   * @returns decyzja o wjeździe (zgoda albo odmowa z powodem)
   */
  handle(context: EntryContext): Promise<EntryDecision>;
}

/**
 * Bazowa implementacja ogniwa: przechowuje referencję do następnego ogniwa
 * i domyślnie przekazuje mu kontekst. Konkretne ogniwa nadpisują {@link BaseEntryHandler.handle}
 * i wywołują `super.handle(context)`, gdy chcą przekazać kontekst dalej.
 *
 * Jeśli ogniwo jest ostatnie, łańcuch kończy się decyzją: zgoda, gdy w kontekście
 * jest przyznany dostęp, albo odmowa `NO_PERMISSION`, gdy go nie ma.
 *
 * @see docs/wzorzec-projektowy.md
 */
export abstract class BaseEntryHandler implements EntryHandler {
  private next?: EntryHandler;

  /** {@inheritDoc EntryHandler.setNext} */
  setNext(handler: EntryHandler): EntryHandler {
    this.next = handler;
    return handler;
  }

  /**
   * Przekazuje kontekst do następnego ogniwa, a na końcu łańcucha wydaje decyzję
   * na podstawie `context.access`.
   *
   * @param context - kontekst wjazdu
   * @returns decyzja następnego ogniwa albo decyzja końca łańcucha
   */
  async handle(context: EntryContext): Promise<EntryDecision> {
    if (this.next) {
      return this.next.handle(context);
    }
    return this.endOfChain(context);
  }

  private endOfChain(context: EntryContext): EntryDecision {
    if (!context.access) {
      return EntryDecision.refuse(context.plate, RefusalReason.NO_PERMISSION);
    }
    return EntryDecision.grant(context.plate, context.access);
  }
}
