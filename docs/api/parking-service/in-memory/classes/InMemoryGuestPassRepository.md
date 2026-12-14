[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [in-memory](../README.md) / InMemoryGuestPassRepository

# Class: InMemoryGuestPassRepository

Repozytorium przepustek gości trzymane w pamięci.

## Implements

- [`GuestPassRepository`](../../access/interfaces/GuestPassRepository.md)

## Constructors

### Constructor

> **new InMemoryGuestPassRepository**(`passes?`): `InMemoryGuestPassRepository`

#### Parameters

##### passes?

[`GuestPass`](../../access/interfaces/GuestPass.md)[] = `[]`

początkowa lista przepustek

#### Returns

`InMemoryGuestPassRepository`

## Methods

### findByPlate()

> **findByPlate**(`plate`): `Promise`\<[`GuestPass`](../../access/interfaces/GuestPass.md)[]\>

Zwraca przepustki z listy, których numer rejestracyjny jest równy podanemu.

#### Parameters

##### plate

`string`

#### Returns

`Promise`\<[`GuestPass`](../../access/interfaces/GuestPass.md)[]\>

#### Implementation of

[`GuestPassRepository`](../../access/interfaces/GuestPassRepository.md).[`findByPlate`](../../access/interfaces/GuestPassRepository.md#findbyplate)
