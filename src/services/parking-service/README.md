# parking-service

Uprawnienia, strefy, autoryzacja wjazdu i wyjazdu, sesje postoju (patrz [docs/architektura.md](../../../docs/architektura.md)).

Na razie zawiera moduł `access/` z autoryzacją wjazdu zbudowaną na wzorcu Chain of Responsibility, opisanym w [docs/wzorzec-projektowy.md](../../../docs/wzorzec-projektowy.md). Szkielet NestJS, Prisma i RabbitMQ dojdą w kolejnych etapach; logika modułu nie zależy od nich.

```
pnpm install
pnpm demo        # demo łańcucha autoryzacji wjazdu w konsoli
pnpm typecheck   # kontrola typów TypeScript
```
