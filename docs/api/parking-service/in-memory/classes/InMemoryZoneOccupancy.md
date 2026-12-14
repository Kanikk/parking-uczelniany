[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [in-memory](../README.md) / InMemoryZoneOccupancy

# Class: InMemoryZoneOccupancy

Licznik wolnych miejsc trzymany w pamięci.

## Implements

- [`ZoneOccupancy`](../../access/interfaces/ZoneOccupancy.md)

## Constructors

### Constructor

> **new InMemoryZoneOccupancy**(`freeSpotsByZone`): `InMemoryZoneOccupancy`

#### Parameters

##### freeSpotsByZone

`Record`\<`string`, `number`\>

początkowa liczba wolnych miejsc w każdej strefie, np. `{ A: 2, B: 0 }`

#### Returns

`InMemoryZoneOccupancy`

## Methods

### getFreeSpots()

> **getFreeSpots**(`zoneId`): `Promise`\<`number`\>

Odczytuje licznik strefy; dla nieznanej strefy zwraca 0.

#### Parameters

##### zoneId

`string`

#### Returns

`Promise`\<`number`\>

#### Implementation of

[`ZoneOccupancy`](../../access/interfaces/ZoneOccupancy.md).[`getFreeSpots`](../../access/interfaces/ZoneOccupancy.md#getfreespots)

***

### release()

> **release**(`zoneId`): `Promise`\<`void`\>

Zwiększa licznik strefy o 1.

#### Parameters

##### zoneId

`string`

#### Returns

`Promise`\<`void`\>

#### Implementation of

[`ZoneOccupancy`](../../access/interfaces/ZoneOccupancy.md).[`release`](../../access/interfaces/ZoneOccupancy.md#release)

***

### tryOccupy()

> **tryOccupy**(`zoneId`): `Promise`\<`boolean`\>

Zmniejsza licznik strefy o 1, jeśli jest większy od 0.

#### Parameters

##### zoneId

`string`

#### Returns

`Promise`\<`boolean`\>

#### Implementation of

[`ZoneOccupancy`](../../access/interfaces/ZoneOccupancy.md).[`tryOccupy`](../../access/interfaces/ZoneOccupancy.md#tryoccupy)
