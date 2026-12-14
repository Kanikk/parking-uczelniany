[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / SessionRepository

# Interface: SessionRepository

Dostęp do sesji postoju.

## Methods

### close()

> **close**(`sessionId`, `exitedAt`): `Promise`\<[`ParkingSession`](ParkingSession.md)\>

Zamyka sesję postoju, ustawiając czas wyjazdu.

#### Parameters

##### sessionId

`string`

identyfikator otwartej sesji

##### exitedAt

`Date`

chwila wyjazdu

#### Returns

`Promise`\<[`ParkingSession`](ParkingSession.md)\>

zamknięta sesja

#### Throws

Error - gdy sesja o podanym identyfikatorze nie istnieje

#### See

US-06

***

### findOpenByPlate()

> **findOpenByPlate**(`plate`): `Promise`\<[`ParkingSession`](ParkingSession.md) \| `null`\>

Szuka otwartej sesji postoju pojazdu (bez czasu wyjazdu).

#### Parameters

##### plate

`string`

numer rejestracyjny w postaci kanonicznej

#### Returns

`Promise`\<[`ParkingSession`](ParkingSession.md) \| `null`\>

otwarta sesja albo `null`, gdy pojazdu nie ma na parkingu

***

### open()

> **open**(`session`): `Promise`\<[`ParkingSession`](ParkingSession.md)\>

Zapisuje nową, otwartą sesję postoju.

#### Parameters

##### session

[`NewSession`](NewSession.md)

dane wjazdu

#### Returns

`Promise`\<[`ParkingSession`](ParkingSession.md)\>

zapisana sesja z nadanym identyfikatorem
