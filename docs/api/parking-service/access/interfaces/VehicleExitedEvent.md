[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / VehicleExitedEvent

# Interface: VehicleExitedEvent

Zdarzenie publikowane po wyjeździe pojazdu z parkingu.

## See

docs/architektura.md, sekcja 3

## Properties

### at

> **at**: `string`

Chwila wyjazdu w formacie ISO 8601.

***

### gateId

> **gateId**: `string`

Brama wyjazdowa.

***

### plate

> **plate**: `string`

Numer rejestracyjny pojazdu.

***

### sessionId

> **sessionId**: `string`

Identyfikator zamkniętej sesji postoju.

***

### type

> **type**: `"vehicle.exited"`

Typ zdarzenia.

***

### zoneId

> **zoneId**: `string`

Strefa, w której zwolniono miejsce.
