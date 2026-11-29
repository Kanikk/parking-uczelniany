# Wzorzec projektowy: Chain of Responsibility

**Wzorzec:** Chain of Responsibility (Łańcuch zobowiązań), [refactoring.guru/pl/design-patterns/chain-of-responsibility](https://refactoring.guru/pl/design-patterns/chain-of-responsibility)
**Kategoria:** behawioralny (jak obiekty współpracują)
**Miejsce w systemie:** `parking-service`, moduł `access/`: autoryzacja wjazdu (UC-06, US-05, US-10)
**Diagram klas:** źródło [wzorzec-projektowy/diagram-klas.drawio](wzorzec-projektowy/diagram-klas.drawio), obraz [wzorzec-projektowy/diagram-klas.png](wzorzec-projektowy/diagram-klas.png)
**Kod:** [src/services/parking-service/src/modules/access/](../src/services/parking-service/src/modules/access/), demo w [src/services/parking-service/demo/](../src/services/parking-service/demo/)

## 1. Problem

Autoryzacja wjazdu to najważniejsza decyzja w systemie: na jej podstawie podnosi się szlaban (architektura, punkt 4, krok 3). Z wymagań wynika, że zanim pojazd wjedzie, trzeba po kolei sprawdzić kilka niezależnych warunków, a każdy z nich może zakończyć sprawdzanie odmową z inną przyczyną:

| Krok | Warunek | Źródło | Wynik negatywny |
|------|---------|--------|-----------------|
| 1 | Odczyt jest poprawnym numerem rejestracyjnym (4-8 liter i cyfr) | US-03, US-19 | "Nierozpoznany numer rejestracyjny", zgłoszenie do ochrony |
| 2 | Pojazd nie ma już otwartej sesji postoju | US-05 | "Pojazd jest już na parkingu", zgłoszenie do ochrony |
| 3 | Pojazd ma aktywne, ważne uprawnienie | US-04, US-05 | przejście do kroku 4 |
| 4 | albo ma przepustkę gościa na dzisiaj | US-10 | przejście do kroku 5 |
| 5 | Ustalono podstawę wjazdu (krok 3 lub 4) | US-05, US-07 | "Brak uprawnienia do wjazdu", zgłoszenie do ochrony |
| 6 | W strefie z uprawnienia są wolne miejsca | US-05 | "Brak wolnych miejsc" |

Bez wzorca wszystko to trafia do jednej metody w serwisie:

```ts
async authorizeEntry(request) {
  const plate = normalize(request.plate);
  if (!isValid(plate)) return refuse('INVALID_PLATE');
  if (await this.sessions.findOpen(plate)) return refuse('ALREADY_INSIDE');
  let zone;
  const permit = await this.permits.findActive(plate, request.at);
  if (permit) zone = permit.zoneId;
  else {
    const pass = await this.guestPasses.findForDay(plate, request.at);
    if (pass) zone = pass.zoneId;
    else return refuse('NO_PERMISSION');
  }
  if (await this.occupancy.free(zone) <= 0) return refuse('NO_FREE_SPOTS');
  // ... zajęcie miejsca, sesja, zdarzenie
}
```

Taka metoda rośnie z każdym nowym wymaganiem. Projekt już teraz przewiduje kolejne warunki: wnioski o abonament ze statusami "oczekuje" i "odrzucony" (US-16), opłacenie abonamentu (US-17), a w praktyce także listę zablokowanych tablic czy godziny otwarcia strefy. Każdy z nich to kolejny `if` w środku metody, którą trzeba za każdym razem otwierać i testować w całości. Jednego warunku nie da się też przetestować w izolacji: test sprawdzający brak miejsc musi przygotować poprawną tablicę, brak sesji i ważne uprawnienie.

## 2. Rozwiązanie

Każdy warunek jest osobną klasą (ogniwem), która ma jedną metodę `handle(context)`. Ogniwo sprawdza swój warunek i albo zwraca odmowę, albo przekazuje żądanie następnemu ogniwu. Serwis wywołuje tylko pierwsze ogniwo i nie wie, ile ich jest ani w jakiej kolejności występują.

| Rola we wzorcu | Klasa w projekcie | Odpowiedzialność |
|----------------|-------------------|------------------|
| Handler (interfejs) | `EntryHandler` | Wspólny kontrakt ogniw: `setNext()`, `handle()` |
| Base Handler | `BaseEntryHandler` (abstrakcyjna) | Przechowuje referencję `next` i domyślnie przekazuje żądanie dalej; na końcu łańcucha zwraca zgodę tylko wtedy, gdy ustalono podstawę wjazdu (domyślnie odmowa) |
| Concrete Handlers | `PlateFormatHandler`, `AlreadyInsideHandler`, `PermitHandler`, `GuestPassHandler`, `AccessRequiredHandler`, `FreeSpotsHandler` | Po jednym warunku z tabeli w punkcie 1 |
| Client | `EntryAuthorizationService` | Wysyła żądanie do pierwszego ogniwa; przy zgodzie wykonuje skutki wjazdu: atomowo zajmuje miejsce, otwiera sesję postoju, publikuje `vehicle.entered` |
| Składanie łańcucha | `EntryChainFactory` | Jedyne miejsce, w którym ustalana jest kolejność ogniw |
| Żądanie | `EntryContext` | Dane wejściowe (`EntryRequest`: odczyt tablicy, brama, czas) i wyniki pośrednie: znormalizowana tablica, ustalona podstawa wjazdu (`GrantedAccess`) |
| Wynik | `EntryDecision` | Zgoda albo odmowa z przyczyną (`RefusalReason`), komunikat dla aplikacji bramowej i informacja, czy zgłosić sprawę ochronie |

Ogniwa korzystają z danych wyłącznie przez interfejsy (porty): `PermitRepository`, `GuestPassRepository`, `SessionRepository`, `ZoneOccupancy`, `EventPublisher`. W demo i w testach używane są ich implementacje w pamięci; w serwisie NestJS będą to repozytoria Prisma i publikacja do RabbitMQ, bez zmian w klasach wzorca.

Przepustka gościa jest pokazana jako przykład rozszerzenia: `GuestPassHandler` doszedł jako osobne ogniwo między uprawnieniem a sprawdzeniem podstawy, a pozostałe ogniwa i serwis nie musiały się zmienić.

![Diagram klas](wzorzec-projektowy/diagram-klas.png)

## 3. Dlaczego Chain of Responsibility

Problem ma trzy cechy, które opisuje dokładnie ten wzorzec: jest **kilka kroków przetwarzania jednego żądania**, wykonywanych **w ustalonej kolejności**, a **każdy krok może przerwać przetwarzanie** z własnym wynikiem. Rozważaliśmy też inne wzorce z katalogu:

| Wzorzec | Dlaczego nie tutaj |
|---------|--------------------|
| Strategy | Strategia wybiera jeden z wymiennych algorytmów tego samego zadania (np. kara dla studenta albo dla gościa). U nas nie wybieramy jednego warunku, tylko sprawdzamy wszystkie po kolei, a o kolejności i przerwaniu decyduje wynik każdego z nich. |
| State | Pasowałby do cyklu życia uprawnienia (oczekuje, aktywne, cofnięte, wygasłe), ale ten cykl jest dziś prosty, a problem rosnącej logiki dotyczy decyzji o wjeździe, nie statusu uprawnienia. |
| Decorator | Dokłada zachowanie wokół obiektu, ale każda warstwa zawsze wywołuje obiekt w środku. Tu ogniwo musi móc zakończyć przetwarzanie bez wywoływania następnego, a kolejność kroków jest częścią logiki biznesowej. |
| Template Method | Ustala stały szkielet kroków w klasie bazowej. Dodanie kroku wymaga zmiany szkieletu, czyli dokładnie tego, czego chcemy uniknąć. |

Dodatkowo wzorzec dobrze wpisuje się w architekturę z etapu 1: decyzja o wjeździe należy w całości do `parking-service` (zasada 3, krótka ścieżka krytyczna), a ten sam łańcuch obsłuży odczyt z aplikacji bramowej i z przyszłej kamery ANPR (zasada 7).

## 4. Konsekwencje

**Zyski**
- Nowy warunek wjazdu to nowa klasa ogniwa i jedna linia w `EntryChainFactory`; istniejące ogniwa i serwis się nie zmieniają (zasada otwarte-zamknięte, NFR-12).
- Każda klasa ma jedną odpowiedzialność i jeden powód do zmiany.
- Każde ogniwo można przetestować osobno, a serwis można przetestować na łańcuchu złożonym z ogniw testowych.
- Kolejność sprawdzania jest jawna i opisana w jednym miejscu. Tańsze sprawdzenia (format tablicy) są przed tymi, które odpytują bazę.
- Bezpieczna wartość domyślna: koniec łańcucha bez ustalonej podstawy wjazdu daje odmowę, więc pomyłka w konfiguracji łańcucha nie otworzy szlabanu.

**Koszty**
- Więcej klas niż w wersji z jedną metodą (sześć ogniw zamiast jednego bloku `if`).
- Logika jest rozproszona: żeby zobaczyć całą decyzję, trzeba znać kolejność z `EntryChainFactory` (dlatego jest opisana na diagramie i w tym dokumencie).
- Ogniwa źródeł podstawy wjazdu (`PermitHandler`, `GuestPassHandler`) współpracują przez `EntryContext`, więc ich kolejność względem `AccessRequiredHandler` i `FreeSpotsHandler` ma znaczenie.
- Sprawdzenie wolnych miejsc w łańcuchu nie wystarcza przy równoczesnych wjazdach: dlatego serwis zajmuje miejsce operacją atomową `tryOccupy()` (w PostgreSQL warunkowy `UPDATE`) i przy porażce zwraca "Brak wolnych miejsc".

## 5. Implementacja i demo

```
src/services/parking-service/
├── package.json, tsconfig.json
├── demo/
│   └── entry-chain.demo.ts                  # demo bez interfejsu użytkownika
└── src/modules/access/
    ├── domain/                              # model, EntryRequest/EntryContext, EntryDecision, porty
    ├── chain/
    │   ├── entry-handler.ts                 # EntryHandler, BaseEntryHandler
    │   ├── entry-chain.factory.ts           # EntryChainFactory
    │   └── handlers/                        # 6 ogniw
    ├── entry-authorization.service.ts       # klient łańcucha
    └── infrastructure/in-memory/            # implementacje portów w pamięci
```

Uruchomienie (Node.js 20+ i pnpm):

```
cd src/services/parking-service
pnpm install
pnpm demo
```

Demo przepuszcza przez łańcuch dziewięć scenariuszy: wjazd z uprawnieniem (numer wpisany ze spacją i małymi literami), ponowny wjazd tego samego pojazdu, błędny odczyt, uprawnienie cofnięte, uprawnienie wygasłe, gość w dniu wizyty, gość dzień przed wizytą, strefa bez miejsc i nieznany pojazd. Fragment wyniku:

```
Kierowca z aktywnym uprawnieniem, numer wpisany ze spacją
  odczyt "sb 12345" -> SB12345
  SZLABAN PODNIESIONY  strefa A (uprawnienie), wolne miejsca: 1

Ten sam pojazd próbuje wjechać drugi raz
  odczyt "SB12345" -> SB12345
  ODMOWA               Pojazd jest już na parkingu  -> zgłoszenie do ochrony

Uprawnienie do strefy B, w której nie ma miejsc
  odczyt "KR5555" -> KR5555
  ODMOWA               Brak wolnych miejsc
```

## 6. Przygotowanie do etapu 3 (TDD)

Logika jest oddzielona od konsoli, plików, bazy danych i zegara systemowego:
- **Konsola** jest używana wyłącznie w `demo/`. Ogniwa i serwis zwracają obiekt `EntryDecision`, nic nie wypisują.
- **Baza danych i RabbitMQ** są dostępne tylko przez porty, które w testach zastępujemy implementacjami w pamięci.
- **Zegar systemowy**: czas wjazdu przychodzi w `EntryRequest.at`, więc sprawdzanie ważności uprawnienia i dnia wizyty gościa daje ten sam wynik przy każdym uruchomieniu testu.

Dzięki temu w etapie 3 można pisać testy w schemacie "dane wejściowe → wynik" dla każdego ogniwa osobno (np. `PermitHandler` z cofniętym uprawnieniem nie ustala podstawy wjazdu) i dla całego łańcucha.
