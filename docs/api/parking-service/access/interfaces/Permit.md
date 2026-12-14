[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / Permit

# Interface: Permit

Uprawnienie do parkowania pojazdu w jednej strefie.

## See

US-04, UC-04

## Properties

### id

> **id**: `string`

Identyfikator uprawnienia.

***

### plate

> **plate**: `string`

Numer rejestracyjny w postaci kanonicznej (zob. [normalizePlate](../functions/normalizePlate.md)).

***

### status

> **status**: [`PermitStatus`](../type-aliases/PermitStatus.md)

Aktualny status uprawnienia.

***

### validUntil

> **validUntil**: `string`

Ostatni dzień ważności (włącznie).

***

### zoneId

> **zoneId**: `string`

Strefa, w której pojazd może parkować.
