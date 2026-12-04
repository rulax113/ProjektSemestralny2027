import { Route } from './types';

// Górne granice wartości (BR-03: zakresy liczbowe i długości tekstów).
export const LIMITS = {
  routeNameMax: 60,
  distanceKmMax: 500,
  durationMinMax: 1440,
  notesMax: 500,
};

export type RunFormInput = {
  parentId: string;
  date: string;
  durationMin: string;
  notes: string;
};

export type RunFormErrors = {
  parentId?: string;
  date?: string;
  durationMin?: string;
  notes?: string;
};

export type RouteFormInput = {
  name: string;
  distanceKm: string;
};

export type RouteFormErrors = {
  name?: string;
  distanceKm?: string;
};

export function parseDecimal(text: string): number | null {
  const normalized = text.trim().replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) {
    return null;
  }
  return Number(normalized);
}

// Dzisiejsza data w formacie RRRR-MM-DD (czas lokalny telefonu).
export function todayIso(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function existsInCalendar(date: string): boolean {
  const [year, month, day] = date.split('-').map(Number);
  const check = new Date(year, month - 1, day);
  return (
    check.getFullYear() === year &&
    check.getMonth() === month - 1 &&
    check.getDate() === day
  );
}

// Poprawny format RRRR-MM-DD i dzień istniejący w kalendarzu.
export function isValidIsoDate(date: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && existsInCalendar(date);
}

export function validateRunInput(
  input: RunFormInput,
  routes: Route[],
  today: string = todayIso(),
): RunFormErrors {
  const errors: RunFormErrors = {};

  // BR-04: bieg musi wskazywać istniejącą trasę.
  if (input.parentId === '') {
    errors.parentId = 'Wybierz trasę.';
  } else if (!routes.some((route) => route.id === input.parentId)) {
    errors.parentId = 'Wybrana trasa nie istnieje.';
  }

  // BR-03: data w poprawnym formacie, istniejąca i nie z przyszłości.
  const date = input.date.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    errors.date = 'Podaj datę w formacie RRRR-MM-DD, np. 2026-11-17.';
  } else if (!existsInCalendar(date)) {
    errors.date = 'Taka data nie istnieje w kalendarzu.';
  } else if (date > today) {
    errors.date = 'Data biegu nie może być z przyszłości.';
  }

  // BR-01: czas musi być dodatni (i rozsądny: maks. 24 h).
  if (input.durationMin.trim() === '') {
    errors.durationMin = 'Podaj czas biegu w minutach.';
  } else {
    const minutes = parseDecimal(input.durationMin);
    if (minutes === null) {
      errors.durationMin = 'Podaj liczbę, np. 32 lub 32,5.';
    } else if (minutes <= 0) {
      errors.durationMin = 'Czas musi być większy od zera.';
    } else if (minutes > LIMITS.durationMinMax) {
      errors.durationMin = `Czas nie może przekraczać ${LIMITS.durationMinMax} min (24 h).`;
    }
  }

  if (input.notes.trim().length > LIMITS.notesMax) {
    errors.notes = `Uwagi mogą mieć najwyżej ${LIMITS.notesMax} znaków.`;
  }

  return errors;
}

export function validateRouteInput(
  input: RouteFormInput,
  routes: Route[],
  editedRouteId?: string,
): RouteFormErrors {
  const errors: RouteFormErrors = {};

  // BR-03: nazwa nie może być pusta ani powtórzona.
  const name = input.name.trim();
  if (name === '') {
    errors.name = 'Podaj nazwę trasy.';
  } else if (name.length > LIMITS.routeNameMax) {
    errors.name = `Nazwa może mieć najwyżej ${LIMITS.routeNameMax} znaków.`;
  } else if (
    routes.some(
      (route) =>
        route.id !== editedRouteId &&
        route.name.trim().toLowerCase() === name.toLowerCase(),
    )
  ) {
    errors.name = 'Trasa o takiej nazwie już istnieje.';
  }

  // BR-01: dystans musi być dodatni.
  if (input.distanceKm.trim() === '') {
    errors.distanceKm = 'Podaj dystans trasy w km.';
  } else {
    const km = parseDecimal(input.distanceKm);
    if (km === null) {
      errors.distanceKm = 'Podaj liczbę, np. 5 lub 8,5.';
    } else if (km <= 0) {
      errors.distanceKm = 'Dystans musi być większy od zera.';
    } else if (km > LIMITS.distanceKmMax) {
      errors.distanceKm = `Dystans nie może przekraczać ${LIMITS.distanceKmMax} km.`;
    }
  }

  return errors;
}

export function hasErrors(errors: object): boolean {
  return Object.keys(errors).length > 0;
}