export enum ExitRefusalReason {
  INVALID_PLATE = 'INVALID_PLATE',
  NO_OPEN_SESSION = 'NO_OPEN_SESSION',
}

export interface ExitDecision {
  allowed: boolean;
  plate: string;
  reason?: ExitRefusalReason;
  sessionId?: string;
  zoneId?: string;
  freeSpotsLeft?: number;
  needsAttention: boolean;
}
