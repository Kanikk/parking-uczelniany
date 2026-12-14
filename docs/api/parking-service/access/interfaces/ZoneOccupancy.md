[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / ZoneOccupancy

# Interface: ZoneOccupancy

Licznik wolnych miejsc w strefach.

## Methods

### getFreeSpots()

> **getFreeSpots**(`zoneId`): `Promise`\<`number`\>

Zwraca liczbę wolnych miejsc w strefie.

#### Parameters

##### zoneId

`string`

identyfikator strefy

#### Returns

`Promise`\<`number`\>

liczba wolnych miejsc; `0` dla nieznanej strefy

***

### release()

> **release**(`zoneId`): `Promise`\<`void`\>

Zwalnia jedno miejsce w strefie (zwiększa liczbę wolnych miejsc o 1).

#### Parameters

##### zoneId

`string`

identyfikator strefy

#### Returns

`Promise`\<`void`\>

#### See

US-06

***

### tryOccupy()

> **tryOccupy**(`zoneId`): `Promise`\<`boolean`\>

Zajmuje jedno miejsce w strefie, jeśli jest wolne.
Sprawdzenie i zajęcie odbywają się w jednym kroku, co chroni
przed sytuacją, w której dwa pojazdy zajmują to samo ostatnie miejsce.

#### Parameters

##### zoneId

`string`

identyfikator strefy

#### Returns

`Promise`\<`boolean`\>

`true`, jeśli miejsce zostało zajęte; `false`, jeśli nie było wolnych miejsc
