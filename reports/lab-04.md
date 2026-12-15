# Laboratorium 4 – Sprawozdanie projektowe

**Przedmiot:** Budowa aplikacji mobilnych z użyciem technologii frontendowych  
**Student / identyfikator:** Dominik Ruszkiewicz  
**Projekt biznesowy:** MOB-012 — RunningDiary
**Framework:** React Native + Expo + TypeScript 
**Data zajęć:** [03.12.2026]  
**Repozytorium:** [github.com/rulax113/ProjektSemestralny2027](https://github.com/rulax113/ProjektSemestralny2027)   
**Commit / tag odpowiadający oddaniu:** [hash / tag]

### Commity laboratorium 4 (branch `feature/lab4-quality`)

Punkt startowy: `main` po scaleniu laboratorium 3 (commit `99b8083`, [zrzut 01](assets/lab-04/01-git-main-pull-po-merge-lab3.png)).

| Commit | Zakres |
| ------ | ------ |
| [`efbabd5`](https://github.com/rulax113/ProjektSemestralny2027/commit/efbabd5) | Jest (`jest-expo`), skrypty `test` i `typecheck`, aktualizacja zależności do wersji zalecanych przez Expo SDK 58 |
| [`dfd1746`](https://github.com/rulax113/ProjektSemestralny2027/commit/dfd1746), [`807c5f9`](https://github.com/rulax113/ProjektSemestralny2027/commit/807c5f9) | 19 testów automatycznych w `src/__tests__/` i zrzuty z ich uruchomienia |
| [`9cc0b14`](https://github.com/rulax113/ProjektSemestralny2027/commit/9cc0b14) | workflow GitHub Actions `.github/workflows/ci.yml` |
| [DO UZUPEŁNIENIA] | celowo błędna zmiana (czerwony CI) i jej wycofanie |
| [DO UZUPEŁNIENIA] | poprawki z audytu dostępności |
> Wypełnij na podstawie własnych działań. Odpowiedzi powinny zawierać dowody (pliki, commity, PR, wyniki uruchomienia), nie same deklaracje.

## Zasady opracowania

1. Odpowiedz samodzielnie, korzystając z materiałów udostępnionych na Moodle oraz dodatkowych źródeł technicznych (np. oficjalnej dokumentacji).
2. Nie ograniczaj odpowiedzi do definicji. Wyjaśniaj własnymi słowami, uzasadniaj wnioski i podawaj przykłady.
3. W zadaniach odnoszących się do projektu użyj **własnego, przydzielonego tematu aplikacji**.
4. Podaj źródła wykorzystane do opracowania odpowiedzi. Sam link bez wskazania, do czego został wykorzystany, nie wystarcza

## T1. Audyt jakości i plan testów

1. Wskaż minimum trzy krytyczne funkcje lub reguły biznesowe projektu.
2. Zidentyfikuj co najmniej trzy potencjalne defekty i określ ich skutki.
3. Przygotuj plan testów obejmujący CRUD, walidację i co najmniej jedną regułę indywidualną.

**Krytyczne funkcje i reguły (MOB-012):**

1. **Relacja trasa → biegi, BR-04**: bieg musi wskazywać istniejącą trasę, a trasy z biegami nie można usunąć. Od tego zależy spójność danych: bez trasy bieg nie ma dystansu.
2. **Walidacja biegu i trasy, BR-01 i BR-03**: dodatni czas i dystans, poprawna i nieprzyszła data, niepusta i unikalna nazwa trasy. Błędne dane psują tempo i podsumowania.
3. **Tempo i podsumowanie, BR-02 i FR-10**: tempo = czas w minutach / dystans w km, średnie tempo = suma minut / suma km. To główny wynik, dla którego biegacz prowadzi dziennik.
4. **CRUD biegów i trwały zapis, FR-01 i FR-11**: edycja nie może tworzyć duplikatu, a dane muszą przetrwać restart.

**Potencjalne defekty i ich skutki:**

| Defekt | Skutek dla użytkownika |
| ------ | ---------------------- |
| D1: błąd „o jeden” w warunku BR-04 (np. `runCount > 1` zamiast `> 0`) | trasa z jednym biegiem zostaje usunięta, bieg zostaje bez trasy („Nieznana trasa”, brak tempa), dane tracą spójność |
| D2: edycja zapisuje nowy rekord zamiast podmienić istniejący | ten sam bieg widnieje dwa razy, podsumowanie liczy go podwójnie, średnie tempo jest fałszywe |
| D3: walidacja przepuszcza datę nieistniejącą (`2026-02-30`) lub z przyszłości | błędne sortowanie i filtrowanie po dacie, zafałszowana historia treningów |
| D4: dzielenie przez zero przy dystansie lub czasie 0 | na ekranie `Infinity` lub `NaN` zamiast tempa |
| D5: błędny warunek filtra dat lub kierunku sortowania | użytkownik nie widzi części biegów lub widzi je w złej kolejności i wyciąga złe wnioski |

**Plan testów:**

| ID      | Funkcja / ryzyko | Rodzaj testu | Warunki / dane | Oczekiwany rezultat | Priorytet |
| ------- | ---------------- | ------------ | -------------- | ------------------- | --------- |
| TEST-01 | BR-04: usunięcie trasy z biegami (D1) | jednostkowy (reguła) i integracyjny (repozytorium) | trasa z 2 biegami, trasa z 1 biegiem (przypadek graniczny), trasa bez biegów | trasa z biegami zablokowana z komunikatem „ma przypisane biegi (N)”; trasę bez biegów można usunąć | wysoki |
| TEST-02 | BR-04: zapis biegu z nieistniejącą trasą | jednostkowy (walidacja) i integracyjny (repozytorium) | `parentId` pusty i `nie-ma` | błąd „Wybierz trasę.” / „Wybrana trasa nie istnieje.”, nic nie zapisane | wysoki |
| TEST-03 | CRUD biegu, brak duplikatu (D2) | integracyjny z atrapą AsyncStorage | dodanie → odczyt → edycja czasu 30 → 25 → usunięcie | po edycji 1 rekord z czasem 25, po usunięciu lista pusta | wysoki |
| TEST-04 | BR-01 i BR-03: walidacja czasu, dystansu, daty, nazwy (D3) | jednostkowy | czas `0`, `-5`, `32,5`; data `01.12.2026`, `2026-02-30`, jutro, dziś; pusta i powtórzona nazwa trasy; dystans `0` | odpowiednie komunikaty błędów; poprawne dane bez błędów; dzisiejsza data dozwolona | wysoki |
| TEST-05 | BR-02: tempo i podsumowanie (D4) | jednostkowy | 30 min / 5 km, 33 / 6, 64 / 8,5; dystans 0; 3 biegi razem | 6:00, 5:30, 7:32 min/km; `—` dla 0; średnia 106 / 18,5 = 5:44 min/km | średni |
| TEST-06 | wyszukiwanie, filtr, sortowanie (D5) | jednostkowy | wyszukiwanie `DESZCZ`, filtr trasy, zakres dat, sort po nazwie | tylko pasujące biegi, w oczekiwanej kolejności | średni |
| TEST-07 | trwałość i stan początkowy | integracyjny z atrapą AsyncStorage | pusty magazyn, dodanie i edycja trasy | 3 trasy demonstracyjne, pusta lista biegów; trasa zachowuje `id` | średni |

**Uzasadnienie wyboru testów:** Testy skupiają się tam, gdzie błąd jest najdroższy: na regule z karty MOB-012 (BR-04), na operacjach zapisujących dane (CRUD) i na walidacji, która chroni przed błędnymi danymi w historii. BR-04 jest testowana w dwóch warstwach: sama reguła (`canDeleteRoute`) i repozytorium, które blokuje usunięcie przy zapisie. Ma też przypadki pozytywny, negatywny i graniczny (dokładnie 1 bieg). Logika jest wydzielona do czystych funkcji w `src/domain` i do repozytorium, więc można ją testować szybko, bez telefonu i bez renderowania ekranów. Interfejs (Alerty, formularze) sprawdziłem ręcznie w laboratorium 3 (scenariusze M1–M6). Testy nie zależą od dnia uruchomienia: „dzisiejsza” data jest w teście stała, a magazyn danych jest czyszczony przed każdym testem.

## T2. Testy automatyczne

1. Zaimplementuj **co najmniej pięć** sensownych testów automatycznych. Powinny obejmować walidację i operacje CRUD (bezpośrednio lub przez logikę biznesową), w tym przynajmniej jedną regułę indywidualną.
2. Testy muszą zawierać rzeczywiste asercje, być powtarzalne i możliwe do uruchomienia poleceniem z dokumentacji.
3. Przedstaw dowód uruchomienia testów lokalnie i opisz jeden przypadek, w którym test pomógł wykryć błąd; jeśli żaden błąd nie wystąpił, opisz celowo wprowadzoną, a następnie cofniętą zmianę, którą test powinien wykryć.

**Polecenie uruchomienia testów:** `npm test` (szczegółowa lista: `npm test -- --verbose`; kontrola typów: `npm run typecheck`)

Narzędzia: Jest 30 z presetem `jest-expo` (konfiguracja w [`package.json`](../package.json)), atrapa AsyncStorage z biblioteki `@react-native-async-storage/async-storage`. Razem 19 testów w 3 plikach.

| Test | Ścieżka do pliku / nazwa | Sprawdzana reguła | Wynik |
| ---- | ------------------------ | ----------------- | ----- |
| 1    | [`src/__tests__/rules.test.ts`](../src/__tests__/rules.test.ts): „przypadek negatywny: trasy z biegami nie wolno usunąć” | **BR-04 (reguła indywidualna)**, przypadek negatywny | PASS |
| 2    | [`src/__tests__/rules.test.ts`](../src/__tests__/rules.test.ts): „przypadek pozytywny: trasę bez biegów można usunąć” | **BR-04**, przypadek pozytywny | PASS |
| 3    | [`src/__tests__/repository.test.ts`](../src/__tests__/repository.test.ts): „BR-04: trasy z biegiem nie da się usunąć, a po usunięciu biegu już tak” | BR-04 w warstwie danych, przypadek graniczny (1 bieg) | PASS |
| 4    | [`src/__tests__/repository.test.ts`](../src/__tests__/repository.test.ts): „Create, Read, Update, Delete biegu; edycja nie tworzy duplikatu” | CRUD biegu (FR-01), brak duplikatu | PASS |
| 5    | [`src/__tests__/repository.test.ts`](../src/__tests__/repository.test.ts): „BR-04: nie można zapisać biegu z nieistniejącą trasą” | BR-04 przy zapisie, FR-03 | PASS |
| 6    | [`src/__tests__/validation.test.ts`](../src/__tests__/validation.test.ts): „BR-01: czas 0 i czas ujemny są odrzucane” | BR-01 | PASS |
| 7    | [`src/__tests__/validation.test.ts`](../src/__tests__/validation.test.ts): „BR-03: data w złym formacie, nieistniejąca i z przyszłości jest odrzucana” | BR-03, granica „dzisiaj” | PASS |
| 8    | [`src/__tests__/validation.test.ts`](../src/__tests__/validation.test.ts): „BR-01 i BR-03: pusta nazwa i dystans 0 są odrzucane…” oraz „nazwa trasy nie może się powtarzać…” | walidacja trasy | PASS |
| 9    | [`src/__tests__/rules.test.ts`](../src/__tests__/rules.test.ts): „tempo = czas w minutach / dystans w km…”, „podsumowanie: średnie tempo = suma minut / suma km” | BR-02, FR-10 | PASS |
| 10   | [`src/__tests__/rules.test.ts`](../src/__tests__/rules.test.ts): testy wyszukiwania, filtrów i sortowania | FR-05, FR-06, FR-07 | PASS |

Pozostałe testy (razem 19): poprawny bieg bez błędów, BR-04 bez wybranej trasy, tempo przy zerowym dystansie, stan po pierwszym uruchomieniu, dodanie i edycja trasy, domyślna kolejność listy.

**Dowód wykonania (log lub zrzut w repozytorium):** lokalnie `npm test -- --verbose`: 3 pliki, 19 testów, wszystkie PASS ([zrzut 04](assets/lab-04/04-npm-test-zielony.png)). Te same testy w CI ([zrzut 06b](assets/lab-04/06b-ci-zielony-kroki.png), [przebieg CI #1](https://github.com/rulax113/ProjektSemestralny2027/actions/runs/49427630016/job/152144079516)).

**Wykryty / symulowany defekt i poprawka:** Celowo wprowadziłem defekt D1 z planu testów. W `canDeleteRoute` w [`src/domain/rules.ts`](../src/domain/rules.ts) zmieniłem warunek `if (runCount > 0)` na `if (runCount > 1)`, czyli błąd „o jeden” ([zrzut 05a](assets/lab-04/05a-celowy-blad-rules-ts.png)). Skutek: trasę z jednym biegiem dałoby się usunąć. Po `npm test` wynik to **1 failed, 18 passed** ([zrzut 05b](assets/lab-04/05b-npm-test-czerwony.png)). Nie przeszedł test „BR-04: trasy z biegiem nie da się usunąć…” z `repository.test.ts`: oczekiwany był komunikat „ma przypisane biegi (1)”, a otrzymany „ogólny błąd”, czyli `deleteRoute` nie zgłosiło błędu i trasa została usunięta. Zmianę cofnąłem (`git restore src/domain/rules.ts`), po czym znowu było 19/19 PASS. **Wniosek:** test BR-04 w `rules.test.ts` tego defektu nie wykrył, bo używa trasy z 2 biegami. Złapał go dopiero test z dokładnie jednym biegiem, więc reguły z warunkami liczbowymi trzeba testować na wartościach granicznych.

## T3. Continuous Integration

1. Dodaj workflow GitHub Actions w `.github/workflows/`, uruchamiany dla `push` i `pull_request`.
2. Workflow powinien instalować zależności, wykonywać dostępne kontrole statyczne i uruchamiać testy automatyczne.
3. Pokaż poprawne wykonanie workflow. Zademonstruj również niepowodzenie pipeline po celowo błędnej zmianie, a następnie przywrócenie stanu poprawnego.

**Ścieżka workflow:** [`.github/workflows/ci.yml`](../.github/workflows/ci.yml). Wyzwalacze: `push` i `pull_request`. Uprawnienia ograniczone do `contents: read`. Kroki: pobranie kodu → Node.js 24 z pamięcią podręczną npm → `npm ci` (instalacja dokładnie z `package-lock.json`) → `npm run typecheck` (`tsc --noEmit`, kontrola statyczna) → `npm test -- --ci` (Jest).

**Link do poprawnego uruchomienia:** [CI #1, commit `9cc0b14`](https://github.com/rulax113/ProjektSemestralny2027/actions/runs/49427630016/job/152144079516): wszystkie kroki zielone, 19 testów PASS, 41 s ([zrzut 06a](assets/lab-04/06a-ci-zielony-lista.png), [zrzut 06b](assets/lab-04/06b-ci-zielony-kroki.png)).

**Link do nieudanego uruchomienia:** [UZUPEŁNIJ]

**Opis diagnostyki i naprawy:** [UZUPEŁNIJ]

**Ograniczenia środowiska / runnera (jeśli występują):**
- Runner `ubuntu-latest` sprawdza tylko logikę TypeScript (typy i testy). Nie buduje ani nie uruchamia aplikacji na iOS i Androidzie: aplikację sprawdzałem ręcznie na iPhonie w Expo Go.
- Testy nie renderują ekranów (Alerty, formularze, nawigacja). Ta część jest pokryta testami ręcznymi M1–M6 z laboratorium 3.
- GitHub zgłasza ostrzeżenie, że `actions/checkout@v4` i `actions/setup-node@v4` działają na Node.js 20, który jest wycofywany, i są uruchamiane wymuszenie na Node.js 24 ([zrzut 06b](assets/lab-04/06b-ci-zielony-kroki.png)). Nie powoduje to błędu. [DO UZUPEŁNIENIA – czy podniesiono wersje akcji do v5]
- `npx expo install --check` wykazał niezgodność części bibliotek z Expo SDK 58 (`expo`, `react-native`, `expo-crypto`, `expo-status-bar`, `react-native-screens`, `jest`, `@types/jest`). Zaktualizowałem je do wersji zalecanych przez Expo przed dodaniem CI ([zrzut 03](assets/lab-04/03-expo-install-check-aktualizacja-wersji.png)), a działanie aplikacji po aktualizacji sprawdziłem na iPhonie.
- Przy instalacji npm wyświetla ostrzeżenie o zależności równorzędnej (`jest-watch-typeahead` wewnątrz `jest-expo`) i o przestarzałych pakietach pomocniczych (`glob`, `inflight`). Nie blokuje to `npm ci` ani testów.

## T4. Bezpieczeństwo, prywatność i dostępność

1. Zidentyfikuj dane przechowywane przez aplikację i uzasadnij ich niezbędność.
2. Sprawdź, czy repozytorium nie zawiera sekretów, danych osobowych, plików tymczasowych ani niepotrzebnych uprawnień.
3. Przeprowadź minimum trzy kontrole dostępności (np. etykiety, rozmiar tekstu, kontrast, komunikaty błędów, potwierdzenie usunięcia).
4. Wprowadź co najmniej jedną konkretną poprawkę wynikającą z audytu.

| Obszar                | Stan przed kontrolą | Wykryte ryzyko | Zmiana / uzasadnienie | Dowód |
| --------------------- | ------------------- | -------------- | --------------------- | ----- |
| Dane i prywatność     | [UZUPEŁNIJ]         |                |                       |       |
| Sekrety / uprawnienia | [UZUPEŁNIJ]         |                |                       |       |
| Dostępność 1          | [UZUPEŁNIJ]         |                |                       |       |
| Dostępność 2          | [UZUPEŁNIJ]         |                |                       |       |
| Dostępność 3          | [UZUPEŁNIJ]         |                |                       |       |

## T5. Podsumowanie i demonstracja

1. Podaj commit lub Pull Request zawierający zmiany z laboratorium.
2. Wskaż jedną decyzję techniczną, którą zmieniłbyś po przeprowadzonym audycie, i uzasadnij ją.
3. Przygotuj demonstrację: test lokalny → workflow CI → poprawka jakościowa w aplikacji.

**Commit / PR:** [UZUPEŁNIJ]

**Wnioski:** [UZUPEŁNIJ]

## Lista kontrolna przed oddaniem

- [x] Minimum 5 sensownych testów automatycznych, z asercjami.
- [x] Testy obejmują walidację, CRUD i indywidualną regułę biznesową.
- [x] Testy uruchamiają się lokalnie.
- [x] CI uruchamia się dla `push` i `pull_request`.
- [ ] Udokumentowano poprawny i niepoprawny przebieg CI.
- [ ] Wykonano audyt prywatności, bezpieczeństwa i dostępności.
- [ ] Wprowadzono przynajmniej jedną poprawkę jakościową.
- [ ] W repozytorium są dowody wykonania i odnośniki do zmian.
- [x] Sprawozdanie zapisano jako `reports/lab-04.md`.

## Użycie narzędzi AI (jeżeli dotyczy)

**Narzędzie i zakres wsparcia:** [np. wyjaśnienie błędu konfiguracji / propozycja porównania]  
**Jak zweryfikowano wynik:** [dokumentacja, uruchomienie, test]  
**Elementy wykonane samodzielnie:** [opis]

**Warunki formalne:** sprawozdanie w Markdown, czytelne odnośniki do działającego kodu i diagramów, zrzuty ekranu renderujące się w repozytorium, identyfikacja autora i projektu. Oceniana jest zarówno implementacja, jak i zdolność wyjaśnienia własnych decyzji. Brak dowodów wykonania może ograniczyć liczbę punktów.
