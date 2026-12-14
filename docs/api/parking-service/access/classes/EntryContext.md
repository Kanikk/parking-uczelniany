[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / EntryContext

# Class: EntryContext

Kontekst przekazywany między ogniwami łańcucha autoryzacji wjazdu.
Ogniwa uzupełniają go po kolei: najpierw numer zostaje znormalizowany,
potem może zostać ustawiony przyznany dostęp.

## See

docs/wzorzec-projektowy.md

## Constructors

### Constructor

> **new EntryContext**(`request`): `EntryContext`

#### Parameters

##### request

[`EntryRequest`](../interfaces/EntryRequest.md)

żądanie wjazdu z bramy; numer jest na początku kopiowany bez zmian

#### Returns

`EntryContext`

## Properties

### access?

> `optional` **access?**: [`GrantedAccess`](../interfaces/GrantedAccess.md)

Dostęp przyznany przez ogniwo uprawnień lub przepustek; brak oznacza "jeszcze bez podstawy".

***

### plate

> **plate**: `string`

Numer rejestracyjny; po ogniwie formatu ma postać kanoniczną.

***

### request

> `readonly` **request**: [`EntryRequest`](../interfaces/EntryRequest.md)

żądanie wjazdu z bramy; numer jest na początku kopiowany bez zmian
