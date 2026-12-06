# Laboratorium 3 — sprawozdanie projektowe

**Przedmiot:** Budowa aplikacji mobilnych z użyciem technologii frontendowych  
**Student / identyfikator:** Dominik Ruszkiewicz  
**Projekt biznesowy:** MOB-012 — RunningDiary
**Framework:** React Native + Expo + TypeScript 
**Data zajęć:** [19.11.2026]  
**Repozytorium:** [github.com/rulax113/ProjektSemestralny2027](https://github.com/rulax113/ProjektSemestralny2027)  
**Commit / tag odpowiadający oddaniu:** ostatni commit z kodem lab 3: [`44e9428`](https://github.com/rulax113/ProjektSemestralny2027/commit/44e9428); wszystkie commity lab 3 w tabeli poniżej.
| Commit | Zakres |
| ------ | ------ |
| [`f5aa5fb`](https://github.com/rulax113/ProjektSemestralny2027/commit/f5aa5fb) | domena: walidacja trasy, data nie z przyszłości, limity, reguły (tempo, blokada usunięcia trasy, filtrowanie, sortowanie, podsumowanie) |
| [`9e2a29a`](https://github.com/rulax113/ProjektSemestralny2027/commit/9e2a29a) | dane: edycja i usuwanie biegów, dodawanie/edycja/usuwanie tras z blokadą BR-04 w repozytorium |
| [`5e2bb39`](https://github.com/rulax113/ProjektSemestralny2027/commit/5e2bb39) | stan: akcje CRUD biegów i tras w `DiaryContext`, `reload()` |
| [`350ec26`](https://github.com/rulax113/ProjektSemestralny2027/commit/350ec26) | biegi: edycja, usuwanie z potwierdzeniem, tempo w szczegółach |
| [`1f01ff4`](https://github.com/rulax113/ProjektSemestralny2027/commit/1f01ff4) | trasy: lista, dodawanie, edycja, blokada usunięcia trasy z biegami |
| [`44e9428`](https://github.com/rulax113/ProjektSemestralny2027/commit/44e9428) | lista biegów: wyszukiwanie, filtr trasy i dat, sortowanie, podsumowanie ze średnim tempem |

> Wypełnij na podstawie własnych działań. Odpowiedzi powinny zawierać dowody (pliki, commity, PR, wyniki uruchomienia), nie same deklaracje.

## Zasady opracowania

1. Odpowiedz samodzielnie, korzystając z materiałów udostępnionych na Moodle oraz dodatkowych źródeł technicznych (np. oficjalnej dokumentacji).
2. Nie ograniczaj odpowiedzi do definicji. Wyjaśniaj własnymi słowami, uzasadniaj wnioski i podawaj przykłady.
3. W zadaniach odnoszących się do projektu użyj **własnego, przydzielonego tematu aplikacji**.
4. Podaj źródła wykorzystane do opracowania odpowiedzi. Sam link bez wskazania, do czego został wykorzystany, nie wystarcza.

## T1. Analiza zmian w architekturze interfejsu

1. Wybierz jeden problem z własnej aplikacji (np. odświeżenie listy po zapisie, aktualizacja szczegółów, synchronizacja formularza).
2. Opisz, jak ten problem można byłoby rozwiązać przez ręczną manipulację widokiem, a jak jest rozwiązany w wybranym frameworku.
3. Wskaż **konkretny plik i funkcję/komponent** oraz uzasadnij korzyści i koszty przyjętego podejścia.

**Odpowiedź:**

**Problem:** po edycji biegu (np. zmiana czasu z 2 na 6 minut) ta sama zmiana musi pojawić się w kilku miejscach naraz: w szczegółach biegu (czas i tempo), na karcie biegu na liście (czas i tempo), w podsumowaniu nad listą (suma minut i średnie tempo) oraz w statystykach trasy na liście tras. Do tego lista może być w tym momencie przefiltrowana lub posortowana po dacie.

**Ręczna manipulacja widokiem:** po zapisie trzeba byłoby samemu znaleźć każdy element, który pokazuje ten bieg, i podmienić w nim tekst: w szczegółach, na karcie listy, w podsumowaniu i w statystykach trasy. Do tego ponownie przeliczyć tempo, sprawdzić, czy bieg nadal pasuje do filtra, i przestawić go w kolejności. Każde nowe miejsce, które pokazuje bieg, to kolejny fragment kodu do zapamiętania. Wystarczy pominąć jeden, żeby ekran pokazywał stare dane (np. stare tempo w podsumowaniu).

**Rozwiązanie w React Native:** dane są w jednym miejscu, w stanie `runs` i `routes` w `DiaryProvider`. Widok jest funkcją tego stanu.
- `updateRun()` w [`src/state/DiaryContext.tsx`](../src/state/DiaryContext.tsx) waliduje dane, zapisuje bieg przez repozytorium, a potem wywołuje `refresh()`. Ta funkcja czyta trasy i biegi z AsyncStorage i ustawia je w stanie (`setRuns`, `setRoutes`).
- Zmiana stanu powoduje, że React sam ponownie renderuje ekrany korzystające z `useDiary()`:
  - [`RunDetailsScreen`](../src/screens/RunDetailsScreen.tsx) szuka biegu po `runId` (`runs.find`) i liczy tempo przez `calculatePace`;
  - [`RunListScreen`](../src/screens/RunListScreen.tsx) przy każdym renderze liczy `filterAndSortRuns(runs, routes, query)` i `summarizeRuns(visibleRuns, routes)` z [`src/domain/rules.ts`](../src/domain/rules.ts);
  - [`RouteListScreen`](../src/screens/RouteListScreen.tsx) liczy statystyki trasy z tego samego stanu.
- Nie ma kodu, który „pamięta”, gdzie bieg jest wyświetlony. Każdy ekran opisuje tylko, jak wygląda dla danego stanu.

**Korzyści:**
- jedno źródło prawdy: wszystkie ekrany pokazują te same dane, więc nie da się zapomnieć o odświeżeniu jednego miejsca;
- wartości wyliczane (tempo, podsumowanie, kolejność, filtr) liczą się zawsze od nowa, więc są spójne. Widać to na zrzutach [19](assets/lab-03/19-m3-szczegoly-przed-edycja.png) i [20](assets/lab-03/20-m3-szczegoly-po-edycji.png): po edycji szczegóły od razu pokazują 6 min i 6:00 min/km;
- logika (filtrowanie, tempo) jest w czystych funkcjach w `src/domain`, które można testować bez telefonu (plan na lab 4).

**Koszty:**
- po każdym zapisie aplikacja czyta z AsyncStorage obie listy w całości i wylicza listę od nowa. Przy kilkudziesięciu biegach to bez znaczenia, przy tysiącach trzeba by zapisywać zmiany bardziej punktowo albo zmienić magazyn (np. SQLite);
- zmiana w kontekście renderuje ponownie wszystkie ekrany, które używają `useDiary()`, także te, których zmiana nie dotyczy;
- trzeba rozumieć model „stan → widok”. Np. tempo nie jest zapisywane w biegu, tylko liczone, więc edycja dystansu trasy zmienia tempo wszystkich jej biegów (opis w T6).

**Dowód w repozytorium:** `updateRun` i `refresh` w [`src/state/DiaryContext.tsx`](../src/state/DiaryContext.tsx), commity [`5e2bb39`](https://github.com/rulax113/ProjektSemestralny2027/commit/5e2bb39) i [`350ec26`](https://github.com/rulax113/ProjektSemestralny2027/commit/350ec26); zrzuty [19](assets/lab-03/19-m3-szczegoly-przed-edycja.png), [20](assets/lab-03/20-m3-szczegoly-po-edycji.png), [21](assets/lab-03/21-m5-lista-przed-restartem.png).

## T2. Implementacja Create i Read oraz przepływ danych

> Operacje C/R powstały w laboratorium 2, zweryfikuj je i wskaż ich aktualną implementację; nie przepisuj rozwiązania tylko na potrzeby sprawozdania.

- Encja główna: **Bieg (`Run`), encja podrzędna z karty MOB-012, przypisana do Trasy (`Route`), relacja Trasa (1) → (N) Bieg.**
- Model danych i identyfikator rekordu: **[`src/domain/types.ts`](../src/domain/types.ts): `Run { id, parentId, date, durationMin, notes? }`, `Route { id, name, distanceKm }`. `id` to lokalny UUID v4 z `randomUUID()` z `expo-crypto` ([`src/data/id.ts`](../src/data/id.ts)). `parentId` to klucz obcy wskazujący `Route.id`. Data jest tekstem `RRRR-MM-DD`, czas i dystans są liczbami.**
- Ścieżka operacji Create (ekran → walidacja → logika → zapis): **[`RunFormScreen`](../src/screens/RunFormScreen.tsx) `handleSave()` → `addRun(input)` z `useDiary()` → `validateRunInput()` w [`src/domain/validation.ts`](../src/domain/validation.ts) (przy błędach zwraca komunikaty do ekranu i nic nie zapisuje) → `toRun(newId(), input)` zamienia tekst na liczby → `asyncStorageRepository.addRun()` w [`src/data/asyncStorageRepository.ts`](../src/data/asyncStorageRepository.ts) sprawdza, czy trasa istnieje (`ensureRouteExists`) i czy `id` się nie powtarza, potem zapisuje listę jako JSON pod kluczem `runningdiary:runs` → `refresh()` ustawia stan → `navigation.goBack()`.**
- Ścieżka operacji Read (źródło → lista → szczegóły): **AsyncStorage (`runningdiary:routes`, `runningdiary:runs`) → `getRoutes()` / `getRuns()` (`JSON.parse`) → `reload()` w `DiaryProvider` przy starcie → stan `routes` i `runs` → [`RunListScreen`](../src/screens/RunListScreen.tsx): `filterAndSortRuns` + `summarizeRuns`, `FlatList` z kartami (trasa, data, czas, tempo) → kliknięcie karty przekazuje `runId` w parametrach nawigacji → [`RunDetailsScreen`](../src/screens/RunDetailsScreen.tsx): `runs.find(id)` i `calculatePace`.**
- Jak odróżniasz pustą listę od błędu odczytu? **Brak klucza w AsyncStorage to poprawny stan „brak danych”: `getRuns()` zwraca `[]`, a lista pokazuje „Brak biegów. Dodaj pierwszy bieg przyciskiem poniżej.” ([zrzut 01](assets/lab-03/01-lista-pusta.png)). Błąd odczytu (wyjątek z AsyncStorage lub uszkodzony JSON) jest łapany w `reload()` i ustawia `error`: ekran pokazuje „Nie udało się wczytać danych z pamięci telefonu.” i przycisk „Spróbuj ponownie”. Dodatkowo lista odróżnia pustą bazę od braku wyników filtrowania: „Brak biegów pasujących do wyszukiwania lub filtrów.” ([zrzut 18](assets/lab-03/18-wyszukiwanie-brak-wynikow.png)). Stanu błędu odczytu nie udało się wywołać ręcznie w Expo Go. Sprawdziłem go w kodzie, test automatyczny jest w planie na lab 4.**

**Dowody:**
- kod: [`src/screens/RunFormScreen.tsx`](../src/screens/RunFormScreen.tsx), [`src/state/DiaryContext.tsx`](../src/state/DiaryContext.tsx), [`src/data/asyncStorageRepository.ts`](../src/data/asyncStorageRepository.ts), [`src/screens/RunListScreen.tsx`](../src/screens/RunListScreen.tsx), [`src/screens/RunDetailsScreen.tsx`](../src/screens/RunDetailsScreen.tsx);
- commity: [`9e2a29a`](https://github.com/rulax113/ProjektSemestralny2027/commit/9e2a29a), [`5e2bb39`](https://github.com/rulax113/ProjektSemestralny2027/commit/5e2bb39), [`44e9428`](https://github.com/rulax113/ProjektSemestralny2027/commit/44e9428);
- zrzuty: [02 formularz z podglądem tempa](assets/lab-03/02-bieg-nowy-formularz-tempo.png), [04 szczegóły z tempem](assets/lab-03/04-bieg-szczegoly-tempo.png), [14 lista z podsumowaniem](assets/lab-03/14-lista-podsumowanie.png), [15](assets/lab-03/15-wyszukiwanie-sortowanie-data.png) i [16](assets/lab-03/16-wyszukiwanie-sortowanie-nazwa.png) wyszukiwanie i sortowanie, [17 wyszukiwanie „Nad”](assets/lab-03/17-wyszukiwanie-nad-rzeka.png), [01 pusta lista](assets/lab-03/01-lista-pusta.png), [18 brak wyników](assets/lab-03/18-wyszukiwanie-brak-wynikow.png).

## T3. Implementacja Update i Delete

1. Opisz sposób identyfikacji edytowanego rekordu i zabezpieczenie przed przypadkowym utworzeniem duplikatu.
2. Opisz, co dzieje się po zatwierdzeniu edycji i jak aktualizowane są lista oraz szczegóły.
3. Opisz sposób usuwania rekordu, ewentualne potwierdzenie i wpływ na encję powiązaną.
4. Wyjaśnij, dlaczego wybrana polityka usuwania jest właściwa dla domeny projektu.

**Odpowiedź:**

1. **Identyfikacja i brak duplikatu.** Przycisk „Edytuj” w szczegółach otwiera ten sam formularz co dodawanie, ale z parametrem `runId` (`navigation.navigate('RunForm', { runId })`, typ w [`src/navigation/types.ts`](../src/navigation/types.ts)). [`RunFormScreen`](../src/screens/RunFormScreen.tsx) na podstawie `runId` wypełnia pola danymi biegu (`initialInput`) i zmienia tytuł na „Edycja biegu”. Zapis wywołuje `updateRun(runId, input)`, a nie `addRun`. `toRun(runId, input)` zachowuje **to samo `id`**, a nowe UUID nie jest generowane. W repozytorium `updateRun` podmienia rekord o tym `id` (`runs.map`), a jeśli takiego biegu już nie ma, rzuca błąd zamiast dopisać nowy. Dodatkowo `addRun` odrzuca rekord z istniejącym `id`. Formularz blokuje przycisk w trakcie zapisu (`saving`), więc dwukrotne kliknięcie nie wyśle dwóch zapisów. W teście M3 po edycji na liście nadal był jeden bieg z 2026-12-04 ([zrzut 21](assets/lab-03/21-m5-lista-przed-restartem.png)).
2. **Po zatwierdzeniu edycji:** walidacja (`validateRunInput`, te same reguły co przy dodawaniu) → zapis w AsyncStorage → `refresh()` czyta dane od nowa i ustawia stan → formularz się zamyka (`goBack`). Wracamy do szczegółów, które same pokazują nowe wartości, bo szukają biegu po `runId` w aktualnym stanie. Lista i podsumowanie przeliczają się z tego samego stanu (opis w T1). Przy błędzie walidacji formularz zostaje otwarty z komunikatem pod polem, a dane nie są zapisywane.
3. **Usuwanie biegu:** przycisk „Usuń bieg” w [`RunDetailsScreen`](../src/screens/RunDetailsScreen.tsx) najpierw pokazuje okno `Alert` „Usunąć bieg?” z nazwą trasy i datą oraz przyciskami Anuluj i Usuń ([zrzut 05](assets/lab-03/05-bieg-usuwanie-potwierdzenie.png)). Po potwierdzeniu: `deleteRun(runId)` → repozytorium zapisuje listę bez tego biegu → `refresh()` → powrót do listy ([zrzut 24](assets/lab-03/24-m4-lista-po-usunieciu.png)). Usunięcie biegu nie zmienia trasy, ale zmieniają się jej statystyki (liczba biegów, średnie tempo), bo są liczone z biegów. **Usuwanie trasy** (encji nadrzędnej) jest blokowane, jeśli trasa ma biegi (reguła MOB-012-BR-04). `canDeleteRoute()` w [`src/domain/rules.ts`](../src/domain/rules.ts) liczy przypisane biegi. [`RouteFormScreen`](../src/screens/RouteFormScreen.tsx) od razu pokazuje okno „Nie można usunąć trasy” z liczbą biegów i przyczyną. Ta sama reguła jest sprawdzana w `deleteRoute()` w repozytorium, więc trasy nie da się usunąć także z pominięciem ekranu. Trasę bez biegów można usunąć po potwierdzeniu.
4. **Dlaczego blokada, a nie usuwanie kaskadowe lub zostawianie „sierot”:** biegi to historia treningów biegacza. Usunięcie trasy razem z biegami (kaskada) po jednym kliknięciu kasowałoby niezauważenie wiele wpisów. Zostawienie biegów bez trasy łamałoby relację z karty: bieg nie miałby dystansu, więc nie dałoby się policzyć tempa (BR-02), a lista pokazywałaby „Nieznana trasa”. Blokada z komunikatem wymusza świadomą decyzję: użytkownik najpierw usuwa biegi albo przypisuje je do innej trasy (edycja biegu pozwala zmienić trasę), a dopiero potem usuwa trasę. Taką politykę wskazuje też wprost specyfikacja MOB-012 (BR-04, kryterium akceptacji 4).

**Dowody:**
- kod: `updateRun`, `deleteRun`, `deleteRoute`, `ensureRouteExists` w [`src/data/asyncStorageRepository.ts`](../src/data/asyncStorageRepository.ts); `canDeleteRoute` w [`src/domain/rules.ts`](../src/domain/rules.ts); `confirmDelete` w [`RunDetailsScreen.tsx`](../src/screens/RunDetailsScreen.tsx) i [`RouteFormScreen.tsx`](../src/screens/RouteFormScreen.tsx);
- commity: [`9e2a29a`](https://github.com/rulax113/ProjektSemestralny2027/commit/9e2a29a), [`350ec26`](https://github.com/rulax113/ProjektSemestralny2027/commit/350ec26), [`1f01ff4`](https://github.com/rulax113/ProjektSemestralny2027/commit/1f01ff4);
- zrzuty: [06](assets/lab-03/06-bieg-szczegoly-przed-edycja.png), [07](assets/lab-03/07-bieg-edycja-formularz.png), [08](assets/lab-03/08-bieg-edycja-zmiana-czasu.png) (formularz edycji), [19](assets/lab-03/19-m3-szczegoly-przed-edycja.png) i [20](assets/lab-03/20-m3-szczegoly-po-edycji.png) (przed i po edycji), [05](assets/lab-03/05-bieg-usuwanie-potwierdzenie.png) (potwierdzenie usunięcia), [24](assets/lab-03/24-m4-lista-po-usunieciu.png) (lista po usunięciu), [25](assets/lab-03/25-m6-trasa-blokada-usuniecia.png) (blokada usunięcia trasy).

## T4. Walidacja i reguła biznesowa

Wybierz **co najmniej trzy** przypadki walidacji, w tym **minimum jedną regułę biznesową z indywidualnej specyfikacji**.

| Pole / operacja | Warunek poprawności | Zachowanie przy błędzie | Lokalizacja implementacji |
| --------------- | ------------------- | ----------------------- | ------------------------- |
| Bieg: czas (`durationMin`), MOB-012-BR-01, BR-03 | liczba (przecinek lub kropka), większa od zera, maks. 1440 min (24 h) | czerwony komunikat pod polem, np. „Czas musi być większy od zera.”; bieg nie jest zapisywany, formularz zostaje otwarty | `validateRunInput()` w [`src/domain/validation.ts`](../src/domain/validation.ts), wywoływane w `addRun` i `updateRun` w [`src/state/DiaryContext.tsx`](../src/state/DiaryContext.tsx) |
| Bieg: data, MOB-012-BR-03 | format `RRRR-MM-DD`, dzień istnieje w kalendarzu, data nie z przyszłości | komunikat pod polem: „Podaj datę w formacie RRRR-MM-DD…”, „Taka data nie istnieje w kalendarzu.” lub „Data biegu nie może być z przyszłości.” ([zrzut 03](assets/lab-03/03-bieg-walidacja-data-z-przyszlosci.png)); brak zapisu | `validateRunInput()`, `isValidIsoDate()`, `todayIso()` w [`src/domain/validation.ts`](../src/domain/validation.ts) |
| Trasa: nazwa i dystans, MOB-012-BR-01, BR-03 | nazwa niepusta, maks. 60 znaków, niepowtórzona (bez względu na wielkość liter); dystans większy od zera, maks. 500 km | komunikaty pod polami, np. „Dystans musi być większy od zera.” ([zrzut 13](assets/lab-03/13-trasa-walidacja-dystans-zero.png)), „Trasa o takiej nazwie już istnieje.”; brak zapisu | `validateRouteInput()` w [`src/domain/validation.ts`](../src/domain/validation.ts), wywoływane w `addRoute` i `updateRoute` |
| Usunięcie trasy, **reguła biznesowa MOB-012-BR-04** | trasa nie ma przypisanych biegów | okno „Nie można usunąć trasy” z liczbą biegów i informacją, co zrobić ([zrzut 25](assets/lab-03/25-m6-trasa-blokada-usuniecia.png)); trasa zostaje | `canDeleteRoute()` w [`src/domain/rules.ts`](../src/domain/rules.ts); sprawdzenie w `confirmDelete` ([`RouteFormScreen.tsx`](../src/screens/RouteFormScreen.tsx)) i drugi raz w `deleteRoute()` ([`asyncStorageRepository.ts`](../src/data/asyncStorageRepository.ts)) |
| Zapis biegu, **MOB-012-BR-04** (relacja) | `parentId` wskazuje istniejącą trasę | „Wybierz trasę.” / „Wybrana trasa nie istnieje.” pod listą tras; repozytorium dodatkowo odrzuca zapis | `validateRunInput()` oraz `ensureRouteExists()` w [`asyncStorageRepository.ts`](../src/data/asyncStorageRepository.ts) |

**Dlaczego sama blokada przycisku w UI nie wystarcza?**

Wyłączony przycisk pilnuje tylko jednej drogi do zapisu, i to tylko na jednym ekranie. Nie sprawdza też samych wartości: przycisk „Zapisz” jest aktywny, a użytkownik i tak może wpisać czas `0` albo datę z przyszłości. Dlatego reguły są w warstwie domeny (`src/domain`) i wywoływane w `DiaryContext` przed każdym zapisem, niezależnie od ekranu.

Najważniejsza reguła, BR-04, jest sprawdzana jeszcze raz w repozytorium tuż przed zapisem. Stan ekranu może być nieaktualny. Przykład: formularz biegu jest otwarty, a trasa w międzyczasie zostaje usunięta. Wtedy kontrola na ekranie przepuściłaby zapis, a `ensureRouteExists()` go zatrzyma. Tak samo `deleteRoute()` nie usunie trasy z biegami, nawet gdyby w przyszłości ktoś dodał inny przycisk usuwania i zapomniał o sprawdzeniu. Reguły w osobnych funkcjach można też przetestować automatycznie bez uruchamiania interfejsu (plan na lab 4). UI odpowiada tu za wygodę: komunikaty pod polami i blokadę podwójnego kliknięcia w czasie zapisu. Za poprawność danych odpowiadają domena i repozytorium.

## T5. Stan aplikacji, trwałość i obsługa błędów

- Wskaż przykład stanu tymczasowego i stanu trwałego: **Tymczasowy: treść formularza (`input`), błędy walidacji (`errors`), flagi `saving` / `busy`, a na liście biegów wyszukiwanie, filtry i sortowanie (`query` w `useState` w [`RunListScreen`](../src/screens/RunListScreen.tsx)). Znikają po zamknięciu ekranu lub aplikacji, i to celowo, bo po restarcie użytkownik widzi pełną, nieprzefiltrowaną listę. Trwały: listy tras i biegów w AsyncStorage pod kluczami `runningdiary:routes` i `runningdiary:runs` ([`asyncStorageRepository.ts`](../src/data/asyncStorageRepository.ts)), a w pamięci ich kopia w stanie `DiaryProvider`.**
- Jak dane są odczytywane po ponownym uruchomieniu aplikacji? **`DiaryProvider` w `useEffect` przy starcie wywołuje `reload()`: `loading = true` → `getRoutes()` i `getRuns()` czytają JSON z AsyncStorage → stan `routes` i `runs` → `loading = false`. Przy pierwszym uruchomieniu, gdy klucza tras jeszcze nie ma, zapisują się 3 fikcyjne trasy demonstracyjne. Test M5: przed zamknięciem 3 biegi, 10,5 km, 7:37 min/km. Po zamknięciu Expo Go i ponownym uruchomieniu te same 3 biegi i te same wartości ([21](assets/lab-03/21-m5-lista-przed-restartem.png), [22](assets/lab-03/22-m5-expo-go-po-zamknieciu.png), [23](assets/lab-03/23-m5-lista-po-restarcie.png)).**
- Jak obsługujesz stany: pusto, ładowanie (jeśli operacja asynchroniczna), błąd, sukces? **Pusto: „Brak biegów. Dodaj pierwszy bieg…” ([01](assets/lab-03/01-lista-pusta.png)), osobno „Brak biegów pasujących do wyszukiwania lub filtrów.” ([18](assets/lab-03/18-wyszukiwanie-brak-wynikow.png)) i „Brak tras…” na liście tras. Ładowanie: „Ładowanie…” podczas `reload()`, a w formularzu przycisk „Zapisywanie…”, zablokowany w czasie zapisu. Błąd: przy wczytaniu komunikat i przycisk „Spróbuj ponownie” (`reload()`), przy walidacji czerwone komunikaty pod polami, przy zapisie komunikat pod przyciskiem, przy usuwaniu okno `Alert`. Sukces: formularz się zamyka, a lista, szczegóły i podsumowanie pokazują nowe dane. Po usunięciu następuje powrót do listy.**
- Co stanie się, gdy zapis do magazynu danych się nie powiedzie? **`AsyncStorage.setItem` rzuca wyjątek, więc `addRun` / `updateRun` nie dochodzi do `refresh()`. Stan w pamięci zostaje taki jak przed zapisem, więc ekran nie pokazuje danych, których nie ma w telefonie. Wyjątek łapie `handleSave` w formularzu: pod przyciskiem pojawia się „Nie udało się zapisać biegu. Spróbuj ponownie.”, formularz zostaje otwarty z wpisanymi danymi, a użytkownik może ponowić zapis. Błędy reguł biznesowych (np. „wybrana trasa nie istnieje”) pokazują konkretną przyczynę dzięki `diaryError()` i `userMessage()` w [`src/data/repository.ts`](../src/data/repository.ts). Ograniczenie: awarii AsyncStorage nie dało się wywołać ręcznie w Expo Go. Tę ścieżkę sprawdziłem przeglądem kodu, a test automatyczny jest w planie na lab 4.**

**Dowody:** [`src/state/DiaryContext.tsx`](../src/state/DiaryContext.tsx) (`reload`, `refresh`), [`src/data/repository.ts`](../src/data/repository.ts) (`diaryError`, `userMessage`), [`src/screens/RunListScreen.tsx`](../src/screens/RunListScreen.tsx) (stany listy), [`src/screens/RunFormScreen.tsx`](../src/screens/RunFormScreen.tsx) (`handleSave`); commity [`5e2bb39`](https://github.com/rulax113/ProjektSemestralny2027/commit/5e2bb39), [`44e9428`](https://github.com/rulax113/ProjektSemestralny2027/commit/44e9428).

## T6. Weryfikacja manualna i refleksja

Przeprowadź testy **na uruchomionej aplikacji**; w tabeli wpisz rzeczywisty wynik.

Środowisko: iPhone, Expo Go, serwer `npx expo start` na Windows 11. Testy wykonane na kodzie z commita [`44e9428`](https://github.com/rulax113/ProjektSemestralny2027/commit/44e9428) (M2 wcześniej, na wersji formularza z commita [`f5aa5fb`](https://github.com/rulax113/ProjektSemestralny2027/commit/f5aa5fb); walidacja daty od tego czasu się nie zmieniła).

| ID  | Scenariusz i dane testowe | Oczekiwany rezultat | Faktyczny rezultat | PASS/FAIL | Dowód |
| --- | ------------------------- | ------------------- | ------------------ | --------- | ----- |
| M1  | Dodanie poprawnego rekordu: trasa Park Miejski (5 km), data 2022-10-10, czas 22 min | bieg zapisany, widoczny na liście i w szczegółach, tempo 22 / 5 = 4:24 min/km | bieg pojawił się na liście; szczegóły: Park Miejski, 5 km, 2022-10-10, 22 min, tempo 4:24 min/km; w formularzu działa podgląd tempa na żywo | PASS | [02](assets/lab-03/02-bieg-nowy-formularz-tempo.png), [04](assets/lab-03/04-bieg-szczegoly-tempo.png) |
| M2  | Próba dodania niepoprawnego rekordu: Park Miejski, data 2030-12-12, czas 15 min | zapis zablokowany, komunikat o przyczynie | pod datą komunikat „Data biegu nie może być z przyszłości.”, bieg nie został zapisany, formularz otwarty; dodatkowo czas `0` daje „Czas musi być większy od zera.”, a dystans trasy `0` daje „Dystans musi być większy od zera.” | PASS | [03](assets/lab-03/03-bieg-walidacja-data-z-przyszlosci.png), [13](assets/lab-03/13-trasa-walidacja-dystans-zero.png) |
| M3  | Edycja istniejącego rekordu: bieg Las i wzgórza (trasa 1 km), 2026-12-04, czas 2 → 6 min | szczegóły i lista pokazują nowe wartości, brak duplikatu | szczegóły: 6 min, tempo 6:00 min/km (przed: 2 min, 2:00); na liście jeden bieg z 2026-12-04 z nowymi wartościami | PASS | [19](assets/lab-03/19-m3-szczegoly-przed-edycja.png), [20](assets/lab-03/20-m3-szczegoly-po-edycji.png), [21](assets/lab-03/21-m5-lista-przed-restartem.png) |
| M4  | Usunięcie rekordu: bieg Las i wzgórza 2026-12-04 (6 min), „Usuń bieg” → „Usuń” | okno potwierdzenia; po potwierdzeniu bieg znika z listy | okno „Usunąć bieg?” z Anuluj / Usuń; po usunięciu lista ma 2 biegi, podsumowanie przeliczone: 9,5 km, 74 / 9,5 = 7:47 min/km | PASS | [05](assets/lab-03/05-bieg-usuwanie-potwierdzenie.png) (okno potwierdzenia, zrzut dla innego biegu), [24](assets/lab-03/24-m4-lista-po-usunieciu.png) (lista po usunięciu) |
| M5  | Restart aplikacji i odczyt danych: 3 biegi na liście, zamknięcie Expo Go i ponowne uruchomienie | te same rekordy i relacje po restarcie | przed i po: 3 biegi (Las i wzgórza 2026-12-04, Nad rzeką 2022-12-12, Las i wzgórza 2022-12-12), 10,5 km, 7:37 min/km (80 / 10,5); trasy przy biegach bez zmian | PASS | [21](assets/lab-03/21-m5-lista-przed-restartem.png), [22](assets/lab-03/22-m5-expo-go-po-zamknieciu.png), [23](assets/lab-03/23-m5-lista-po-restarcie.png) |
| M6  | Przypadek naruszenia reguły biznesowej BR-04: Trasy → Las i wzgórza (ma przypisany bieg) → „Usuń trasę” | operacja zablokowana z informacją o zależnościach | okno „Nie można usunąć trasy”: „Nie można usunąć trasy, bo ma przypisane biegi (1). Najpierw usuń te biegi lub przypisz je do innej trasy.”; trasa została na liście | PASS | [25](assets/lab-03/25-m6-trasa-blokada-usuniecia.png) |

Dodatkowo sprawdzone ręcznie: wyszukiwanie po nazwie trasy, sortowanie po dacie i nazwie w obu kierunkach ([15](assets/lab-03/15-wyszukiwanie-sortowanie-data.png), [16](assets/lab-03/16-wyszukiwanie-sortowanie-nazwa.png), [17](assets/lab-03/17-wyszukiwanie-nad-rzeka.png)), brak wyników ([18](assets/lab-03/18-wyszukiwanie-brak-wynikow.png)), dodawanie i edycja trasy ([10](assets/lab-03/10-trasy-lista.png), [11](assets/lab-03/11-trasa-nowa-formularz.png), [12](assets/lab-03/12-trasa-szczegoly-edycja.png)).

Uwaga do danych na zrzutach: trasa „Las i wzgórza” ma na części zrzutów 12 km (zrzuty 06–08, 10), a na późniejszych 1 km (14–16, 19–23). To skutek edycji dystansu tej trasy w czasie testów, a nie błąd aplikacji. Tempo biegów tej trasy przeliczyło się zgodnie z nowym dystansem.

**Najtrudniejszy problem i sposób jego rozwiązania (3–6 zdań):** Przykład z tego projektu do przerobienia: podczas testów zmieniłem dystans trasy „Las i wzgórza” z 12 km na 1 km i tempo wszystkich jej starych biegów zmieniło się, np. z 0:10 na 2:00 min/km. Musiałem zdecydować, czy tempo zapisywać w biegu w chwili dodania, czy liczyć z aktualnego dystansu trasy. Wybrałem liczenie na bieżąco funkcją `calculatePace`, bo bieg według karty MOB-012 nie ma własnego dystansu, tylko wskazuje trasę, a zapisane tempo mogłoby przestać zgadzać się z danymi. Żeby to nie zaskakiwało użytkownika, w edycji trasy z biegami pokazuje się informacja „Zmiana dystansu przeliczy tempo wszystkich biegów na tej trasie”.

## Podsumowanie i samoocena

- Zaimplementowane funkcjonalności: **Pełny CRUD biegów (FR-01) z potwierdzeniem usunięcia. Tworzenie, przegląd ze statystykami i edycja tras (FR-02) oraz usuwanie pustej trasy. Przypisanie biegu do istniejącej trasy (FR-03). Lista i szczegóły (FR-04). Wyszukiwanie po nazwie trasy i uwagach (FR-05). Filtr po trasie i zakresie dat (FR-06). Sortowanie po dacie i nazwie w obu kierunkach (FR-07). Walidacja wymaganych pól, zakresów, dat i relacji (FR-08). Komunikaty błędów, stany pustej listy i braku wyników (FR-09). Tempo w szczegółach, na liście i w podsumowaniu (FR-10). Trwały zapis w AsyncStorage (FR-11). Blokada usunięcia trasy z biegami (BR-04).**
- Znane ograniczenia / błędy: **Brak testów automatycznych. Przycisk „wstecz” na ekranach podrzędnych pokazuje techniczną nazwę ekranu „RunList” zamiast polskiego tekstu (widoczne na zrzutach 04, 10, 20). Datę wpisuje się ręcznie jako tekst, bez kalendarza. Etykiety pól mają mały rozmiar czcionki (10 pt), a przyciski nie mają etykiet dostępności. Zmiana dystansu trasy przelicza tempo wszystkich jej biegów (świadoma decyzja, opis w T6). Dystans i czas są zapisywane jako liczby JavaScript (binarny float); w aplikacji nie ma kwot pieniężnych, a wartości są zaokrąglane do 2 miejsc przy wyświetlaniu. Ścieżki awarii AsyncStorage nie sprawdziłem ręcznie. Dane w telefonie są nieszyfrowane. Aplikację testowałem tylko na iPhonie w Expo Go.**
- Co pozostaje do laboratorium 4: **Testy automatyczne (min. 5, w tym BR-04 i BR-01 w przypadku pozytywnym i negatywnym) dla funkcji z `src/domain`. Workflow GitHub Actions dla `push` i `pull_request` (instalacja, `tsc`, testy). Audyt prywatności, bezpieczeństwa i dostępności oraz poprawki z niego (m.in. etykieta przycisku „wstecz”, etykiety dostępności, rozmiar czcionki etykiet).**

### Kryteria zaliczenia

- Pełny CRUD głównej encji i zapis trwały; aplikacja uruchamia się i działa.
- Co najmniej jedna reguła biznesowa zgodna z przydzieloną specyfikacją.
- Obsługa błędów i czytelne stany interfejsu.
- Uzupełnione odpowiedzi oraz dowody możliwe do zweryfikowania w repozytorium.
- Wyniki testów odzwierciedlają rzeczywiste działanie; wykryte błędy nie są ukrywane.

## Źródła

- [Specyfikacja MOB-012](../business-requirements_12.md): wymagania FR-01–FR-11, reguły BR-01–BR-04 i kryteria akceptacji, na których oparłem zakres, walidację i scenariusze M1–M6.
- [React: Thinking in React](https://react.dev/learn/thinking-in-react): podejście „stan → widok” i wyliczanie danych pochodnych zamiast ich przechowywania (T1).
- [React: Passing Data Deeply with Context](https://react.dev/learn/passing-data-deeply-with-context): wspólny stan tras i biegów w `DiaryProvider` (T1, T5).
- [React Navigation: Passing parameters to routes](https://reactnavigation.org/docs/params): przekazywanie `runId` / `routeId` do szczegółów i formularza edycji (T3).
- [React Native: Alert](https://reactnative.dev/docs/alert): okna potwierdzenia usunięcia i blokady usunięcia trasy (T3, M4, M6).
- [React Native: FlatList](https://reactnative.dev/docs/flatlist): lista biegów z `ListEmptyComponent` dla stanów pustych (T2, T5).
- [Async Storage: Usage](https://react-native-async-storage.github.io/async-storage/docs/usage): zapis i odczyt list jako JSON oraz obsługa błędów (T2, T5).

## Użycie narzędzi AI (jeżeli dotyczy)

**Narzędzia i zakres pomocy:** Korzystałem z Claude’a i ChatGPT. Pomogły mi przeanalizować wymagania MOB-012, podzielić pracę na etapy oraz przygotować propozycje kodu i dokumentacji. Claude przygotował treść kodu dla części plików aplikacji. Wklejałem ją do projektu etapami, uruchamiałem aplikację i wprowadzałem poprawki, gdy pojawiały się błędy.

**Jak zweryfikowano wynik:** Każdy plik `npx tsc --noEmit` (bez błędów). Każdy etap sprawdzałem na iPhonie w Expo Go według listy kroków, zanim zrobiłem commit. Przed commitami przeglądałem zmiany przez `git status` i `git diff`. Testy M1–M6 wykonałem na działającej aplikacji, a wyniki w tabeli pochodzą z moich zrzutów ekranu. Wartości tempa i podsumowań sprawdziłem ręcznie (np. 80 min / 10,5 km = 7:37 min/km).

**Elementy wykonane samodzielnie:** Poprawki, uruchomienie kodu, testy na telefonie, zrzuty ekranu, wszystkie commity i push na branch `feature/lab3-crud`, wybór danych testowych, zredagowałem sprawozdanie i opisy.

**Warunki formalne:** sprawozdanie w Markdown, czytelne odnośniki do działającego kodu i diagramów, zrzuty ekranu renderujące się w repozytorium, identyfikacja autora i projektu. Oceniana jest zarówno implementacja, jak i zdolność wyjaśnienia własnych decyzji. Brak dowodów wykonania może ograniczyć liczbę punktów.