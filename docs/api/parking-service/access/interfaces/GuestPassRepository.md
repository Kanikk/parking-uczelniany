[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / GuestPassRepository

# Interface: GuestPassRepository

Dostęp do przepustek gości.

## Methods

### findByPlate()

> **findByPlate**(`plate`): `Promise`\<[`GuestPass`](GuestPass.md)[]\>

Zwraca wszystkie przepustki wydane dla pojazdu, niezależnie od statusu i dnia wizyty.

#### Parameters

##### plate

`string`

numer rejestracyjny w postaci kanonicznej

#### Returns

`Promise`\<[`GuestPass`](GuestPass.md)[]\>

lista przepustek (pusta, gdy pojazd nie ma żadnej)
