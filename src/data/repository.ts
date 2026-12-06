import { Route, Run } from '../domain/types';

export interface DiaryRepository {
  getRoutes(): Promise<Route[]>;
  getRuns(): Promise<Run[]>;
  addRun(run: Run): Promise<void>;
  updateRun(run: Run): Promise<void>;
  deleteRun(runId: string): Promise<void>;
  addRoute(route: Route): Promise<void>;
  updateRoute(route: Route): Promise<void>;
  deleteRoute(routeId: string): Promise<void>;
}

// Błąd reguły biznesowej: jego treść można pokazać użytkownikowi.
const DIARY_ERROR = 'DiaryError';

export function diaryError(message: string): Error {
  const error = new Error(message);
  error.name = DIARY_ERROR;
  return error;
}

// Komunikat dla użytkownika: przyczyna z reguły biznesowej albo ogólny tekst.
export function userMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.name === DIARY_ERROR) {
    return error.message;
  }
  return fallback;
}