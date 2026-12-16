# RunningDiary

Prosta aplikacja mobilna do zapisywania tras i biegów. Projekt realizuje kartę MOB-012 ([specyfikacja](business-requirements_12.md)). Dane są zapisywane lokalnie w telefonie, bez backendu i logowania.

## Stan projektu (po laboratorium 4)

Działa (sprawdzone ręcznie na iPhonie w Expo Go):

- **biegi:** dodawanie, lista, szczegóły, edycja i usuwanie z potwierdzeniem (FR-01, FR-04, FR-09);
- **trasy:** lista, dodawanie, podgląd ze statystykami i edycja (FR-02); usunięcie trasy z przypisanymi biegami jest blokowane z komunikatem, pustą trasę można usunąć po potwierdzeniu (BR-04);
- **przypisanie biegu do trasy:** bieg musi wskazywać istniejącą trasę (FR-03, BR-04);
- **walidacja** (FR-08, BR-01, BR-03): wymagana trasa, data RRRR-MM-DD istniejąca w kalendarzu i nie z przyszłości, czas i dystans większe od zera (z górnymi limitami), niepusta i niepowtórzona nazwa trasy, limit długości uwag;
- **wyszukiwanie** po nazwie trasy i uwagach (FR-05);
- **filtrowanie** po trasie oraz po zakresie dat od–do (FR-06);
- **sortowanie** po dacie lub nazwie trasy, rosnąco i malejąco (FR-07);
- **tempo** = czas w minutach / dystans w km w szczegółach i na liście oraz **podsumowanie** (liczba biegów, kilometry, średnie tempo) dla widocznych biegów i dla każdej trasy (FR-10, BR-02);
- **stany interfejsu:** ładowanie, błąd wczytania z przyciskiem „Spróbuj ponownie”, pusta lista, brak wyników filtrowania, błąd zapisu (FR-09);
- **trwały zapis** w AsyncStorage, dane zostają po zamknięciu aplikacji (FR-11);
- trzy fikcyjne trasy demonstracyjne tworzone przy pierwszym uruchomieniu.

Jakość (laboratorium 4, szczegóły w [sprawozdaniu](reports/lab-04.md)):

- **19 testów automatycznych** (Jest + `jest-expo`) w `src/__tests__/`: walidacja, tempo, reguła BR-04 (przypadek pozytywny, negatywny i graniczny), wyszukiwanie, filtry, sortowanie, CRUD na atrapie AsyncStorage;
- **CI w GitHub Actions** ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) przy każdym `push` i `pull_request`: `npm ci` → `npm run typecheck` → `npm test`;
- **audyt dostępności:** polski napis przycisku „wstecz”, etykiety i stany dla VoiceOvera oraz kontrast zgodny z WCAG AA w formularzu biegu.

## Zrzuty ekranu (laboratorium 3, iPhone, Expo Go)

| Lista z podsumowaniem | Szczegóły biegu i tempo | Edycja biegu |
| --------------------- | ----------------------- | ------------ |
| <img src="reports/assets/lab-03/14-lista-podsumowanie.png" width="200" alt="Lista biegów z podsumowaniem i średnim tempem"> | <img src="reports/assets/lab-03/04-bieg-szczegoly-tempo.png" width="200" alt="Szczegóły biegu z wyliczonym tempem"> | <img src="reports/assets/lab-03/08-bieg-edycja-zmiana-czasu.png" width="200" alt="Formularz edycji biegu z podglądem tempa"> |

| Potwierdzenie usunięcia | Lista tras | Walidacja trasy |
| ----------------------- | ---------- | --------------- |
| <img src="reports/assets/lab-03/05-bieg-usuwanie-potwierdzenie.png" width="200" alt="Okno potwierdzenia usunięcia biegu"> | <img src="reports/assets/lab-03/10-trasy-lista.png" width="200" alt="Lista tras z liczbą biegów i średnim tempem"> | <img src="reports/assets/lab-03/13-trasa-walidacja-dystans-zero.png" width="200" alt="Komunikat: dystans musi być większy od zera"> |

Wszystkie zrzuty z laboratorium 3 są w folderze [reports/assets/lab-03](reports/assets/lab-03). Zrzuty z laboratorium 2 są w [sprawozdaniu z laboratorium 2](reports/lab-02.md).

## Technologia

React Native z Expo i TypeScript. Uzasadnienie oraz porównanie alternatyw znajdują się w [decyzji technologicznej](docs/technology-decision.md) i [porównaniu](docs/technology-comparison.md).

Biblioteki (dodane w laboratorium 2, w laboratorium 3 bez nowych zależności):

- `@react-navigation/native` i `@react-navigation/native-stack` (z `react-native-screens` i `react-native-safe-area-context`): nawigacja między ekranami;
- `@react-native-async-storage/async-storage`: lokalny trwały zapis;
- `expo-crypto`: generowanie identyfikatorów UUID.

Stan aplikacji jest w React Context (wbudowany w React, bez dodatkowej biblioteki). Okna potwierdzenia korzystają z wbudowanego `Alert` z React Native. Uzasadnienie wyborów jest w [architekturze](docs/architecture.md).

## Uruchomienie

Wymagane: Node.js LTS, npm, Git oraz Expo Go na telefonie. Do lokalnego uruchomienia:

```powershell
npm install
npx expo start
```

Zeskanuj kod QR w Expo Go. Środowisko bieżące ma Node.js 24.22.1

Sprawdzenie typów i testy:

```powershell
npm run typecheck
npm test
```

## Struktura projektu

```text
App.tsx          punkt wejścia: uruchamia stan i nawigację
src/
  domain/        modele (Route, Run), walidacja, reguły (tempo, blokada usunięcia trasy, filtrowanie, sortowanie, podsumowanie)
  data/          repozytorium, zapis w AsyncStorage, UUID, trasy demonstracyjne
  state/         stan aplikacji i operacje CRUD (DiaryContext)
  navigation/    nawigacja i typy ekranów
  screens/       ekrany biegów (lista, szczegóły, formularz) i tras (lista, formularz)
docs/            wymagania, architektura, plan, decyzje technologiczne
reports/         sprawozdania i zrzuty ekranu
```

## Dokumentacja i praca

- [Specyfikacja biznesowa MOB-012](business-requirements_12.md)
- [Wymagania MOB-012](docs/requirements.md)
- [Architektura](docs/architecture.md)
- [Plan kolejnych etapów](docs/plan.md)
- Sprawozdania: [laboratorium 1](reports/lab-01.md), [laboratorium 2](reports/lab-02.md), [laboratorium 3](reports/lab-03.md), [laboratorium 4](reports/lab-04.md)