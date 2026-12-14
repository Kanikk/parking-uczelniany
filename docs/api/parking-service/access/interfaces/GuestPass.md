[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / GuestPass

# Interface: GuestPass

Jednorazowa przepustka gościa, ważna tylko w dniu wizyty.

## See

US-10, UC-09

## Properties

### id

> **id**: `string`

Identyfikator przepustki.

***

### plate

> **plate**: `string`

Numer rejestracyjny pojazdu gościa w postaci kanonicznej.

***

### status

> **status**: [`GuestPassStatus`](../type-aliases/GuestPassStatus.md)

Aktualny status przepustki.

***

### visitDate

> **visitDate**: `string`

Dzień wizyty - jedyny dzień, w którym przepustka uprawnia do wjazdu.

***

### zoneId

> **zoneId**: `string`

Strefa, w której gość może zaparkować.
