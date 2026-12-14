export enum ExitRefusalReason {
  INVALID_PLATE = 'INVALID_PLATE',
}

export interface ExitDecision {
  allowed: boolean;
  plate: string;
  reason?: ExitRefusalReason;
  needsAttention: boolean;
}
