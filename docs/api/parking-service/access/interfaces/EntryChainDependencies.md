[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / EntryChainDependencies

# Interface: EntryChainDependencies

Zależności potrzebne ogniwom łańcucha autoryzacji wjazdu.

## Properties

### guestPasses

> **guestPasses**: [`GuestPassRepository`](GuestPassRepository.md)

Repozytorium przepustek gości, używane przez [GuestPassHandler](../classes/GuestPassHandler.md).

***

### occupancy

> **occupancy**: [`ZoneOccupancy`](ZoneOccupancy.md)

Licznik wolnych miejsc, używany przez [FreeSpotsHandler](../classes/FreeSpotsHandler.md).

***

### permits

> **permits**: [`PermitRepository`](PermitRepository.md)

Repozytorium uprawnień, używane przez [PermitHandler](../classes/PermitHandler.md).

***

### sessions

> **sessions**: [`SessionRepository`](SessionRepository.md)

Repozytorium sesji postoju, używane przez [AlreadyInsideHandler](../classes/AlreadyInsideHandler.md).
