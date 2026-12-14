# Dokumentacja API

Dokumentacja w tym folderze jest **generowana automatycznie** z komentarzy TSDoc w kodzie. Nie edytujemy jej ręcznie.

| Serwis | Dokumentacja | Źródło |
|--------|--------------|--------|
| parking-service | [parking-service/](parking-service/README.md) | `src/services/parking-service/src/modules/access/` |

## Jak odświeżyć

```bash
cd src/services/parking-service
pnpm docs:api
```

Narzędzie: [TypeDoc](https://typedoc.org) z wtyczką `typedoc-plugin-markdown` (konfiguracja w `src/services/parking-service/typedoc.json`). Wynik to pliki Markdown, więc dokumentację można czytać bezpośrednio na GitHubie.

CI pilnuje dwóch rzeczy:

- każdy publiczny element ma komentarz dokumentujący (brak komentarza kończy generowanie błędem),
- dokumentacja w repozytorium jest aktualna (po zmianie komentarza trzeba uruchomić `pnpm docs:api` i dodać zmiany do commita).
