[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / ExitRefusalReason

# Enumeration: ExitRefusalReason

Powód odmowy wyjazdu. Każda odmowa wyjazdu trafia do ochrony,
bo pojazd stoi przed zamkniętym szlabanem i ktoś musi wyjaśnić sytuację.

## See

US-06, UC-07

## Enumeration Members

### EXIT\_BEFORE\_ENTRY

> **EXIT\_BEFORE\_ENTRY**: `"EXIT_BEFORE_ENTRY"`

Czas wyjazdu jest wcześniejszy niż czas wjazdu z sesji (błędne dane z bramy).

***

### INVALID\_PLATE

> **INVALID\_PLATE**: `"INVALID_PLATE"`

Numer rejestracyjny ma niepoprawny format (tablica nierozpoznana).

***

### NO\_OPEN\_SESSION

> **NO\_OPEN\_SESSION**: `"NO_OPEN_SESSION"`

Pojazd nie ma otwartej sesji postoju (np. wjechał bez rejestracji wjazdu).
