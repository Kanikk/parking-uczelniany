import type { EntryHandler } from './entry-handler';
import type { GuestPassRepository, PermitRepository, SessionRepository, ZoneOccupancy } from '../domain/ports';
import { PlateFormatHandler } from './handlers/plate-format.handler';
import { AlreadyInsideHandler } from './handlers/already-inside.handler';
import { PermitHandler } from './handlers/permit.handler';
import { GuestPassHandler } from './handlers/guest-pass.handler';
import { AccessRequiredHandler } from './handlers/access-required.handler';
import { FreeSpotsHandler } from './handlers/free-spots.handler';

export interface EntryChainDependencies {
  permits: PermitRepository;
  guestPasses: GuestPassRepository;
  sessions: SessionRepository;
  occupancy: ZoneOccupancy;
}

export class EntryChainFactory {
  static build(deps: EntryChainDependencies): EntryHandler {
    const head = new PlateFormatHandler();
    head
      .setNext(new AlreadyInsideHandler(deps.sessions))
      .setNext(new PermitHandler(deps.permits))
      .setNext(new GuestPassHandler(deps.guestPasses))
      .setNext(new AccessRequiredHandler())
      .setNext(new FreeSpotsHandler(deps.occupancy));
    return head;
  }
}
