import AsyncStorage from '@react-native-async-storage/async-storage';
import { canDeleteRoute } from '../domain/rules';
import { Route, Run } from '../domain/types';
import { demoRoutes } from './demoRoutes';
import { DiaryRepository, diaryError } from './repository';

const ROUTES_KEY = 'runningdiary:routes';
const RUNS_KEY = 'runningdiary:runs';

async function readList<T>(key: string): Promise<T[] | null> {
  const raw = await AsyncStorage.getItem(key);
  if (raw === null) {
    return null;
  }
  return JSON.parse(raw) as T[];
}

async function writeList<T>(key: string, list: T[]): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(list));
}

// ---------- Odczyt ----------

async function getRoutes(): Promise<Route[]> {
  const routes = await readList<Route>(ROUTES_KEY);
  if (routes === null) {
    await writeList(ROUTES_KEY, demoRoutes);
    return demoRoutes;
  }
  return routes;
}

async function getRuns(): Promise<Run[]> {
  const runs = await readList<Run>(RUNS_KEY);
  return runs ?? [];
}

// BR-04: bieg musi wskazywać istniejącą trasę.
async function ensureRouteExists(routeId: string): Promise<void> {
  const routes = await getRoutes();
  if (!routes.some((route) => route.id === routeId)) {
    throw diaryError('Nie można zapisać biegu: wybrana trasa nie istnieje.');
  }
}

// ---------- Biegi (FR-01) ----------

async function addRun(run: Run): Promise<void> {
  await ensureRouteExists(run.parentId);
  const runs = await getRuns();
  if (runs.some((item) => item.id === run.id)) {
    throw diaryError('Taki bieg jest już zapisany.');
  }
  await writeList(RUNS_KEY, [...runs, run]);
}

// Edycja podmienia rekord o tym samym id, więc nie tworzy duplikatu.
async function updateRun(run: Run): Promise<void> {
  await ensureRouteExists(run.parentId);
  const runs = await getRuns();
  if (!runs.some((item) => item.id === run.id)) {
    throw diaryError('Nie można zapisać zmian: ten bieg już nie istnieje.');
  }
  await writeList(
    RUNS_KEY,
    runs.map((item) => (item.id === run.id ? run : item)),
  );
}

async function deleteRun(runId: string): Promise<void> {
  const runs = await getRuns();
  await writeList(
    RUNS_KEY,
    runs.filter((item) => item.id !== runId),
  );
}

// ---------- Trasy (FR-02) ----------

async function addRoute(route: Route): Promise<void> {
  const routes = await getRoutes();
  if (routes.some((item) => item.id === route.id)) {
    throw diaryError('Taka trasa jest już zapisana.');
  }
  await writeList(ROUTES_KEY, [...routes, route]);
}

async function updateRoute(route: Route): Promise<void> {
  const routes = await getRoutes();
  if (!routes.some((item) => item.id === route.id)) {
    throw diaryError('Nie można zapisać zmian: ta trasa już nie istnieje.');
  }
  await writeList(
    ROUTES_KEY,
    routes.map((item) => (item.id === route.id ? route : item)),
  );
}

// BR-04: trasy z przypisanymi biegami nie można usunąć.
async function deleteRoute(routeId: string): Promise<void> {
  const runs = await getRuns();
  const check = canDeleteRoute(routeId, runs);
  if (!check.allowed) {
    throw diaryError(check.reason);
  }
  const routes = await getRoutes();
  await writeList(
    ROUTES_KEY,
    routes.filter((item) => item.id !== routeId),
  );
}

export const asyncStorageRepository: DiaryRepository = {
  getRoutes,
  getRuns,
  addRun,
  updateRun,
  deleteRun,
  addRoute,
  updateRoute,
  deleteRoute,
};