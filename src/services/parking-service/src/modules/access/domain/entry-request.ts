import type { AccessType } from './model';

export interface EntryRequest {
  rawPlate: string;
  gateId: string;
  at: Date;
}

export interface GrantedAccess {
  type: AccessType;
  zoneId: string;
}

export class EntryContext {
  plate: string;
  access?: GrantedAccess;

  constructor(readonly request: EntryRequest) {
    this.plate = request.rawPlate;
  }
}
