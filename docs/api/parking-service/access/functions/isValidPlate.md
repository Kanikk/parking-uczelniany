[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / isValidPlate

# Function: isValidPlate()

> **isValidPlate**(`plate`): `boolean`

Sprawdza, czy znormalizowany numer rejestracyjny ma poprawny format:
od 4 do 8 znaków, tylko wielkie litery A-Z i cyfry.

## Parameters

### plate

`string`

numer po [normalizePlate](normalizePlate.md)

## Returns

`boolean`

`true`, jeśli format jest poprawny

## Example

```ts
isValidPlate('SB12345'); // true
isValidPlate('S1');      // false - za krótki
```

## See

US-03
