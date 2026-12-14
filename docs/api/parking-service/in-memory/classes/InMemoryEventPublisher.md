[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [in-memory](../README.md) / InMemoryEventPublisher

# Class: InMemoryEventPublisher

Publikator zdarzeń, który zapamiętuje zdarzenia zamiast je wysyłać.

## Implements

- [`EventPublisher`](../../access/interfaces/EventPublisher.md)

## Constructors

### Constructor

> **new InMemoryEventPublisher**(): `InMemoryEventPublisher`

#### Returns

`InMemoryEventPublisher`

## Properties

### published

> `readonly` **published**: [`ParkingEvent`](../../access/type-aliases/ParkingEvent.md)[] = `[]`

Opublikowane zdarzenia w kolejności publikacji.

## Methods

### publish()

> **publish**(`event`): `Promise`\<`void`\>

Dopisuje zdarzenie do listy `published`.

#### Parameters

##### event

[`ParkingEvent`](../../access/type-aliases/ParkingEvent.md)

#### Returns

`Promise`\<`void`\>

#### Implementation of

[`EventPublisher`](../../access/interfaces/EventPublisher.md).[`publish`](../../access/interfaces/EventPublisher.md#publish)
