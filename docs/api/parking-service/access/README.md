[**parking-service**](../README.md)

***

[parking-service](../README.md) / access

# access

Moduł `access` serwisu parking-service: autoryzacja wjazdu (łańcuch ogniw, etap 2)
i wyjazdu (etap 3), model domeny oraz porty do repozytoriów i publikacji zdarzeń.

## Enumerations

- [ExitRefusalReason](enumerations/ExitRefusalReason.md)
- [RefusalReason](enumerations/RefusalReason.md)

## Classes

- [AccessRequiredHandler](classes/AccessRequiredHandler.md)
- [AlreadyInsideHandler](classes/AlreadyInsideHandler.md)
- [BaseEntryHandler](classes/BaseEntryHandler.md)
- [EntryAuthorizationService](classes/EntryAuthorizationService.md)
- [EntryChainFactory](classes/EntryChainFactory.md)
- [EntryContext](classes/EntryContext.md)
- [EntryDecision](classes/EntryDecision.md)
- [ExitAuthorizationService](classes/ExitAuthorizationService.md)
- [ExitDecision](classes/ExitDecision.md)
- [FreeSpotsHandler](classes/FreeSpotsHandler.md)
- [GuestPassHandler](classes/GuestPassHandler.md)
- [PermitHandler](classes/PermitHandler.md)
- [PlateFormatHandler](classes/PlateFormatHandler.md)

## Interfaces

- [EntryChainDependencies](interfaces/EntryChainDependencies.md)
- [EntryHandler](interfaces/EntryHandler.md)
- [EntryRequest](interfaces/EntryRequest.md)
- [EventPublisher](interfaces/EventPublisher.md)
- [ExitRequest](interfaces/ExitRequest.md)
- [GrantedAccess](interfaces/GrantedAccess.md)
- [GuestPass](interfaces/GuestPass.md)
- [GuestPassRepository](interfaces/GuestPassRepository.md)
- [NewSession](interfaces/NewSession.md)
- [ParkingSession](interfaces/ParkingSession.md)
- [Permit](interfaces/Permit.md)
- [PermitRepository](interfaces/PermitRepository.md)
- [SessionRepository](interfaces/SessionRepository.md)
- [VehicleEnteredEvent](interfaces/VehicleEnteredEvent.md)
- [VehicleExitedEvent](interfaces/VehicleExitedEvent.md)
- [ZoneOccupancy](interfaces/ZoneOccupancy.md)

## Type Aliases

- [AccessType](type-aliases/AccessType.md)
- [CalendarDate](type-aliases/CalendarDate.md)
- [GuestPassStatus](type-aliases/GuestPassStatus.md)
- [ParkingEvent](type-aliases/ParkingEvent.md)
- [PermitStatus](type-aliases/PermitStatus.md)

## Functions

- [isValidPlate](functions/isValidPlate.md)
- [normalizePlate](functions/normalizePlate.md)
- [toCalendarDate](functions/toCalendarDate.md)
