import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import { asyncStorageRepository as repository } from '../data/asyncStorageRepository';
import { newId } from '../data/id';
import { Route, Run } from '../domain/types';
import {
  hasErrors,
  parseDecimal,
  RouteFormErrors,
  RouteFormInput,
  RunFormErrors,
  RunFormInput,
  validateRouteInput,
  validateRunInput,
} from '../domain/validation';

type DiaryContextValue = {
  routes: Route[];
  runs: Run[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  // Biegi (FR-01). Zwracają błędy walidacji; błąd zapisu jest rzucany dalej.
  addRun: (input: RunFormInput) => Promise<RunFormErrors>;
  updateRun: (runId: string, input: RunFormInput) => Promise<RunFormErrors>;
  deleteRun: (runId: string) => Promise<void>;
  // Trasy (FR-02, BR-04).
  addRoute: (input: RouteFormInput) => Promise<RouteFormErrors>;
  updateRoute: (routeId: string, input: RouteFormInput) => Promise<RouteFormErrors>;
  deleteRoute: (routeId: string) => Promise<void>;
};

const DiaryContext = createContext<DiaryContextValue | null>(null);

// Zamienia poprawne (już zwalidowane) dane formularza na rekord biegu.
function toRun(id: string, input: RunFormInput): Run {
  const notes = input.notes.trim();
  return {
    id,
    parentId: input.parentId,
    date: input.date.trim(),
    durationMin: parseDecimal(input.durationMin)!,
    notes: notes === '' ? undefined : notes,
  };
}

// Zamienia poprawne (już zwalidowane) dane formularza na rekord trasy.
function toRoute(id: string, input: RouteFormInput): Route {
  return {
    id,
    name: input.name.trim(),
    distanceKm: parseDecimal(input.distanceKm)!,
  };
}

export function DiaryProvider({ children }: { children: ReactNode }) {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [runs, setRuns] = useState<Run[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Po każdej zmianie czytamy dane z zapisu, żeby ekran pokazywał to, co naprawdę zapisano.
  async function refresh() {
    setRoutes(await repository.getRoutes());
    setRuns(await repository.getRuns());
  }

  async function reload() {
    setLoading(true);
    setError(null);
    try {
      await refresh();
    } catch {
      setError('Nie udało się wczytać danych z pamięci telefonu.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    reload();
  }, []);

  // ---------- Biegi ----------

  async function addRun(input: RunFormInput): Promise<RunFormErrors> {
    const errors = validateRunInput(input, routes);
    if (hasErrors(errors)) {
      return errors;
    }
    await repository.addRun(toRun(newId(), input));
    await refresh();
    return {};
  }

  // Edycja zachowuje to samo id, więc nie powstaje nowy rekord.
  async function updateRun(runId: string, input: RunFormInput): Promise<RunFormErrors> {
    const errors = validateRunInput(input, routes);
    if (hasErrors(errors)) {
      return errors;
    }
    await repository.updateRun(toRun(runId, input));
    await refresh();
    return {};
  }

  async function deleteRun(runId: string): Promise<void> {
    await repository.deleteRun(runId);
    await refresh();
  }

  // ---------- Trasy ----------

  async function addRoute(input: RouteFormInput): Promise<RouteFormErrors> {
    const errors = validateRouteInput(input, routes);
    if (hasErrors(errors)) {
      return errors;
    }
    await repository.addRoute(toRoute(newId(), input));
    await refresh();
    return {};
  }

  async function updateRoute(routeId: string, input: RouteFormInput): Promise<RouteFormErrors> {
    const errors = validateRouteInput(input, routes, routeId);
    if (hasErrors(errors)) {
      return errors;
    }
    await repository.updateRoute(toRoute(routeId, input));
    await refresh();
    return {};
  }

  // BR-04: blokada jest w repozytorium; tutaj błąd idzie dalej do ekranu.
  async function deleteRoute(routeId: string): Promise<void> {
    await repository.deleteRoute(routeId);
    await refresh();
  }

  return (
    <DiaryContext.Provider
      value={{
        routes,
        runs,
        loading,
        error,
        reload,
        addRun,
        updateRun,
        deleteRun,
        addRoute,
        updateRoute,
        deleteRoute,
      }}
    >
      {children}
    </DiaryContext.Provider>
  );
}

export function useDiary(): DiaryContextValue {
  const context = useContext(DiaryContext);
  if (context === null) {
    throw new Error('useDiary musi być używany wewnątrz DiaryProvider.');
  }
  return context;
}