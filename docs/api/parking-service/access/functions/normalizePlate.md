[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / normalizePlate

# Function: normalizePlate()

> **normalizePlate**(`raw`): `string`

Sprowadza numer rejestracyjny do postaci kanonicznej: usuwa spacje i myślniki
oraz zamienia litery na wielkie. W tej postaci numery są porównywane w całym systemie.

## Parameters

### raw

`string`

numer w postaci wpisanej przez użytkownika lub przekazanej przez bramę

## Returns

`string`

numer bez spacji i myślników, zapisany wielkimi literami

## Example

```ts
normalizePlate(' sb 12-345 '); // 'SB12345'
```

## See

US-03
