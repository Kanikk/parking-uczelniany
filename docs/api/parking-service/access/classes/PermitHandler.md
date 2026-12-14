[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / PermitHandler

# Class: PermitHandler

Ogniwo sprawdzające aktywne uprawnienie do parkowania (abonament).

Jeśli pojazd nie ma jeszcze przyznanego dostępu i istnieje dla niego uprawnienie
o statusie `ACTIVE`, ważne co najmniej do dnia wjazdu włącznie, ustawia
`context.access` na typ `PERMIT` w strefie z uprawnienia. Nigdy nie przerywa
łańcucha - decyzję o odmowie podejmuje [AccessRequiredHandler](AccessRequiredHandler.md).

## See

 - US-04, US-05
 - docs/wzorzec-projektowy.md

## Extends

- [`BaseEntryHandler`](BaseEntryHandler.md)

## Constructors

### Constructor

> **new PermitHandler**(`permits`): `PermitHandler`

#### Parameters

##### permits

[`PermitRepository`](../interfaces/PermitRepository.md)

repozytorium, z którego ogniwo pobiera uprawnienia danego pojazdu

#### Returns

`PermitHandler`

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
