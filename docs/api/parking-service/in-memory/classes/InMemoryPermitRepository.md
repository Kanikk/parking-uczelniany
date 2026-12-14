[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [in-memory](../README.md) / InMemoryPermitRepository

# Class: InMemoryPermitRepository

Repozytorium uprawnień trzymane w pamięci.

## Implements

- [`PermitRepository`](../../access/interfaces/PermitRepository.md)

## Constructors

### Constructor

> **new InMemoryPermitRepository**(`permits?`): `InMemoryPermitRepository`

#### Parameters

##### permits?

[`Permit`](../../access/interfaces/Permit.md)[] = `[]`

początkowa lista uprawnień

#### Returns

`InMemoryPermitRepository`

## Methods

### findByPlate()

> **findByPlate**(`plate`): `Promise`\<[`Permit`](../../access/interfaces/Permit.md)[]\>

Zwraca uprawnienia z listy, których numer rejestracyjny jest równy podanemu.

#### Parameters

##### plate

`string`

#### Returns

`Promise`\<[`Permit`](../../access/interfaces/Permit.md)[]\>

#### Implementation of

[`PermitRepository`](../../access/interfaces/PermitRepository.md).[`findByPlate`](../../access/interfaces/PermitRepository.md#findbyplate)
