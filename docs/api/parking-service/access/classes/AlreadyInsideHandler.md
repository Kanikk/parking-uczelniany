[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / AlreadyInsideHandler

# Class: AlreadyInsideHandler

Ogniwo sprawdzające, czy pojazd nie jest już na parkingu.

Przerywa łańcuch odmową `ALREADY_INSIDE`, gdy pojazd ma otwartą sesję postoju,
dzięki czemu ten sam pojazd nie otworzy drugiej sesji. Taka odmowa trafia do ochrony.
Nie zmienia kontekstu; w przeciwnym razie przekazuje dalej.

## See

 - US-05
 - docs/wzorzec-projektowy.md

## Extends

- [`BaseEntryHandler`](BaseEntryHandler.md)

## Constructors

### Constructor

> **new AlreadyInsideHandler**(`sessions`): `AlreadyInsideHandler`

#### Parameters

##### sessions

[`SessionRepository`](../interfaces/SessionRepository.md)

repozytorium sesji, w którym ogniwo szuka otwartej sesji pojazdu

#### Returns

`AlreadyInsideHandler`

#### Overrides

[`BaseEntryHandler`](BaseEntryHandler.md).[`constructor`](BaseEntryHandler.md#constructor)

## Methods

### handle()

> **handle**(`context`): `Promise`\<[`EntryDecision`](EntryDecision.md)\>

#### Parameters

##### context

[`EntryContext`](EntryContext.md)

kontekst wjazdu ze znormalizowanym numerem

#### Returns

`Promise`\<[`EntryDecision`](EntryDecision.md)\>

odmowa `ALREADY_INSIDE` albo decyzja dalszej części łańcucha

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
