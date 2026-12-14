[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / EventPublisher

# Interface: EventPublisher

Publikacja zdarzeń domenowych do innych serwisów.

## Methods

### publish()

> **publish**(`event`): `Promise`\<`void`\>

Publikuje zdarzenie.

#### Parameters

##### event

[`ParkingEvent`](../type-aliases/ParkingEvent.md)

zdarzenie do opublikowania

#### Returns

`Promise`\<`void`\>
