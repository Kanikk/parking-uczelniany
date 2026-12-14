[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / EntryHandler

# Interface: EntryHandler

Ogniwo łańcucha autoryzacji wjazdu (wzorzec Chain of Responsibility).
Każde ogniwo sprawdza jeden warunek i albo przerywa łańcuch decyzją o odmowie,
albo przekazuje kontekst do następnego ogniwa.

## See

docs/wzorzec-projektowy.md

## Methods

### handle()

> **handle**(`context`): `Promise`\<[`EntryDecision`](../classes/EntryDecision.md)\>

Przetwarza kontekst wjazdu.

#### Parameters

##### context

[`EntryContext`](../classes/EntryContext.md)

kontekst z żądaniem z bramy i danymi ustawionymi przez wcześniejsze ogniwa

#### Returns

`Promise`\<[`EntryDecision`](../classes/EntryDecision.md)\>

decyzja o wjeździe (zgoda albo odmowa z powodem)

***

### setNext()

> **setNext**(`handler`): `EntryHandler`

Ustawia następne ogniwo łańcucha.

#### Parameters

##### handler

`EntryHandler`

ogniwo, które dostanie kontekst po bieżącym

#### Returns

`EntryHandler`

przekazane ogniwo, co pozwala łączyć wywołania: `a.setNext(b).setNext(c)`
