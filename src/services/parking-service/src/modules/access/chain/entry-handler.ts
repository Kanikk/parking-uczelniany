import type { EntryContext } from '../domain/entry-request';
import { EntryDecision, RefusalReason } from '../domain/entry-decision';

export interface EntryHandler {
  setNext(handler: EntryHandler): EntryHandler;
  handle(context: EntryContext): Promise<EntryDecision>;
}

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

  private endOfChain(context: EntryContext): EntryDecision {
    if (!context.access) {
      return EntryDecision.refuse(context.plate, RefusalReason.NO_PERMISSION);
    }
    return EntryDecision.grant(context.plate, context.access);
  }
}
