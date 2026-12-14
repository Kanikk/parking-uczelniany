export enum ExitRefusalReason {
  INVALID_PLATE = 'INVALID_PLATE',
  NO_OPEN_SESSION = 'NO_OPEN_SESSION',
  EXIT_BEFORE_ENTRY = 'EXIT_BEFORE_ENTRY',
}

const REFUSAL_MESSAGES: Record<ExitRefusalReason, string> = {
  [ExitRefusalReason.INVALID_PLATE]: 'Nierozpoznany numer rejestracyjny',
  [ExitRefusalReason.NO_OPEN_SESSION]: 'Brak otwartej sesji postoju',
  [ExitRefusalReason.EXIT_BEFORE_ENTRY]: 'Czas wyjazdu wcześniejszy niż czas wjazdu',
};

export class ExitDecision {
  private constructor(
    readonly allowed: boolean,
    readonly plate: string,
    readonly reason?: ExitRefusalReason,
    readonly sessionId?: string,
    readonly zoneId?: string,
    readonly freeSpotsLeft?: number,
  ) {}

  static allow(plate: string, sessionId: string, zoneId: string, freeSpotsLeft: number): ExitDecision {
    return new ExitDecision(true, plate, undefined, sessionId, zoneId, freeSpotsLeft);
  }

  static refuse(plate: string, reason: ExitRefusalReason): ExitDecision {
    return new ExitDecision(false, plate, reason);
  }

  get message(): string {
    return this.reason ? REFUSAL_MESSAGES[this.reason] : 'Wyjazd dozwolony';
  }

  get needsAttention(): boolean {
    return this.reason !== undefined;
  }
}
