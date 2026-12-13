/*
 * Test funkcjonalny przypadku użycia UC-06 "Wjedź na parking" (docs/przypadki-uzycia.md, sekcja 3).
 *
 * System jest składany tak jak w demo (fabryka łańcucha + serwis + adaptery w pamięci)
 * i wywoływany wyłącznie przez publiczne API: EntryAuthorizationService.authorizeEntry.
 * Asercje sprawdzają warunki końcowe z opisu UC-06, a nie wewnętrzne wywołania.
 * Komentarze Given / When / Then odpowiadają sekcjom Arrange / Act / Assert.
 *
 * Poza zakresem tego testu (należą do gate-service, który powstanie w kolejnych etapach):
 * - 4a.3 zapis zdarzenia odmowy z przyczyną "brak miejsc" (zapisuje go gate-service),
 * - 5a brak potwierdzenia podniesienia szlabanu,
 * - 2b tryb awaryjny bez połączenia z platformą.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { EntryAuthorizationService, EntryChainFactory } from '../../src/modules/access';
import {
  InMemoryEventPublisher,
  InMemoryGuestPassRepository,
  InMemoryPermitRepository,
  InMemorySessionRepository,
  InMemoryZoneOccupancy,
} from '../../src/modules/access/infrastructure/in-memory/in-memory-adapters';
import { entryRequest, TODAY } from '../support/fixtures';

describe('UC-06 Wjedź na parking', () => {
  let sessions: InMemorySessionRepository;
  let occupancy: InMemoryZoneOccupancy;
  let events: InMemoryEventPublisher;
  let system: EntryAuthorizationService;

  beforeEach(() => {
    // Given: strefa A ma 2 wolne miejsca, strefa B jest pełna;
    // SB12345 ma uprawnienie w A, KR5555 w B, SK7GOSC ma przepustkę gościa na dziś.
    const permits = new InMemoryPermitRepository([
      { id: 'P-1', plate: 'SB12345', zoneId: 'A', status: 'ACTIVE', validUntil: '2027-06-30' },
      { id: 'P-3', plate: 'KR5555', zoneId: 'B', status: 'ACTIVE', validUntil: '2027-01-31' },
    ]);
    const guestPasses = new InMemoryGuestPassRepository([
      { id: 'G-1', plate: 'SK7GOSC', zoneId: 'A', status: 'ISSUED', visitDate: TODAY },
    ]);
    sessions = new InMemorySessionRepository();
    occupancy = new InMemoryZoneOccupancy({ A: 2, B: 0 });
    events = new InMemoryEventPublisher();
    const chain = EntryChainFactory.build({ permits, guestPasses, sessions, occupancy });
    system = new EntryAuthorizationService(chain, sessions, occupancy, events);
  });

  it('scenariusz główny (kroki 1-7): kierowca z uprawnieniem wjeżdża, powstaje sesja, ubywa miejsce', async () => {
    // Given - kierowca SB12345 z aktywnym uprawnieniem w strefie A (beforeEach)

    // When - brama BRAMA-1 przekazuje numer wpisany ze spacją i małymi literami
    const decision = await system.authorizeEntry(entryRequest({ rawPlate: 'sb 12345', gateId: 'BRAMA-1' }));

    // Then - szlaban podniesiony, otwarta sesja, liczba wolnych miejsc mniejsza o 1
    expect(decision.allowed).toBe(true);
    expect(decision.message).toBe('Wjazd dozwolony');
    expect(await sessions.findOpenByPlate('SB12345')).toMatchObject({ zoneId: 'A', gateId: 'BRAMA-1' });
    expect(await occupancy.getFreeSpots('A')).toBe(1);
    expect(decision.freeSpotsLeft).toBe(1);
    expect(events.published.map((e) => e.type)).toEqual(['vehicle.entered']);
  });

  it('scenariusz główny dla gościa: przepustka na dziś pozwala wjechać', async () => {
    // Given - gość SK7GOSC z przepustką na dziś (beforeEach)

    // When
    const decision = await system.authorizeEntry(entryRequest({ rawPlate: 'SK7GOSC' }));

    // Then
    expect(decision.allowed).toBe(true);
    expect(decision.access?.type).toBe('GUEST_PASS');
    expect(await sessions.findOpenByPlate('SK7GOSC')).not.toBeNull();
    expect(await occupancy.getFreeSpots('A')).toBe(1);
  });

  it('4a. brak wolnych miejsc: szlaban zamknięty, komunikat "Brak wolnych miejsc", brak sesji', async () => {
    // Given - KR5555 ma uprawnienie w pełnej strefie B (beforeEach)

    // When
    const decision = await system.authorizeEntry(entryRequest({ rawPlate: 'KR5555' }));

    // Then
    expect(decision.allowed).toBe(false);
    expect(decision.message).toBe('Brak wolnych miejsc');
    expect(decision.needsAttention).toBe(false);
    expect(sessions.sessions).toHaveLength(0);
    expect(await occupancy.getFreeSpots('B')).toBe(0);
  });

  it('2a. numer o niepoprawnym formacie: szlaban zamknięty, zgłoszenie do ochrony, liczniki bez zmian', async () => {
    // Given - dowolny stan systemu (beforeEach)

    // When - brama przekazuje za krótki numer
    const decision = await system.authorizeEntry(entryRequest({ rawPlate: 'S1' }));

    // Then
    expect(decision.allowed).toBe(false);
    expect(decision.needsAttention).toBe(true);
    expect(sessions.sessions).toHaveLength(0);
    expect(await occupancy.getFreeSpots('A')).toBe(2);
    expect(events.published).toHaveLength(0);
  });

  it('3b. pojazd bez ważnego uprawnienia: szlaban zamknięty, zgłoszenie do ochrony', async () => {
    // Given - pojazd BBI0000 nie ma uprawnienia ani przepustki

    // When
    const decision = await system.authorizeEntry(entryRequest({ rawPlate: 'BBI0000' }));

    // Then
    expect(decision.allowed).toBe(false);
    expect(decision.message).toBe('Brak uprawnienia do wjazdu');
    expect(decision.needsAttention).toBe(true);
    expect(sessions.sessions).toHaveLength(0);
  });

  it('3a. pojazd z otwartą sesją: odmowa i zgłoszenie do ochrony, nadal jedna sesja', async () => {
    // Given - SB12345 już wjechał
    await system.authorizeEntry(entryRequest({ rawPlate: 'SB12345' }));

    // When - ta sama tablica zgłasza się ponownie
    const decision = await system.authorizeEntry(entryRequest({ rawPlate: 'SB12345' }));

    // Then
    expect(decision.allowed).toBe(false);
    expect(decision.message).toBe('Pojazd jest już na parkingu');
    expect(decision.needsAttention).toBe(true);
    expect(sessions.sessions).toHaveLength(1);
    expect(await occupancy.getFreeSpots('A')).toBe(1);
  });
});
