[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / EntryChainFactory

# Class: EntryChainFactory

Składa łańcuch autoryzacji wjazdu w jednym miejscu, dzięki czemu kolejność ogniw
jest zdefiniowana raz i nie trzeba jej powtarzać w kodzie, który z łańcucha korzysta.

Kolejność ogniw i powód:
1. [PlateFormatHandler](PlateFormatHandler.md) - bez poprawnego numeru nie ma czego szukać w bazie,
2. [AlreadyInsideHandler](AlreadyInsideHandler.md) - pojazd na parkingu nie może otworzyć drugiej sesji,
3. [PermitHandler](PermitHandler.md) - uprawnienie ma pierwszeństwo przed przepustką,
4. [GuestPassHandler](GuestPassHandler.md) - przepustka gościa, gdy nie ma uprawnienia,
5. [AccessRequiredHandler](AccessRequiredHandler.md) - odmowa, gdy żadna podstawa nie została znaleziona,
6. [FreeSpotsHandler](FreeSpotsHandler.md) - na końcu, bo strefa jest znana dopiero po przyznaniu dostępu.

## See

docs/wzorzec-projektowy.md

## Constructors

### Constructor

> **new EntryChainFactory**(): `EntryChainFactory`

#### Returns

`EntryChainFactory`

## Methods

### build()

> `static` **build**(`deps`): [`EntryHandler`](../interfaces/EntryHandler.md)

Tworzy nowy łańcuch ogniw.

#### Parameters

##### deps

[`EntryChainDependencies`](../interfaces/EntryChainDependencies.md)

repozytoria i licznik miejsc, z których korzystają ogniwa

#### Returns

[`EntryHandler`](../interfaces/EntryHandler.md)

pierwsze ogniwo łańcucha; na nim wywołuje się `handle`
