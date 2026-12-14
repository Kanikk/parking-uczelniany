[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / PermitRepository

# Interface: PermitRepository

Dostęp do uprawnień do parkowania.

## Methods

### findByPlate()

> **findByPlate**(`plate`): `Promise`\<[`Permit`](Permit.md)[]\>

Zwraca wszystkie uprawnienia pojazdu, niezależnie od statusu i daty ważności.

#### Parameters

##### plate

`string`

numer rejestracyjny w postaci kanonicznej

#### Returns

`Promise`\<[`Permit`](Permit.md)[]\>

lista uprawnień (pusta, gdy pojazd nie ma żadnego)
