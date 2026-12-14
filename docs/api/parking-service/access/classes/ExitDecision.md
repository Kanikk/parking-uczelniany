[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / ExitDecision

# Class: ExitDecision

Wynik autoryzacji wyjazdu: zgoda z danymi zamkniętej sesji albo odmowa z powodem.
Obiekt jest niezmienny; tworzy się go metodami [ExitDecision.allow](#allow) i [ExitDecision.refuse](#refuse).

## See

US-06, UC-07

## Properties

### allowed

> `readonly` **allowed**: `boolean`

Czy szlaban wyjazdowy ma zostać podniesiony.

***

### freeSpotsLeft?

> `readonly` `optional` **freeSpotsLeft?**: `number`

Liczba wolnych miejsc w strefie po wyjeździe; ustawiona tylko przy zgodzie.

***

### plate

> `readonly` **plate**: `string`

Numer rejestracyjny w postaci kanonicznej.

***

### reason?

> `readonly` `optional` **reason?**: [`ExitRefusalReason`](../enumerations/ExitRefusalReason.md)

Powód odmowy; ustawiony tylko przy odmowie.

***

### sessionId?

> `readonly` `optional` **sessionId?**: `string`

Identyfikator zamkniętej sesji postoju; ustawiony tylko przy zgodzie.

***

### zoneId?

> `readonly` `optional` **zoneId?**: `string`

Strefa, w której zwolniono miejsce; ustawiona tylko przy zgodzie.

## Accessors

### message

#### Get Signature

> **get** **message**(): `string`

Komunikat wyświetlany na urządzeniu przy bramie wyjazdowej.

##### Returns

`string`

***

### needsAttention

#### Get Signature

> **get** **needsAttention**(): `boolean`

Czy decyzja ma trafić jako zgłoszenie do panelu ochrony (każda odmowa wyjazdu).

##### Returns

`boolean`

## Methods

### allow()

> `static` **allow**(`plate`, `sessionId`, `zoneId`, `freeSpotsLeft`): `ExitDecision`

Tworzy decyzję o zgodzie na wyjazd.

#### Parameters

##### plate

`string`

numer rejestracyjny w postaci kanonicznej

##### sessionId

`string`

identyfikator zamkniętej sesji

##### zoneId

`string`

strefa, w której zwolniono miejsce

##### freeSpotsLeft

`number`

liczba wolnych miejsc w strefie po wyjeździe

#### Returns

`ExitDecision`

decyzja z `allowed === true`

***

### refuse()

> `static` **refuse**(`plate`, `reason`): `ExitDecision`

Tworzy decyzję o odmowie wyjazdu.

#### Parameters

##### plate

`string`

numer rejestracyjny (po normalizacji)

##### reason

[`ExitRefusalReason`](../enumerations/ExitRefusalReason.md)

powód odmowy

#### Returns

`ExitDecision`

decyzja z `allowed === false`
