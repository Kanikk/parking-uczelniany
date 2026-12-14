[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / GuestPassHandler

# Class: GuestPassHandler

Ogniwo sprawdzające jednorazową przepustkę gościa.

Działa tylko wtedy, gdy wcześniejsze ogniwa nie przyznały dostępu (uprawnienie
ma pierwszeństwo). Jeśli pojazd ma przepustkę o statusie `ISSUED` z dniem wizyty
równym dniowi wjazdu, ustawia `context.access` na typ `GUEST_PASS`.
Nigdy nie przerywa łańcucha.

## See

 - US-10
 - docs/wzorzec-projektowy.md

## Extends

- [`BaseEntryHandler`](BaseEntryHandler.md)

## Constructors

### Constructor

> **new GuestPassHandler**(`guestPasses`): `GuestPassHandler`

#### Parameters

##### guestPasses

[`GuestPassRepository`](../interfaces/GuestPassRepository.md)

repozytorium, z którego ogniwo pobiera przepustki danego pojazdu

#### Returns

`GuestPassHandler`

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

decyzja dalszej części łańcucha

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
