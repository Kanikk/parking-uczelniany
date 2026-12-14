[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [in-memory](../README.md) / InMemorySessionRepository

# Class: InMemorySessionRepository

Repozytorium sesji postoju trzymane w pamięci.

## Implements

- [`SessionRepository`](../../access/interfaces/SessionRepository.md)

## Constructors

### Constructor

> **new InMemorySessionRepository**(): `InMemorySessionRepository`

#### Returns

`InMemorySessionRepository`

## Properties

### sessions

> `readonly` **sessions**: [`ParkingSession`](../../access/interfaces/ParkingSession.md)[] = `[]`

Wszystkie zapisane sesje; publiczne, żeby testy mogły sprawdzić stan.

## Methods

### close()

> **close**(`sessionId`, `exitedAt`): `Promise`\<[`ParkingSession`](../../access/interfaces/ParkingSession.md)\>

Ustawia czas wyjazdu w sesji z listy; rzuca błąd, gdy sesji nie ma.

#### Parameters

##### sessionId

`string`

##### exitedAt

`Date`

#### Returns

`Promise`\<[`ParkingSession`](../../access/interfaces/ParkingSession.md)\>

#### Implementation of

[`SessionRepository`](../../access/interfaces/SessionRepository.md).[`close`](../../access/interfaces/SessionRepository.md#close)

***

### findOpenByPlate()

> **findOpenByPlate**(`plate`): `Promise`\<[`ParkingSession`](../../access/interfaces/ParkingSession.md) \| `null`\>

Szuka w liście sesji pojazdu bez ustawionego czasu wyjazdu.

#### Parameters

##### plate

`string`

#### Returns

`Promise`\<[`ParkingSession`](../../access/interfaces/ParkingSession.md) \| `null`\>

#### Implementation of

[`SessionRepository`](../../access/interfaces/SessionRepository.md).[`findOpenByPlate`](../../access/interfaces/SessionRepository.md#findopenbyplate)

***

### open()

> **open**(`data`): `Promise`\<[`ParkingSession`](../../access/interfaces/ParkingSession.md)\>

Nadaje sesji losowy identyfikator (UUID) i dopisuje ją do listy.

#### Parameters

##### data

[`NewSession`](../../access/interfaces/NewSession.md)

#### Returns

`Promise`\<[`ParkingSession`](../../access/interfaces/ParkingSession.md)\>

#### Implementation of

[`SessionRepository`](../../access/interfaces/SessionRepository.md).[`open`](../../access/interfaces/SessionRepository.md#open)
