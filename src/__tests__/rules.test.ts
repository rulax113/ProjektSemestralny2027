import {
  calculatePace,
  canDeleteRoute,
  DEFAULT_RUN_QUERY,
  filterAndSortRuns,
  formatPace,
  summarizeRuns,
} from '../domain/rules';
import { Route, Run } from '../domain/types';

const routes: Route[] = [
  { id: 'park', name: 'Park Miejski', distanceKm: 5 },
  { id: 'rzeka', name: 'Nad rzeką', distanceKm: 8.5 },
  { id: 'pusta', name: 'Las i wzgórza', distanceKm: 12 },
];

const runs: Run[] = [
  { id: 'a', parentId: 'park', date: '2026-11-20', durationMin: 30, notes: 'deszcz' },
  { id: 'b', parentId: 'rzeka', date: '2026-11-25', durationMin: 51 },
  { id: 'c', parentId: 'park', date: '2026-12-01', durationMin: 25 },
];

describe('tempo (FR-10, BR-02)', () => {
  test('tempo = czas w minutach / dystans w km, wyświetlane jako min:ss', () => {
    expect(calculatePace(30, 5)).toBe(6);
    expect(formatPace(calculatePace(33, 6))).toBe('5:30 min/km');
    expect(formatPace(calculatePace(64, 8.5))).toBe('7:32 min/km');
  });

  test('tempa nie da się policzyć dla zerowego dystansu lub czasu', () => {
    expect(calculatePace(30, 0)).toBeNull();
    expect(calculatePace(0, 5)).toBeNull();
    expect(formatPace(null)).toBe('—');
  });

  test('podsumowanie: średnie tempo = suma minut / suma km', () => {
    const summary = summarizeRuns(runs, routes);
    expect(summary.runCount).toBe(3);
    expect(summary.totalKm).toBe(18.5);
    expect(summary.totalMin).toBe(106);
    expect(formatPace(summary.averagePace)).toBe('5:44 min/km');
  });
});

describe('BR-04: usuwanie trasy z biegami', () => {
  test('przypadek negatywny: trasy z biegami nie wolno usunąć', () => {
    const check = canDeleteRoute('park', runs);
    expect(check.allowed).toBe(false);
    if (!check.allowed) {
      expect(check.runCount).toBe(2);
      expect(check.reason).toContain('ma przypisane biegi (2)');
    }
  });

  test('przypadek pozytywny: trasę bez biegów można usunąć', () => {
    expect(canDeleteRoute('pusta', runs)).toEqual({ allowed: true });
  });
});

describe('wyszukiwanie, filtrowanie, sortowanie (FR-05, FR-06, FR-07)', () => {
  test('domyślnie najnowszy bieg jest pierwszy', () => {
    expect(filterAndSortRuns(runs, routes, DEFAULT_RUN_QUERY).map((r) => r.id)).toEqual([
      'c',
      'b',
      'a',
    ]);
  });

  test('wyszukiwanie po uwagach bez względu na wielkość liter i filtr po trasie', () => {
    expect(
      filterAndSortRuns(runs, routes, { ...DEFAULT_RUN_QUERY, search: 'DESZCZ' }).map((r) => r.id),
    ).toEqual(['a']);
    expect(
      filterAndSortRuns(runs, routes, { ...DEFAULT_RUN_QUERY, routeId: 'rzeka' }).map((r) => r.id),
    ).toEqual(['b']);
  });

  test('filtr dat od–do i sortowanie po nazwie rosnąco', () => {
    expect(
      filterAndSortRuns(runs, routes, {
        ...DEFAULT_RUN_QUERY,
        dateFrom: '2026-11-21',
        dateTo: '2026-11-30',
      }).map((r) => r.id),
    ).toEqual(['b']);
    expect(
      filterAndSortRuns(runs, routes, {
        ...DEFAULT_RUN_QUERY,
        sortField: 'name',
        sortDirection: 'asc',
      }).map((r) => r.id),
    ).toEqual(['b', 'a', 'c']);
  });
});