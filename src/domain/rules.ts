import { Route, Run } from './types';
import { isValidIsoDate } from './validation';

// ---------- Tempo (FR-10, BR-02) ----------

// Tempo = czas w minutach / dystans w km. Zwraca null, gdy nie da się policzyć.
export function calculatePace(durationMin: number, distanceKm: number): number | null {
  if (!(durationMin > 0) || !(distanceKm > 0)) {
    return null;
  }
  return durationMin / distanceKm;
}

// Tempo jako tekst, np. 5.5 -> "5:30 min/km".
export function formatPace(pace: number | null): string {
  if (pace === null || !Number.isFinite(pace)) {
    return '—';
  }
  let minutes = Math.floor(pace);
  let seconds = Math.round((pace - minutes) * 60);
  if (seconds === 60) {
    minutes += 1;
    seconds = 0;
  }
  return `${minutes}:${String(seconds).padStart(2, '0')} min/km`;
}

// Liczba z maks. dwoma miejscami po przecinku, np. 13.5 -> "13,5".
export function formatNumber(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return String(rounded).replace('.', ',');
}

// ---------- Relacja trasa -> biegi (BR-04) ----------

export function countRunsForRoute(routeId: string, runs: Run[]): number {
  return runs.filter((run) => run.parentId === routeId).length;
}

export type DeleteRouteCheck =
  | { allowed: true }
  | { allowed: false; runCount: number; reason: string };

// Trasę można usunąć tylko wtedy, gdy nie ma przypisanych biegów.
export function canDeleteRoute(routeId: string, runs: Run[]): DeleteRouteCheck {
  const runCount = countRunsForRoute(routeId, runs);
  if (runCount > 0) {
    return {
      allowed: false,
      runCount,
      reason: `Nie można usunąć trasy, bo ma przypisane biegi (${runCount}). Najpierw usuń te biegi lub przypisz je do innej trasy.`,
    };
  }
  return { allowed: true };
}

// ---------- Podsumowanie (kryterium akceptacji 3) ----------

export type RunSummary = {
  runCount: number;
  totalKm: number;
  totalMin: number;
  averagePace: number | null;
};

// Średnie tempo = suma minut / suma kilometrów (biegi bez istniejącej trasy pomijamy).
export function summarizeRuns(runs: Run[], routes: Route[]): RunSummary {
  let totalKm = 0;
  let totalMin = 0;
  let runCount = 0;
  for (const run of runs) {
    const route = routes.find((item) => item.id === run.parentId);
    if (!route) {
      continue;
    }
    totalKm += route.distanceKm;
    totalMin += run.durationMin;
    runCount += 1;
  }
  return {
    runCount,
    totalKm,
    totalMin,
    averagePace: calculatePace(totalMin, totalKm),
  };
}

// ---------- Wyszukiwanie, filtrowanie, sortowanie (FR-05, FR-06, FR-07) ----------

export type SortField = 'date' | 'name';
export type SortDirection = 'asc' | 'desc';

export type RunQuery = {
  search: string; // nazwa trasy lub fragment uwag
  routeId: string | null; // filtr po trasie (encja nadrzędna)
  dateFrom: string; // filtr po dacie: od (RRRR-MM-DD lub pusty)
  dateTo: string; // filtr po dacie: do (RRRR-MM-DD lub pusty)
  sortField: SortField;
  sortDirection: SortDirection;
};

export const DEFAULT_RUN_QUERY: RunQuery = {
  search: '',
  routeId: null,
  dateFrom: '',
  dateTo: '',
  sortField: 'date',
  sortDirection: 'desc',
};

export function filterAndSortRuns(runs: Run[], routes: Route[], query: RunQuery): Run[] {
  const nameById = new Map(routes.map((route) => [route.id, route.name]));
  const routeName = (run: Run) => nameById.get(run.parentId) ?? '';
  const search = query.search.trim().toLowerCase();
  const dateFrom = isValidIsoDate(query.dateFrom) ? query.dateFrom : '';
  const dateTo = isValidIsoDate(query.dateTo) ? query.dateTo : '';

  const filtered = runs.filter((run) => {
    if (query.routeId !== null && run.parentId !== query.routeId) {
      return false;
    }
    if (dateFrom !== '' && run.date < dateFrom) {
      return false;
    }
    if (dateTo !== '' && run.date > dateTo) {
      return false;
    }
    if (search !== '') {
      const inName = routeName(run).toLowerCase().includes(search);
      const inNotes = (run.notes ?? '').toLowerCase().includes(search);
      if (!inName && !inNotes) {
        return false;
      }
    }
    return true;
  });

  const direction = query.sortDirection === 'asc' ? 1 : -1;
  return [...filtered].sort((a, b) => {
    let result =
      query.sortField === 'name'
        ? routeName(a).localeCompare(routeName(b), 'pl')
        : a.date.localeCompare(b.date);
    if (result === 0) {
      // ten sam klucz: dodatkowo po dacie, żeby kolejność była stabilna
      result = a.date.localeCompare(b.date);
    }
    return result * direction;
  });
}

// Trasy alfabetycznie (lista tras i wybór trasy w formularzu).
export function sortRoutesByName(routes: Route[]): Route[] {
  return [...routes].sort((a, b) => a.name.localeCompare(b.name, 'pl'));
}