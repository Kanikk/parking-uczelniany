# Testy i dokumentacja API (etap 3)

**Kod:** [src/services/parking-service/](../src/services/parking-service/), testy w [src/services/parking-service/test/](../src/services/parking-service/test/)

**Dokumentacja API:** [docs/api/](api/README.md)

## 1. Jak uruchomić

Wszystkie polecenia w katalogu `src/services/parking-service`:

| Polecenie | Co robi |
|-----------|---------|
| `pnpm install` | instalacja zależności (raz) |
| `pnpm test` | wszystkie testy (jednostkowe i funkcjonalne) |
| `pnpm test:watch` | testy w trybie ciągłym podczas pisania kodu |
| `pnpm test:coverage` | testy z raportem pokrycia kodu |
| `pnpm test:functional` | tylko testy funkcjonalne |
| `pnpm typecheck` | sprawdzenie typów TypeScript (także w testach) |
| `pnpm docs:api` | wygenerowanie dokumentacji API do `docs/api/` |
| `pnpm demo` | demo wjazdu i wyjazdu w konsoli |

Te same kroki (typecheck, testy z pokryciem, aktualność dokumentacji) uruchamia CI przy każdym pull requeście (`.github/workflows/ci.yml`).

## 2. Strategia testów

| Poziom | Co sprawdza | Gdzie |
|--------|-------------|-------|
| Jednostkowe | jedna klasa lub funkcja w izolacji: model domeny, każde ogniwo łańcucha osobno, serwis wjazdu z atrapą łańcucha, fabryka łańcucha, serwis wyjazdu | `test/unit/` |
| Funkcjonalne | scenariusz przypadku użycia od strony zachowania systemu: cały moduł złożony jak w aplikacji, wywoływany tylko przez publiczne API | `test/functional/` |

**Narzędzie:** [Vitest](https://vitest.dev) z pokryciem `@vitest/coverage-v8`. Działa bezpośrednio na TypeScript, bez osobnej kompilacji.

**Adaptery w pamięci zamiast bazy danych.** Logika modułu `access` zależy tylko od interfejsów (portów) z `domain/ports.ts`. W testach podajemy implementacje z `infrastructure/in-memory/`, które trzymają dane w tablicach. Testy są przez to szybkie, deterministyczne i nie wymagają bazy. Tam, gdzie trzeba wymusić rzadką sytuację (np. błąd zapisu), używamy `vi.spyOn(...)`.

**Stały czas.** Testy nie korzystają z bieżącego czasu (`new Date()` bez argumentów, `Date.now()`). Chwila "teraz" to stała `NOW` (3 grudnia 2026, 8:15) z `test/support/fixtures.ts`, więc wynik nie zależy od dnia uruchomienia.

**Struktura Arrange - Act - Assert.** Każdy test ma trzy sekcje oznaczone komentarzami:

```ts
it('odmawia, gdy uprawnienie zostało cofnięte', async () => {
  // Arrange - przygotowanie danych i zależności
  const handler = new PermitHandler(new InMemoryPermitRepository([permit({ status: 'REVOKED' })]));
  const context = entryContext({ rawPlate: 'SB12345' });

  // Act - jedno wywołanie testowanego zachowania
  const decision = await handler.handle(context);

  // Assert - sprawdzenie wyniku
  expect(decision.allowed).toBe(false);
  expect(decision.reason).toBe(RefusalReason.NO_PERMISSION);
});
```

W testach funkcjonalnych sekcje nazywamy językiem scenariusza: Given (Arrange), When (Act), Then (Assert).

**Nazwy testów** są po polsku i opisują zachowanie oraz warunek, np. "odmawia, gdy uprawnienie wygasło wczoraj (przypadek brzegowy)".

## 3. Realizacja wymagań etapu 3

| Wymaganie | Realizacja |
|-----------|------------|
| 1. Testy jednostkowe kodu z etapu 2 i innej funkcjonalności, min. 8, z przypadkami brzegowymi i błędnymi, AAA | Kod etapu 2 (łańcuch wjazdu): `test/unit/access/domain/*`, `test/unit/access/chain/*`, `test/unit/access/entry-authorization.service.spec.ts`. Inna funkcjonalność (wyjazd): `test/unit/access/exit-authorization.service.spec.ts`. Łącznie ponad 60 przypadków testowych. |
| 2. Funkcjonalność metodą TDD, historia red - green - refactor | Autoryzacja wyjazdu (UC-07), sekcja 6 |
| 3. Test funkcjonalny scenariusza przypadku użycia z etapu 1 | `test/functional/uc-06-wjazd-na-parking.spec.ts` (UC-06 "Wjedź na parking") |
| 4. Komentarze dokumentujące publiczne klasy i metody, dokumentacja w `docs/` | Komentarze TSDoc w całym module `access`, wygenerowana dokumentacja w [docs/api/parking-service/](api/parking-service/README.md) |

## 4. Śledzenie wymagań (wymaganie - testy)

| Wymaganie | Kryterium | Testy |
|-----------|-----------|-------|
| US-03 | numer 4-8 znaków, wielkie litery i cyfry, bez spacji | `plate.spec.ts`, `plate-format.handler.spec.ts` |
| US-04 | uprawnienie aktywne do daty ważności, cofnięte nie działa | `permit.handler.spec.ts` |
| US-05 | wjazd z uprawnieniem, sesja, liczba miejsc mniejsza o 1 | `entry-authorization.service.spec.ts`, UC-06 scenariusz główny |
| US-05 | brak miejsc = szlaban zamknięty, komunikat | `free-spots.handler.spec.ts`, UC-06 scenariusz 4a |
| US-05 | pojazd z otwartą sesją nie tworzy drugiej | `already-inside.handler.spec.ts`, UC-06 scenariusz 3a |
| US-06 | zamknięcie sesji, liczba miejsc większa o 1 | `exit-authorization.service.spec.ts` |
| US-07 | nierozpoznana tablica lub brak uprawnienia = zgłoszenie do ochrony | `entry-decision.spec.ts`, UC-06 sytuacje 2a i 3b |
| US-10 | przepustka gościa działa tylko w dniu wizyty | `guest-pass.handler.spec.ts`, UC-06 scenariusz dla gościa |
| UC-06 | kolejność sprawdzeń w łańcuchu | `entry-chain.factory.spec.ts` |

## 5. Najważniejsze przypadki brzegowe i sytuacje błędne

| Przypadek | Dlaczego ważny | Test |
|-----------|----------------|------|
| Numer o długości 4 i 8 znaków (granice) oraz 3 i 9 znaków (tuż za granicami) | błąd o jeden znak w wyrażeniu regularnym od razu wyjdzie | `plate.spec.ts` |
| Uprawnienie ważne do dziś włącznie / wygasłe wczoraj | porównanie dat `>=` zamiast `>` | `permit.handler.spec.ts` |
| Przepustka na jutro i na wczoraj | przepustka działa wyłącznie w dniu wizyty | `guest-pass.handler.spec.ts` |
| Ostatnie wolne miejsce | po wjeździe zostaje 0 miejsc, a nie liczba ujemna | `entry-authorization.service.spec.ts` |
| Ktoś zajął ostatnie miejsce między sprawdzeniem a zajęciem | dwa pojazdy nie mogą zająć jednego miejsca | `entry-authorization.service.spec.ts` |
| Błąd zapisu sesji | błąd nie jest ukrywany, zdarzenie nie jest publikowane | `entry-authorization.service.spec.ts` |
| Wyjazd z czasem wcześniejszym niż wjazd | błędne dane z bramy nie zamykają sesji | `exit-authorization.service.spec.ts` |
| Drugi wyjazd tego samego pojazdu | miejsce zwalniane tylko raz | `exit-authorization.service.spec.ts` |

## 6. TDD: autoryzacja wyjazdu (UC-07, US-06)

Funkcjonalność `ExitAuthorizationService` powstała metodą TDD. Każdy cykl to osobne commity:

- **RED** - nowy test i, jeśli trzeba, minimalny szkielet (typy, sygnatury), żeby dało się go uruchomić; test nie przechodzi,
- **GREEN** - minimalny kod, po którym wszystkie testy przechodzą,
- **REFACTOR** - poprawa struktury kodu bez zmiany zachowania, testy cały czas przechodzą.

| Cykl | RED (test) | GREEN (implementacja) |
|------|------------|-----------------------|
| 1 | numer o błędnym formacie - odmowa `INVALID_PLATE` | walidacja numeru |
| 2 | pojazd bez otwartej sesji - odmowa `NO_OPEN_SESSION` | wyszukanie otwartej sesji |
| 3 | pojazd z sesją - zgoda, sesja zamknięta z czasem wyjazdu | `SessionRepository.close` |
| 4 | po wyjeździe liczba wolnych miejsc większa o 1 | `ZoneOccupancy.release` |
| 5 | publikacja zdarzenia `vehicle.exited` | nowy typ zdarzenia |
| REFACTOR | | `ExitDecision` jako niezmienna klasa z metodami `allow` / `refuse` |
| 6 | wyjazd przed wjazdem - odmowa `EXIT_BEFORE_ENTRY` | kontrola czasu |
| 7 | numer ze spacjami i małymi literami znajduje sesję | normalizacja numeru |
| test regresyjny | drugi wyjazd tego samego pojazdu | przeszedł od razu dzięki cyklowi 3 |
| REFACTOR | | wydzielenie metod `completeExit` i `publishExited` |
| testy uzupełniające | wyjazd w chwili wjazdu, komunikaty decyzji | przeszły od razu |

Historię widać w zakładce "Commits" pull requesta z wyjazdem albo poleceniem:

```bash
git log --oneline --grep="(exit)"
```

Pull request z TDD mergujemy przez "Create a merge commit" albo "Rebase and merge", nigdy przez "Squash and merge", bo squash zlałby wszystkie commity w jeden i historia cykli by zniknęła.

CI uruchamia się na ostatnim commicie pull requesta, więc czerwone commity RED w środku historii nie blokują merge'a.

## 7. Pokrycie kodu

Wynik `pnpm test:coverage` dla modułu `access` na koniec etapu 3 (adaptery w pamięci i `index.ts` są wyłączone z pomiaru):

| Miara | Wynik |
|-------|-------|
| Instrukcje | 100% |
| Gałęzie | 98% |
| Funkcje | 100% |
| Linie | 100% |

NFR-14 wymaga co najmniej 70% pokrycia logiki biznesowej. Ten próg jest ustawiony w `vitest.config.ts` (`coverage.thresholds`), więc spadek poniżej 70% kończy CI błędem. Raport pokrycia jest w logu CI każdego pull requesta.

## 8. Dokumentacja API

Komentarze TSDoc są po polsku i opisują znaczenie oraz reguły biznesowe, a nie oczywistości. Klasy logiki biznesowej mają odwołanie `@see` do user story lub przypadku użycia, a metody opisują parametry (`@param`), wynik (`@returns`) i, tam gdzie metoda może rzucić błąd, `@throws`.

Dokumentację generuje TypeDoc do [docs/api/parking-service/](api/parking-service/README.md). Szczegóły i sposób odświeżania: [docs/api/README.md](api/README.md).

## 9. Dalszy rozwój

- **Zwolnienie miejsca po błędzie zapisu sesji.** Serwis wjazdu zajmuje miejsce przed zapisem sesji. Gdy zapis się nie powiedzie, miejsce powinno zostać zwolnione metodą `ZoneOccupancy.release` dodaną w etapie 3. Test jest przygotowany jako `it.todo` w `entry-authorization.service.spec.ts`.
- **Zgłoszenia do ochrony i zapis odmów** (UC-06 4a.3, UC-08) należą do `gate-service`, który powstanie w kolejnych etapach.
