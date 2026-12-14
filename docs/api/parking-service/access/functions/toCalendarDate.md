[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / toCalendarDate

# Function: toCalendarDate()

> **toCalendarDate**(`moment`): `string`

Zamienia chwilę w czasie na datę kalendarzową w czasie lokalnym.

## Parameters

### moment

`Date`

chwila, np. czas wjazdu pojazdu

## Returns

`string`

data w formacie `RRRR-MM-DD` z zerami wiodącymi

## Example

```ts
toCalendarDate(new Date(2026, 0, 5, 12, 0)); // '2026-01-05'
```
