import type { ExitDecision } from './domain/exit-decision';
import type { ExitRequest } from './domain/exit-request';

export class ExitAuthorizationService {
  async authorizeExit(_request: ExitRequest): Promise<ExitDecision> {
    throw new Error('Nie zaimplementowano');
  }
}
