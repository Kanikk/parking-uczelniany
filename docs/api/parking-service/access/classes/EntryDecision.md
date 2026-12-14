[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / EntryDecision

# Class: EntryDecision

Wynik autoryzacji wjazdu: zgoda albo odmowa z powodem.
Obiekt jest niezmienny - metody zwracają nowe instancje.
Tworzy się go wyłącznie metodami [EntryDecision.grant](#grant) i [EntryDecision.refuse](#refuse).

## Properties

### access?

> `readonly` `optional` **access?**: [`GrantedAccess`](../interfaces/GrantedAccess.md)

Przyznany dostęp; ustawiony tylko przy zgodzie.

***

### allowed

> `readonly` **allowed**: `boolean`

Czy szlaban ma zostać podniesiony.

***

### freeSpotsLeft?

> `readonly` `optional` **freeSpotsLeft?**: `number`

Liczba wolnych miejsc w strefie po wjeździe; do pokazania na bramie (UC-06 krok 7).

***

### plate

> `readonly` **plate**: `string`

Numer rejestracyjny, którego dotyczy decyzja.

***

### reason?

> `readonly` `optional` **reason?**: [`RefusalReason`](../enumerations/RefusalReason.md)

Powód odmowy; ustawiony tylko przy odmowie.

***

### sessionId?

> `readonly` `optional` **sessionId?**: `string`

Identyfikator otwartej sesji postoju; ustawiany po zapisaniu wjazdu.

## Accessors

### message

#### Get Signature

> **get** **message**(): `string`

Komunikat dla kierowcy wyświetlany na urządzeniu wjazdowym.

##### Returns

`string`

***

### needsAttention

#### Get Signature

> **get** **needsAttention**(): `boolean`

Czy odmowa ma trafić jako zgłoszenie do panelu ochrony.

##### Returns

`boolean`

## Methods

### withSession()

> **withSession**(`sessionId`, `freeSpotsLeft`): `EntryDecision`

Uzupełnia decyzję o dane zapisanej sesji postoju.

#### Parameters

##### sessionId

`string`

identyfikator otwartej sesji

##### freeSpotsLeft

`number`

liczba wolnych miejsc w strefie po wjeździe

#### Returns

`EntryDecision`

nowa decyzja; bieżący obiekt pozostaje bez zmian

***

### grant()

> `static` **grant**(`plate`, `access`): `EntryDecision`

Tworzy decyzję o zgodzie na wjazd.

#### Parameters

##### plate

`string`

numer rejestracyjny w postaci kanonicznej

##### access

[`GrantedAccess`](../interfaces/GrantedAccess.md)

przyznany dostęp (podstawa i strefa)

#### Returns

`EntryDecision`

decyzja z `allowed === true`

***

### refuse()

> `static` **refuse**(`plate`, `reason`): `EntryDecision`

Tworzy decyzję o odmowie wjazdu.

#### Parameters

##### plate

`string`

numer rejestracyjny (przy błędnym formacie - w postaci po normalizacji)

##### reason

[`RefusalReason`](../enumerations/RefusalReason.md)

powód odmowy

#### Returns

`EntryDecision`

decyzja z `allowed === false`
