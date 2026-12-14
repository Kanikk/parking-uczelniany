[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / ExitAuthorizationService

# Class: ExitAuthorizationService

Serwis aplikacyjny obsługujący wyjazd pojazdu z parkingu (UC-07).

Normalizuje i sprawdza numer rejestracyjny, szuka otwartej sesji postoju
i kontroluje, czy czas wyjazdu nie jest wcześniejszy niż czas wjazdu.
Przy zgodzie zamyka sesję, zwalnia miejsce w strefie i publikuje zdarzenie
`vehicle.exited`. Przy odmowie niczego nie zmienia.

Funkcjonalność powstała metodą TDD; testy: `test/unit/access/exit-authorization.service.spec.ts`.

## See

UC-07, US-06

## Constructors

### Constructor

> **new ExitAuthorizationService**(`sessions`, `occupancy`, `events`): `ExitAuthorizationService`

#### Parameters

##### sessions

[`SessionRepository`](../interfaces/SessionRepository.md)

repozytorium sesji postoju (wyszukanie i zamknięcie sesji)

##### occupancy

[`ZoneOccupancy`](../interfaces/ZoneOccupancy.md)

licznik wolnych miejsc (zwolnienie miejsca po wyjeździe)

##### events

[`EventPublisher`](../interfaces/EventPublisher.md)

publikator zdarzeń dla innych serwisów

#### Returns

`ExitAuthorizationService`

## Methods

### authorizeExit()

> **authorizeExit**(`request`): `Promise`\<[`ExitDecision`](ExitDecision.md)\>

Autoryzuje wyjazd pojazdu zgłoszonego przez bramę wyjazdową.

#### Parameters

##### request

[`ExitRequest`](../interfaces/ExitRequest.md)

żądanie wyjazdu z bramy

#### Returns

`Promise`\<[`ExitDecision`](ExitDecision.md)\>

zgoda z danymi zamkniętej sesji albo odmowa z powodem

#### Throws

Error - gdy zapis w repozytorium albo publikacja zdarzenia się nie powiedzie
