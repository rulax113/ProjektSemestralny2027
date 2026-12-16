# Laboratorium 4 – Sprawozdanie projektowe

**Przedmiot:** Budowa aplikacji mobilnych z użyciem technologii frontendowych  
**Student / identyfikator:** Dominik Ruszkiewicz  
**Projekt biznesowy:** MOB-012 — RunningDiary  
**Framework:** React Native + Expo + TypeScript  
**Data zajęć:** 03.12.2026  
**Repozytorium:** [github.com/rulax113/ProjektSemestralny2027](https://github.com/rulax113/ProjektSemestralny2027)  
**Commit / tag odpowiadający oddaniu:** ostatni commit na branchu [`feature/lab4-quality`](https://github.com/rulax113/ProjektSemestralny2027/commits/feature/lab4-quality), scalony do `main` przez Pull Request ([porównanie zmian lab 4](https://github.com/rulax113/ProjektSemestralny2027/compare/main...feature/lab4-quality))

> Wypełnij na podstawie własnych działań. Odpowiedzi powinny zawierać dowody (pliki, commity, PR, wyniki uruchomienia), nie same deklaracje.

## Zasady opracowania

1. Odpowiedz samodzielnie, korzystając z materiałów udostępnionych na Moodle oraz dodatkowych źródeł technicznych (np. oficjalnej dokumentacji).
2. Nie ograniczaj odpowiedzi do definicji. Wyjaśniaj własnymi słowami, uzasadniaj wnioski i podawaj przykłady.
3. W zadaniach odnoszących się do projektu użyj **własnego, przydzielonego tematu aplikacji**.
4. Podaj źródła wykorzystane do opracowania odpowiedzi. Sam link bez wskazania, do czego został wykorzystany, nie wystarcza

### Commity laboratorium 4 (branch `feature/lab4-quality`)

Punkt startowy: `main` po scaleniu laboratorium 3 (commit `99b8083`, [zrzut 01](assets/lab-04/01-git-main-pull-po-merge-lab3.png), [zrzut 02](assets/lab-04/02-branch-lab4-instalacja-jest.png)).

| Commit | Zakres |
| ------ | ------ |
| [`efbabd5`](https://github.com/rulax113/ProjektSemestralny2027/commit/efbabd5) | Jest (`jest-expo`), skrypty `test` i `typecheck`, aktualizacja zależności do wersji zalecanych przez Expo SDK 58 |
| [`dfd1746`](https://github.com/rulax113/ProjektSemestralny2027/commit/dfd1746), [`807c5f9`](https://github.com/rulax113/ProjektSemestralny2027/commit/807c5f9) | 19 testów automatycznych w `src/__tests__/` i zrzuty z ich uruchomienia |
| [`9cc0b14`](https://github.com/rulax113/ProjektSemestralny2027/commit/9cc0b14) | workflow GitHub Actions `.github/workflows/ci.yml` |
| [`b3659a9`](https://github.com/rulax113/ProjektSemestralny2027/commit/b3659a9) | szkic sprawozdania |
| [`dfee497`](https://github.com/rulax113/ProjektSemestralny2027/commit/dfee497) | **celowo błędna zmiana** reguły BR-04 (czerwony CI #3) |
| [`9822dbb`](https://github.com/rulax113/ProjektSemestralny2027/commit/9822dbb) | wycofanie błędnej zmiany przez `git revert` (zielony CI #4) |
| [`7b3d674`](https://github.com/rulax113/ProjektSemestralny2027/commit/7b3d674) | poprawki z audytu dostępności: `AppNavigator.tsx`, `RunFormScreen.tsx` |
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

**Link do nieudanego uruchomienia:** CI #3 dla commita [`dfee497`](https://github.com/rulax113/ProjektSemestralny2027/commit/dfee497) „test(ci): deliberately break BR-04 rule to demonstrate failing pipeline” (status przebiegu widoczny przy commicie i w [zakładce Actions](https://github.com/rulax113/ProjektSemestralny2027/actions); [zrzut 07a](assets/lab-04/07a-ci-czerwony-lista.jpg), [zrzut 07b](assets/lab-04/07b-ci-czerwony-log.jpg)).

**Opis diagnostyki i naprawy:** Celowo wprowadziłem w kodzie ten sam defekt D1 co lokalnie (`runCount > 1` w `canDeleteRoute`) i wypchnąłem go jako osobny commit `dfee497`. CI #3 oznaczył przebieg na czerwono ([zrzut 07a](assets/lab-04/07a-ci-czerwony-lista.jpg)). Diagnostyka w logu joba „Typecheck i testy” ([zrzut 07b](assets/lab-04/07b-ci-czerwony-log.jpg)):
1. kroki „Instalacja zależności” i „Kontrola typów (TypeScript)” przeszły, więc problem nie dotyczy zależności ani typów;
2. czerwony jest krok „Testy automatyczne (Jest)”: `FAIL src/__tests__/repository.test.ts`, test „BR-04: trasy z biegiem nie da się usunąć…”, `Expected substring: "ma przypisane biegi (1)"`, `Received string: "ogólny błąd"`, wynik `1 failed, 18 passed`, `Process completed with exit code 1`;
3. wniosek: `deleteRoute` usunęło trasę z jednym biegiem, więc reguła BR-04 jest zepsuta dla wartości granicznej.

Naprawa: `git revert HEAD --no-edit` utworzył commit `9822dbb` przywracający `runCount > 0`. Lokalnie `npm test` dał znowu 19/19 PASS, potem `git push` ([zrzut 08](assets/lab-04/08-naprawa-npm-test-i-push-revert.jpg)). CI #4 przeszedł na zielono. Użyłem `git revert` zamiast usuwania commita, żeby historia zawierała zarówno błąd, jak i jego naprawę, bez przepisywania historii brancha.

**Ograniczenia środowiska / runnera (jeśli występują):**
- Runner `ubuntu-latest` sprawdza tylko logikę TypeScript (typy i testy). Nie buduje ani nie uruchamia aplikacji na iOS i Androidzie: aplikację sprawdzałem ręcznie na iPhonie w Expo Go.
- Testy nie renderują ekranów (Alerty, formularze, nawigacja). Ta część jest pokryta testami ręcznymi M1–M6 z laboratorium 3.
- GitHub zgłasza ostrzeżenie, że `actions/checkout@v4` i `actions/setup-node@v4` działają na Node.js 20, który jest wycofywany, i są uruchamiane wymuszenie na Node.js 24 ([zrzut 06b](assets/lab-04/06b-ci-zielony-kroki.png)). Nie powoduje to błędu. Wersji akcji nie podnosiłem w tym laboratorium. Do zrobienia: aktualizacja `actions/checkout` i `actions/setup-node` do nowszych wersji głównych.
- `npx expo install --check` wykazał niezgodność części bibliotek z Expo SDK 58 (`expo`, `react-native`, `expo-crypto`, `expo-status-bar`, `react-native-screens`, `jest`, `@types/jest`). Zaktualizowałem je do wersji zalecanych przez Expo przed dodaniem CI ([zrzut 03](assets/lab-04/03-expo-install-check-aktualizacja-wersji.png)), a działanie aplikacji po aktualizacji sprawdziłem na iPhonie.
- Przy instalacji npm wyświetla ostrzeżenie o zależności równorzędnej (`jest-watch-typeahead` wewnątrz `jest-expo`) i o przestarzałych pakietach pomocniczych (`glob`, `inflight`). Nie blokuje to `npm ci` ani testów.

## T4. Bezpieczeństwo, prywatność i dostępność

1. Zidentyfikuj dane przechowywane przez aplikację i uzasadnij ich niezbędność.
2. Sprawdź, czy repozytorium nie zawiera sekretów, danych osobowych, plików tymczasowych ani niepotrzebnych uprawnień.
3. Przeprowadź minimum trzy kontrole dostępności (np. etykiety, rozmiar tekstu, kontrast, komunikaty błędów, potwierdzenie usunięcia).
4. Wprowadź co najmniej jedną konkretną poprawkę wynikającą z audytu.

| Obszar                | Stan przed kontrolą | Wykryte ryzyko | Zmiana / uzasadnienie | Dowód |
| --------------------- | ------------------- | -------------- | --------------------- | ----- |
| Dane i prywatność     | Aplikacja zapisuje tylko: trasy (`id`, nazwa, dystans) i biegi (`id`, `parentId`, data, czas w minutach, opcjonalne uwagi). Lokalnie w AsyncStorage, bez konta, bez internetu, bez lokalizacji i danych zdrowotnych. Każde pole jest potrzebne do funkcji z karty: nazwa i dystans do tempa, data do sortowania i filtrowania, czas do tempa. | Uwagi to wolny tekst, w który użytkownik może wpisać dane osobowe. AsyncStorage nie jest szyfrowany, więc dane są dostępne dla osoby z dostępem do odblokowanego telefonu lub kopii zapasowej. Na zrzucie z lab 3 (`22-m5-expo-go…`) widać lokalny adres IP komputera (`192.168.1.x`): to adres sieci domowej, niedostępny z internetu. | Bez zmian w kodzie: zakres danych jest minimalny i uzasadniony, nic nie jest wysyłane poza telefon. Pole uwag ma limit 500 znaków. Szyfrowanie (np. `expo-secure-store`) uznałem za nieproporcjonalne dla danych treningowych, zapisuję je jako znane ograniczenie. | [`src/domain/types.ts`](../src/domain/types.ts), [`src/data/asyncStorageRepository.ts`](../src/data/asyncStorageRepository.ts) |
| Sekrety / uprawnienia | Przegląd repozytorium: brak plików `.env`, kluczy API i haseł; `.gitignore` wyklucza `node_modules/`, `.expo/`, `.env*`, `coverage/`, logi i katalogi `.vscode/`, `.idea/`. [`app.json`](../app.json) nie deklaruje żadnych uprawnień systemowych (kamera, lokalizacja itp.). Workflow CI ma `permissions: contents: read`. W lab 3 usunąłem z repo przypadkowy plik tymczasowy (zapisany wynik `git diff`). | `npm audit` po instalacji zgłasza 25 podatności (23 moderate, 1 high, 1 critical) w zależnościach narzędziowych. `npm audit fix --force` zmieniłby wersje dobrane przez Expo SDK 58 i mógł zepsuć aplikację. | Celowo **nie** uruchamiałem `npm audit fix --force`. Zależności są w wersjach zalecanych przez Expo (`npx expo install --check`). Ryzyko dotyczy głównie narzędzi deweloperskich. Do monitorowania przy kolejnych aktualizacjach SDK. CI ma najmniejsze potrzebne uprawnienia. | [`.gitignore`](../.gitignore), [`app.json`](../app.json), [`ci.yml`](../.github/workflows/ci.yml), [zrzut 03](assets/lab-04/03-expo-install-check-aktualizacja-wersji.png) |
| Dostępność 1: etykieta przycisku „wstecz” | Na ekranach szczegółów, formularza i tras przycisk „wstecz” pokazywał techniczną nazwę ekranu „‹ RunList”. VoiceOver czytał „RunList, Back button”. | Użytkownik, zwłaszcza niewidomy, nie wie, dokąd wróci. Nazwa jest po angielsku i techniczna. | **Poprawione:** ekran listy dostał tytuł `'Biegi'` (`options={{ headerShown: false, title: 'Biegi' }}`), który React Navigation używa jako napisu przycisku „wstecz”. Teraz jest „‹ Biegi”. | przed: [zrzut 10](assets/lab-04/10-przed-przycisk-runlist.png), [zrzut 11 (VoiceOver)](assets/lab-04/11-przed-voiceover-runlist.png); po: [zrzut 15](assets/lab-04/15-po-przycisk-biegi.png); [`AppNavigator.tsx`](../src/navigation/AppNavigator.tsx) |
| Dostępność 2: etykiety i stany dla czytnika ekranu | W formularzu biegu wybór trasy to `Pressable` bez `accessibilityRole` i `accessibilityState` (sprawdzone w kodzie). Pola tekstowe miały tylko placeholder, bez `accessibilityLabel`. Komunikaty błędów były zwykłym tekstem. | VoiceOver nie informuje, że element jest przyciskiem ani **która trasa jest wybrana** (wybór widać tylko kolorem). Po wpisaniu tekstu znika placeholder, więc pole traci opis. Błędy nie są oznaczone jako alert. | **Poprawione** w [`RunFormScreen.tsx`](../src/screens/RunFormScreen.tsx): trasy mają `accessibilityRole="button"`, etykietę „Trasa {nazwa}, {dystans} km” i `accessibilityState={{ selected }}`; pola mają `accessibilityLabel` (np. „Czas biegu w minutach”); błędy mają `accessibilityRole="alert"`; „Zapisz” ma stan `disabled` / `busy` podczas zapisu. Efekt w VoiceOverze po zmianie nie został sfotografowany, zmianę sprawdziłem kodem i działaniem formularza. | [`RunFormScreen.tsx`](../src/screens/RunFormScreen.tsx) |
| Dostępność 3: rozmiar tekstu i kontrast | Przy zwiększonym rozmiarze tekstu w iOS aplikacja skaluje czcionki (dobrze), ale etykiety pól (`TRASA`, `DATA`, `CZAS`) mają 10 pt i blady kolor, a w podsumowaniu „7:47 min/km” łamie się na dwie linie. Kontrast liczony wg WCAG: etykiety `#728078` 3,8:1, podpowiedzi `#8a958d` 2,9:1, placeholdery `#9aa59d` 2,6:1 (wymagane min. 4,5:1). | Słabowidzący użytkownik może nie odczytać etykiet, podpowiedzi i przykładów w polach. | **Poprawione w formularzu biegu:** etykiety 10 → 12 pt i kolor `#4f5c54` (6,5:1), podpowiedzi `#5c6a61` (5,2:1), placeholdery `#6b766f` (4,7:1), wszystko zgodne z WCAG AA. **Nie poprawione** (znane ograniczenie): te same kolory na liście, w szczegółach i na ekranach tras oraz łamanie „min/km” w podsumowaniu. | przed: [zrzut 09](assets/lab-04/09-przed-lista-normalny-tekst.png), [12](assets/lab-04/12-przed-duzy-tekst-lista.png), [13](assets/lab-04/13-przed-duzy-tekst-formularz.png), [14](assets/lab-04/14-przed-duzy-tekst-szczegoly.png); [`RunFormScreen.tsx`](../src/screens/RunFormScreen.tsx) |

Dodatkowo sprawdzone bez zmian: usunięcie biegu i trasy wymaga potwierdzenia w oknie `Alert` z przyciskiem „Anuluj”, a usunięcie trasy z biegami jest blokowane z komunikatem (zrzuty 05 i 25 z laboratorium 3). Komunikaty błędów walidacji są tekstowe i opisują przyczynę, nie są sygnalizowane wyłącznie kolorem.

## T5. Podsumowanie i demonstracja

1. Podaj commit lub Pull Request zawierający zmiany z laboratorium.
2. Wskaż jedną decyzję techniczną, którą zmieniłbyś po przeprowadzonym audycie, i uzasadnij ją.
3. Przygotuj demonstrację: test lokalny → workflow CI → poprawka jakościowa w aplikacji.

**Commit / PR:** Pull Request `feature/lab4-quality` → `main` ([porównanie zmian](https://github.com/rulax113/ProjektSemestralny2027/compare/main...feature/lab4-quality), [lista commitów](https://github.com/rulax113/ProjektSemestralny2027/commits/feature/lab4-quality)). Commity opisane w tabeli na początku sprawozdania.

**Wnioski:**

- **Decyzja, którą zmieniłbym:** kolory, rozmiary czcionek i komponenty typu „przycisk wyboru” są wpisane osobno w każdym ekranie (`StyleSheet` w każdym pliku, własne `Chip` / `Pressable`). Przez to poprawka kontrastu i etykiet dostępności objęła na razie tylko formularz biegu, a pozostałe ekrany trzeba poprawiać ręcznie, jeden po drugim. Wydzieliłbym wspólny plik z kolorami i typografią (np. `src/ui/theme.ts`) oraz jeden komponent przycisku wyboru z wbudowanymi `accessibilityRole` i `accessibilityState`. Wtedy jedna zmiana poprawia całą aplikację, a audyt nie musi sprawdzać każdego ekranu osobno.
- **Testy:** najwięcej dał test przypadku granicznego (trasa z dokładnie 1 biegiem). Test z 2 biegami nie wykrył błędu „o jeden”. Wydzielenie reguł do `src/domain` w laboratorium 3 sprawiło, że testy działają szybko i bez telefonu.
- **CI:** pipeline zatrzymał celowo błędną zmianę (CI #3), a po `git revert` znowu był zielony (CI #4). Każdy push i PR jest teraz automatycznie sprawdzany typami i testami.

**Demonstracja (kolejność):**
1. **Test lokalny:** `npm test -- --verbose` → 19/19 PASS ([zrzut 04](assets/lab-04/04-npm-test-zielony.png)); zmiana `runCount > 0` → `> 1` daje 1 failed ([zrzut 05a](assets/lab-04/05a-celowy-blad-rules-ts.png), [05b](assets/lab-04/05b-npm-test-czerwony.png)).
2. **Workflow CI:** zielony CI #1 ([06a](assets/lab-04/06a-ci-zielony-lista.png), [06b](assets/lab-04/06b-ci-zielony-kroki.png)) → czerwony CI #3 po błędnym commicie ([07a](assets/lab-04/07a-ci-czerwony-lista.jpg), [07b](assets/lab-04/07b-ci-czerwony-log.jpg)) → `git revert` i zielony CI #4 ([08](assets/lab-04/08-naprawa-npm-test-i-push-revert.jpg)).
3. **Poprawka jakościowa w aplikacji:** przycisk „wstecz”: „‹ RunList” → „‹ Biegi” ([10](assets/lab-04/10-przed-przycisk-runlist.png) → [15](assets/lab-04/15-po-przycisk-biegi.png)); etykiety dostępności i kontrast w formularzu biegu ([`RunFormScreen.tsx`](../src/screens/RunFormScreen.tsx)).

## Źródła

- [Jest: Getting Started](https://jestjs.io/docs/getting-started) i [Expo: Unit testing with Jest](https://docs.expo.dev/develop/unit-testing/): konfiguracja `jest-expo` i uruchamianie testów (T2).
- [Async Storage: Jest integration](https://react-native-async-storage.github.io/async-storage/docs/advanced/jest): atrapa AsyncStorage w testach repozytorium (T2).
- [GitHub Actions: Building and testing Node.js](https://docs.github.com/en/actions/use-cases-and-examples/building-and-testing/building-and-testing-nodejs): struktura workflow, `setup-node` z cache npm, `npm ci` (T3).
- [GitHub Actions: permissions for GITHUB_TOKEN](https://docs.github.com/en/actions/security-for-github-actions/security-guides/automatic-token-authentication): ograniczenie uprawnień workflow do `contents: read` (T3, T4).
- [React Native: Accessibility](https://reactnative.dev/docs/accessibility): `accessibilityRole`, `accessibilityLabel`, `accessibilityState` (T4).
- [WCAG 2.1, kryterium 1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html): próg kontrastu 4,5:1 dla tekstu (T4).
- [React Navigation: Header bar](https://reactnavigation.org/docs/headers/): tytuł ekranu używany jako etykieta przycisku „wstecz” (T4).

## Lista kontrolna przed oddaniem

- [x] Minimum 5 sensownych testów automatycznych, z asercjami.
- [x] Testy obejmują walidację, CRUD i indywidualną regułę biznesową.
- [x] Testy uruchamiają się lokalnie.
- [x] CI uruchamia się dla `push` i `pull_request`.
- [x] Udokumentowano poprawny i niepoprawny przebieg CI.
- [x] Wykonano audyt prywatności, bezpieczeństwa i dostępności.
- [x] Wprowadzono przynajmniej jedną poprawkę jakościową.
- [x] W repozytorium są dowody wykonania i odnośniki do zmian.
- [x] Sprawozdanie zapisano jako `reports/lab-04.md`.

## Użycie narzędzi AI (jeżeli dotyczy)

**Narzędzie i zakres wsparcia:** AI zaproponowało plan laboratorium, zgodnych z Expo SDK 58, poprawki dostępności w `AppNavigator.tsx` i `RunFormScreen.tsx`. Policzyło kontrast kolorów wg wzoru WCAG. Szkic tego sprawozdania na podstawie moich wyników. Testy u siebie na kopii mojego projektu przed zastosowaniem ich u mnie.
**Jak zweryfikowano wynik:** `npx tsc --noEmit` oraz `npm test` (19/19 PASS). Celowy błąd sprawdziłem lokalnie (1 failed) i w CI (czerwony CI #3), a naprawę przez `git revert` (zielony CI #4). Po aktualizacji bibliotek i po poprawkach dostępności sprawdziłem aplikację na iPhonie w Expo Go: przycisk „‹ Biegi”, a przed poprawką VoiceOver i większy tekst w ustawieniach iOS. Każdy commit przeglądałem przez `git status` i `git diff`.
**Elementy wykonane samodzielnie:** utworzenie brancha i scalenie PR z lab 3,4, instalacja i aktualizacja zależności (w tym decyzja o przyjęciu wersji zalecanych przez Expo),  uruchomienie testów, wprowadzenie i cofnięcie celowego błędu, wszystkie commity, push i obserwacja przebiegów CI, kontrole dostępności na telefonie (VoiceOver z panelem podpisów, większy tekst), redakcja sprawozdania.

**Warunki formalne:** sprawozdanie w Markdown, czytelne odnośniki do działającego kodu i diagramów, zrzuty ekranu renderujące się w repozytorium, identyfikacja autora i projektu. Oceniana jest zarówno implementacja, jak i zdolność wyjaśnienia własnych decyzji. Brak dowodów wykonania może ograniczyć liczbę punktów.
