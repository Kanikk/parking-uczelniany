[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / AccessRequiredHandler

# Class: AccessRequiredHandler

Ogniwo wymagające podstawy wjazdu.

Przerywa łańcuch odmową `NO_PERMISSION`, gdy żadne wcześniejsze ogniwo nie ustawiło
`context.access` (pojazd nie ma ważnego uprawnienia ani przepustki, UC-06 sytuacja 3b).
Taka odmowa trafia do ochrony. W przeciwnym razie przekazuje dalej.

## See

 - US-05, US-07
 - docs/wzorzec-projektowy.md

## Extends

- [`BaseEntryHandler`](BaseEntryHandler.md)

## Constructors

### Constructor

> **new AccessRequiredHandler**(): `AccessRequiredHandler`

#### Returns

`AccessRequiredHandler`

#### Inherited from

[`BaseEntryHandler`](BaseEntryHandler.md).[`constructor`](BaseEntryHandler.md#constructor)

## Methods

### handle()

> **handle**(`context`): `Promise`\<[`EntryDecision`](EntryDecision.md)\>

#### Parameters

##### context

[`EntryContext`](EntryContext.md)

kontekst wjazdu po ogniwach uprawnień i przepustek

#### Returns

`Promise`\<[`EntryDecision`](EntryDecision.md)\>

odmowa `NO_PERMISSION` albo decyzja dalszej części łańcucha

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
