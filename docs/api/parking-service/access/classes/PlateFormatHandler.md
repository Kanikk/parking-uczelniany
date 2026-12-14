[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / PlateFormatHandler

# Class: PlateFormatHandler

Pierwsze ogniwo łańcucha: normalizuje numer rejestracyjny i sprawdza jego format.

Zawsze ustawia `context.plate` na numer w postaci kanonicznej.
Przerywa łańcuch odmową `INVALID_PLATE`, gdy numer ma niepoprawny format
(odpowiednik "tablica nierozpoznana", UC-06 sytuacja 2a). W przeciwnym razie przekazuje dalej.

## See

 - US-03
 - docs/wzorzec-projektowy.md

## Extends

- [`BaseEntryHandler`](BaseEntryHandler.md)

## Constructors

### Constructor

> **new PlateFormatHandler**(): `PlateFormatHandler`

#### Returns

`PlateFormatHandler`

#### Inherited from

[`BaseEntryHandler`](BaseEntryHandler.md).[`constructor`](BaseEntryHandler.md#constructor)

## Methods

### handle()

> **handle**(`context`): `Promise`\<[`EntryDecision`](EntryDecision.md)\>

#### Parameters

##### context

[`EntryContext`](EntryContext.md)

kontekst wjazdu; `context.request.rawPlate` to numer z bramy

#### Returns

`Promise`\<[`EntryDecision`](EntryDecision.md)\>

odmowa `INVALID_PLATE` albo decyzja dalszej części łańcucha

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
