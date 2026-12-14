[**parking-service**](../../README.md)

***

[parking-service](../../README.md) / [access](../README.md) / PermitStatus

# Type Alias: PermitStatus

> **PermitStatus** = `"ACTIVE"` \| `"REVOKED"` \| `"EXPIRED"`

Status uprawnienia do parkowania.
- `ACTIVE` - uprawnienie obowiązuje (o ile nie minęła data `validUntil`),
- `REVOKED` - cofnięte przez administratora,
- `EXPIRED` - oznaczone jako wygasłe.
