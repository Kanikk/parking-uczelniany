[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / EntryAuthorizationService

# Class: EntryAuthorizationService

Serwis aplikacyjny obsługujący wjazd pojazdu (UC-06).

Najpierw pyta łańcuch ogniw o decyzję. Przy zgodzie zajmuje miejsce w strefie,
zapisuje sesję postoju, publikuje zdarzenie `vehicle.entered` i zwraca decyzję
uzupełnioną o identyfikator sesji i liczbę pozostałych wolnych miejsc.
Przy odmowie niczego nie zapisuje.

## See

 - UC-06, US-05
 - docs/wzorzec-projektowy.md

## Constructors

### Constructor

> **new EntryAuthorizationService**(`chain`, `sessions`, `occupancy`, `events`): `EntryAuthorizationService`

#### Parameters

##### chain

[`EntryHandler`](../interfaces/EntryHandler.md)

pierwsze ogniwo łańcucha autoryzacji (zwykle z [EntryChainFactory.build](EntryChainFactory.md#build))

##### sessions

[`SessionRepository`](../interfaces/SessionRepository.md)

repozytorium, w którym zapisywane są sesje postoju

##### occupancy

[`ZoneOccupancy`](../interfaces/ZoneOccupancy.md)

licznik wolnych miejsc w strefach

##### events

[`EventPublisher`](../interfaces/EventPublisher.md)

publikator zdarzeń dla innych serwisów

#### Returns

`EntryAuthorizationService`

## Methods

### authorizeEntry()

> **authorizeEntry**(`request`): `Promise`\<[`EntryDecision`](EntryDecision.md)\>

Autoryzuje wjazd pojazdu zgłoszonego przez bramę.

Jeśli między sprawdzeniem w łańcuchu a zajęciem miejsca ostatnie miejsce
zajmie inny pojazd, zwraca odmowę `NO_FREE_SPOTS`.

#### Parameters

##### request

[`EntryRequest`](../interfaces/EntryRequest.md)

żądanie wjazdu z bramy

#### Returns

`Promise`\<[`EntryDecision`](EntryDecision.md)\>

decyzja; przy zgodzie z ustawionymi `sessionId` i `freeSpotsLeft`

#### Throws

Error - gdy zapis sesji albo publikacja zdarzenia się nie powiedzie (błąd zależności jest przekazywany dalej)
