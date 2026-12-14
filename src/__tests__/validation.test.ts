import { Route } from '../domain/types';
import {
  RouteFormInput,
  RunFormInput,
  validateRouteInput,
  validateRunInput,
} from '../domain/validation';

// Stała "dzisiejsza" data, żeby wynik testu nie zależał od dnia uruchomienia.
const TODAY = '2026-12-14';

const routes: Route[] = [
  { id: 'r1', name: 'Park Miejski', distanceKm: 5 },
  { id: 'r2', name: 'Nad rzeką', distanceKm: 8.5 },
];

function runInput(overrides: Partial<RunFormInput> = {}): RunFormInput {
  return { parentId: 'r1', date: '2026-12-01', durationMin: '30', notes: '', ...overrides };
}

function routeInput(overrides: Partial<RouteFormInput> = {}): RouteFormInput {
  return { name: 'Wokół jeziora', distanceKm: '6,5', ...overrides };
}

describe('validateRunInput (walidacja biegu)', () => {
  test('poprawny bieg nie ma błędów (przecinek w czasie jest dozwolony)', () => {
    expect(validateRunInput(runInput({ durationMin: '32,5' }), routes, TODAY)).toEqual({});
  });

  test('BR-01: czas 0 i czas ujemny są odrzucane', () => {
    expect(validateRunInput(runInput({ durationMin: '0' }), routes, TODAY).durationMin).toBe(
      'Czas musi być większy od zera.',
    );
    expect(validateRunInput(runInput({ durationMin: '-5' }), routes, TODAY).durationMin).toBe(
      'Czas musi być większy od zera.',
    );
  });

  test('BR-03: data w złym formacie, nieistniejąca i z przyszłości jest odrzucana', () => {
    expect(validateRunInput(runInput({ date: '01.12.2026' }), routes, TODAY).date).toMatch(
      /RRRR-MM-DD/,
    );
    expect(validateRunInput(runInput({ date: '2026-02-30' }), routes, TODAY).date).toBe(
      'Taka data nie istnieje w kalendarzu.',
    );
    expect(validateRunInput(runInput({ date: '2026-12-15' }), routes, TODAY).date).toBe(
      'Data biegu nie może być z przyszłości.',
    );
    // Dzisiejsza data jest jeszcze poprawna (granica).
    expect(validateRunInput(runInput({ date: TODAY }), routes, TODAY).date).toBeUndefined();
  });

  test('BR-04: bieg bez trasy lub z nieistniejącą trasą jest odrzucany', () => {
    expect(validateRunInput(runInput({ parentId: '' }), routes, TODAY).parentId).toBe(
      'Wybierz trasę.',
    );
    expect(validateRunInput(runInput({ parentId: 'nie-ma' }), routes, TODAY).parentId).toBe(
      'Wybrana trasa nie istnieje.',
    );
  });
});

describe('validateRouteInput (walidacja trasy)', () => {
  test('BR-01 i BR-03: pusta nazwa i dystans 0 są odrzucane, poprawna trasa przechodzi', () => {
    const errors = validateRouteInput(routeInput({ name: '   ', distanceKm: '0' }), routes);
    expect(errors.name).toBe('Podaj nazwę trasy.');
    expect(errors.distanceKm).toBe('Dystans musi być większy od zera.');
    expect(validateRouteInput(routeInput(), routes)).toEqual({});
  });

  test('nazwa trasy nie może się powtarzać, ale edytowana trasa może zachować swoją nazwę', () => {
    expect(validateRouteInput(routeInput({ name: 'park miejski' }), routes).name).toBe(
      'Trasa o takiej nazwie już istnieje.',
    );
    expect(validateRouteInput(routeInput({ name: 'Park Miejski' }), routes, 'r1').name).toBeUndefined();
  });
});