/**
 * Moduł `access` serwisu parking-service: autoryzacja wjazdu (łańcuch ogniw, etap 2)
 * i wyjazdu (etap 3), model domeny oraz porty do repozytoriów i publikacji zdarzeń.
 *
 * @module access
 */
export * from './domain/model';
export * from './domain/plate';
export * from './domain/entry-request';
export * from './domain/entry-decision';
export * from './domain/ports';
export * from './chain/entry-handler';
export * from './chain/entry-chain.factory';
export * from './chain/handlers/plate-format.handler';
export * from './chain/handlers/already-inside.handler';
export * from './chain/handlers/permit.handler';
export * from './chain/handlers/guest-pass.handler';
export * from './chain/handlers/access-required.handler';
export * from './chain/handlers/free-spots.handler';
export * from './entry-authorization.service';
export * from './domain/exit-request';
export * from './domain/exit-decision';
export * from './exit-authorization.service';
