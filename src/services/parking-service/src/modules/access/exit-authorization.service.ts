import { ExitRefusalReason, type ExitDecision } from './domain/exit-decision';
import type { ExitRequest } from './domain/exit-request';
import { isValidPlate } from './domain/plate';

export class ExitAuthorizationService {
  async authorizeExit(request: ExitRequest): Promise<ExitDecision> {
    const plate = request.rawPlate;
    if (!isValidPlate(plate)) {
      return { allowed: false, plate, reason: ExitRefusalReason.INVALID_PLATE, needsAttention: true };
    }
    throw new Error('Nie zaimplementowano');
  }
}
