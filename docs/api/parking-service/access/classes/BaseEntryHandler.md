[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / BaseEntryHandler

# Abstract Class: BaseEntryHandler

Bazowa implementacja ogniwa: przechowuje referencję do następnego ogniwa
i domyślnie przekazuje mu kontekst. Konkretne ogniwa nadpisują [BaseEntryHandler.handle](#handle)
i wywołują `super.handle(context)`, gdy chcą przekazać kontekst dalej.

Jeśli ogniwo jest ostatnie, łańcuch kończy się decyzją: zgoda, gdy w kontekście
jest przyznany dostęp, albo odmowa `NO_PERMISSION`, gdy go nie ma.

## See

docs/wzorzec-projektowy.md

## Extended by

- [`PlateFormatHandler`](PlateFormatHandler.md)
- [`AlreadyInsideHandler`](AlreadyInsideHandler.md)
- [`PermitHandler`](PermitHandler.md)
- [`GuestPassHandler`](GuestPassHandler.md)
- [`AccessRequiredHandler`](AccessRequiredHandler.md)
- [`FreeSpotsHandler`](FreeSpotsHandler.md)

## Implements

- [`EntryHandler`](../interfaces/EntryHandler.md)

## Constructors

### Constructor

> **new BaseEntryHandler**(): `BaseEntryHandler`

#### Returns

`BaseEntryHandler`

## Methods

### handle()

> **handle**(`context`): `Promise`\<[`EntryDecision`](EntryDecision.md)\>

Przekazuje kontekst do następnego ogniwa, a na końcu łańcucha wydaje decyzję
na podstawie `context.access`.

#### Parameters

##### context

[`EntryContext`](EntryContext.md)

kontekst wjazdu

#### Returns

`Promise`\<[`EntryDecision`](EntryDecision.md)\>

decyzja następnego ogniwa albo decyzja końca łańcucha

#### Implementation of

[`EntryHandler`](../interfaces/EntryHandler.md).[`handle`](../interfaces/EntryHandler.md#handle)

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

#### Implementation of

[`EntryHandler`](../interfaces/EntryHandler.md).[`setNext`](../interfaces/EntryHandler.md#setnext)
