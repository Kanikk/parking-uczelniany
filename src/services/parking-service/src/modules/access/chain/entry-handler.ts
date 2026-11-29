import type { EntryContext } from '../domain/entry-request';
import { EntryDecision, RefusalReason } from '../domain/entry-decision';

/** Handler we wzorcu Chain of Responsibility: jedno ogniwo sprawdzania wjazdu. */
export interface EntryHandler {
  /** Ustawia następne ogniwo i zwraca je, żeby łańcuch można było budować wywołaniami a.setNext(b).setNext(c). */
  setNext(handler: EntryHandler): EntryHandler;
  handle(context: EntryContext): Promise<EntryDecision>;
}

/**
 * BaseHandler: przechowuje referencję do następnego ogniwa i domyślnie przekazuje mu żądanie.
 * Ogniwo, które nie ma nic do zgłoszenia, wywołuje super.handle(context).
 */
export abstract class BaseEntryHandler implements EntryHandler {
  private next?: EntryHandler;

  setNext(handler: EntryHandler): EntryHandler {
    this.next = handler;
    return handler;
  }

  async handle(context: EntryContext): Promise<EntryDecision> {
    if (this.next) {
      return this.next.handle(context);
    }
    return this.endOfChain(context);
  }

  /** Koniec łańcucha: wjazd jest dozwolony tylko wtedy, gdy któreś ogniwo ustaliło jego podstawę. */
  private endOfChain(context: EntryContext): EntryDecision {
    if (!context.access) {
      return EntryDecision.refuse(context.plate, RefusalReason.NO_PERMISSION);
    }
    return EntryDecision.grant(context.plate, context.access);
  }
}
