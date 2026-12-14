/*
 * Demo autoryzacji wjazdu (łańcuch) i wyjazdu
 * Uruchomienie: pnpm install && pnpm demo
 */
import {
  EntryAuthorizationService,
  EntryChainFactory,
  ExitAuthorizationService,
  type EntryDecision,
} from '../src/modules/access';
import {
  InMemoryEventPublisher,
  InMemoryGuestPassRepository,
  InMemoryPermitRepository,
  InMemorySessionRepository,
  InMemoryZoneOccupancy,
} from '../src/modules/access/infrastructure/in-memory/in-memory-adapters';

const NOW = new Date(2026, 11, 3, 8, 15);

const permits = new InMemoryPermitRepository([
  { id: 'P-1', plate: 'SB12345', zoneId: 'A', status: 'ACTIVE', validUntil: '2027-06-30' },
  { id: 'P-2', plate: 'SBI9876', zoneId: 'A', status: 'REVOKED', validUntil: '2027-06-30' },
  { id: 'P-3', plate: 'KR5555', zoneId: 'B', status: 'ACTIVE', validUntil: '2027-01-31' },
  { id: 'P-4', plate: 'WA1111', zoneId: 'A', status: 'ACTIVE', validUntil: '2026-11-30' },
]);
const guestPasses = new InMemoryGuestPassRepository([
  { id: 'G-1', plate: 'SK7GOSC', zoneId: 'A', status: 'ISSUED', visitDate: '2026-12-03' },
  { id: 'G-2', plate: 'SK8GOSC', zoneId: 'A', status: 'ISSUED', visitDate: '2026-12-04' },
]);
const sessions = new InMemorySessionRepository();
const occupancy = new InMemoryZoneOccupancy({ A: 2, B: 0 });
const events = new InMemoryEventPublisher();

const chain = EntryChainFactory.build({ permits, guestPasses, sessions, occupancy });
const service = new EntryAuthorizationService(chain, sessions, occupancy, events);
const exitService = new ExitAuthorizationService(sessions, occupancy, events);

const scenarios: Array<[opis: string, tablica: string]> = [
  ['Kierowca z aktywnym uprawnieniem, numer wpisany ze spacją', 'sb 12345'],
  ['Ten sam pojazd próbuje wjechać drugi raz', 'SB12345'],
  ['Numer za krótki (błędny odczyt)', 'S1'],
  ['Uprawnienie cofnięte przez administratora', 'SBI9876'],
  ['Uprawnienie wygasło (ważne do 30.11)', 'WA1111'],
  ['Gość w dniu wizyty', 'SK7GOSC'],
  ['Gość dzień przed wizytą', 'SK8GOSC'],
  ['Uprawnienie do strefy B, w której nie ma miejsc', 'KR5555'],
  ['Nieznany pojazd', 'BBI0000'],
];

function describe(decision: EntryDecision): string {
  if (decision.allowed) {
    const via = decision.access?.type === 'GUEST_PASS' ? 'przepustka gościa' : 'uprawnienie';
    return `SZLABAN PODNIESIONY  strefa ${decision.access?.zoneId} (${via}), wolne miejsca: ${decision.freeSpotsLeft}`;
  }
  const flag = decision.needsAttention ? '  -> zgłoszenie do ochrony' : '';
  return `ODMOWA               ${decision.message}${flag}`;
}

async function main(): Promise<void> {
  console.log('Autoryzacja wjazdu - Chain of Responsibility');
  console.log('Łańcuch: format tablicy -> już na parkingu -> uprawnienie -> przepustka gościa -> wymagana podstawa -> wolne miejsca\n');

  for (const [opis, tablica] of scenarios) {
    const decision = await service.authorizeEntry({ rawPlate: tablica, gateId: 'BRAMA-1', at: NOW });
    console.log(`${opis}\n  odczyt "${tablica}" -> ${decision.plate}\n  ${describe(decision)}\n`);
  }

  console.log('Autoryzacja wyjazdu');
  const LATER = new Date(2026, 11, 3, 16, 30);
  const exits: Array<[opis: string, tablica: string]> = [
    ['Kierowca wyjeżdża po pracy', 'SB12345'],
    ['Ten sam pojazd drugi raz przy bramie wyjazdowej', 'SB12345'],
    ['Pojazd, który nie wjechał przez system', 'BBI0000'],
  ];
  for (const [opis, tablica] of exits) {
    const decision = await exitService.authorizeExit({ rawPlate: tablica, gateId: 'BRAMA-WYJAZD', at: LATER });
    const result = decision.allowed
      ? `SZLABAN PODNIESIONY  strefa ${decision.zoneId}, wolne miejsca: ${decision.freeSpotsLeft}`
      : `ODMOWA               ${decision.message}  -> zgłoszenie do ochrony`;
    console.log(`${opis}\n  odczyt "${tablica}" -> ${decision.plate}\n  ${result}\n`);
  }

  const open = sessions.sessions.filter((s) => !s.exitedAt).length;
  console.log(`Sesje postoju: ${sessions.sessions.length}, w tym otwarte: ${open}`);
  console.log(`Opublikowane zdarzenia: ${events.published.map((e) => `${e.type}(${e.plate})`).join(', ')}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
