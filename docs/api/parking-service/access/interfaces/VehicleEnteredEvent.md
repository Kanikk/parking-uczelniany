[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / VehicleEnteredEvent

# Interface: VehicleEnteredEvent

Zdarzenie publikowane po wjeździe pojazdu na parking.

## See

docs/architektura.md, sekcja 3

## Properties

### accessType

> **accessType**: [`AccessType`](../type-aliases/AccessType.md)

Podstawa wjazdu.

***

### at

> **at**: `string`

Chwila wjazdu w formacie ISO 8601.

***

### gateId

> **gateId**: `string`

Brama wjazdowa.

***

### plate

> **plate**: `string`

Numer rejestracyjny pojazdu.

***

### sessionId

> **sessionId**: `string`

Identyfikator otwartej sesji postoju.

***

### type

> **type**: `"vehicle.entered"`

Typ zdarzenia.

***

### zoneId

> **zoneId**: `string`

Strefa, do której pojazd wjechał.
