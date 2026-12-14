[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / ParkingSession

# Interface: ParkingSession

Sesja postoju: czas od wjazdu do wyjazdu jednego pojazdu.
Sesja jest otwarta, dopóki nie ma ustawionego pola `exitedAt`.

## See

US-05, US-06

## Properties

### accessType

> **accessType**: [`AccessType`](../type-aliases/AccessType.md)

Podstawa wjazdu (uprawnienie albo przepustka gościa).

***

### enteredAt

> **enteredAt**: `Date`

Chwila wjazdu.

***

### exitedAt?

> `optional` **exitedAt?**: `Date`

Chwila wyjazdu; brak oznacza, że pojazd jest nadal na parkingu.

***

### gateId

> **gateId**: `string`

Brama, przez którą pojazd wjechał.

***

### id

> **id**: `string`

Identyfikator sesji.

***

### plate

> **plate**: `string`

Numer rejestracyjny pojazdu w postaci kanonicznej.

***

### zoneId

> **zoneId**: `string`

Strefa, w której pojazd parkuje.
