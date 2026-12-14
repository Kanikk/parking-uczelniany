[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / FreeSpotsHandler

# Class: FreeSpotsHandler

Ogniwo sprawdzające wolne miejsca w strefie przyznanego dostępu.

Przerywa łańcuch odmową `NO_FREE_SPOTS`, gdy w strefie nie ma wolnych miejsc
(UC-06 scenariusz 4a). Ta odmowa nie trafia do ochrony. Samo ogniwo miejsca
nie zajmuje - robi to [EntryAuthorizationService](EntryAuthorizationService.md) po zakończeniu łańcucha.
Gdy dostęp nie został przyznany, przekazuje dalej bez sprawdzania.

## See

 - US-05, US-08
 - docs/wzorzec-projektowy.md

## Extends

- [`BaseEntryHandler`](BaseEntryHandler.md)

## Constructors

### Constructor

> **new FreeSpotsHandler**(`occupancy`): `FreeSpotsHandler`

#### Parameters

##### occupancy

[`ZoneOccupancy`](../interfaces/ZoneOccupancy.md)

licznik wolnych miejsc w strefach

#### Returns

`FreeSpotsHandler`

#### Overrides

[`BaseEntryHandler`](BaseEntryHandler.md).[`constructor`](BaseEntryHandler.md#constructor)

## Methods

### handle()

> **handle**(`context`): `Promise`\<[`EntryDecision`](EntryDecision.md)\>

#### Parameters

##### context

[`EntryContext`](EntryContext.md)

kontekst wjazdu z przyznanym dostępem

#### Returns

`Promise`\<[`EntryDecision`](EntryDecision.md)\>

odmowa `NO_FREE_SPOTS` albo decyzja dalszej części łańcucha

#### Overrides

[`BaseEntryHandler`](BaseEntryHandler.md).[`handle`](BaseEntryHandler.md#handle)

***

### setNext()

> **setNext**(`handler`): [`EntryHandler`](../interfaces/EntryHandler.md)

Ustawia następne ogniwo łańcucha.

#### Parameters

##### handler

[`EntryHandler`](../interfaces/EntryHandler.md)

ogniwo, które dostanie kontekst po bieżącym

#### Returns

[`EntryHandler`](../interfaces/EntryHandler.md)

przekazane ogniwo, co pozwala łączyć wywołania: `a.setNext(b).setNext(c)`

#### Inherited from

[`BaseEntryHandler`](BaseEntryHandler.md).[`setNext`](BaseEntryHandler.md#setnext)
