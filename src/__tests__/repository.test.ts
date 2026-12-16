import AsyncStorage from '@react-native-async-storage/async-storage';
import { asyncStorageRepository as repo } from '../data/asyncStorageRepository';
import { demoRoutes } from '../data/demoRoutes';
import { userMessage } from '../data/repository';
import { Run } from '../domain/types';

// Atrapa AsyncStorage dostarczana przez samą bibliotekę (dane w pamięci, bez telefonu).
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const park = demoRoutes[0];

function run(overrides: Partial<Run> = {}): Run {
  return { id: 'run-1', parentId: park.id, date: '2026-12-01', durationMin: 30, ...overrides };
}

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('repozytorium AsyncStorage (CRUD biegów i tras)', () => {
  test('pierwsze uruchomienie: brak danych = 3 trasy demonstracyjne i pusta lista biegów', async () => {
    expect(await repo.getRoutes()).toHaveLength(3);
    expect(await repo.getRuns()).toEqual([]);
  });

  test('Create, Read, Update, Delete biegu; edycja nie tworzy duplikatu', async () => {
    await repo.addRun(run());
    expect(await repo.getRuns()).toEqual([run()]);

    await repo.updateRun(run({ durationMin: 25, notes: 'szybciej' }));
    const afterUpdate = await repo.getRuns();
    expect(afterUpdate).toHaveLength(1);
    expect(afterUpdate[0].durationMin).toBe(25);

    await repo.deleteRun('run-1');
    expect(await repo.getRuns()).toEqual([]);
  });

  test('BR-04: nie można zapisać biegu z nieistniejącą trasą', async () => {
    await expect(repo.addRun(run({ parentId: 'nie-ma' }))).rejects.toThrow(
      'wybrana trasa nie istnieje',
    );
    expect(await repo.getRuns()).toEqual([]);
  });

  test('BR-04: trasy z biegiem nie da się usunąć, a po usunięciu biegu już tak', async () => {
    await repo.addRun(run());

    const error = await repo.deleteRoute(park.id).catch((e: unknown) => e);
    expect(userMessage(error, 'ogólny błąd')).toContain('ma przypisane biegi (1)');
    expect((await repo.getRoutes()).some((r) => r.id === park.id)).toBe(true);

    await repo.deleteRun('run-1');
    await repo.deleteRoute(park.id);
    expect((await repo.getRoutes()).some((r) => r.id === park.id)).toBe(false);
  });

  test('dodanie i edycja trasy zachowuje id i jest trwałe', async () => {
    await repo.addRoute({ id: 'new', name: 'Wokół jeziora', distanceKm: 6.5 });
    await repo.updateRoute({ id: 'new', name: 'Wokół jeziora', distanceKm: 7 });
    const routes = await repo.getRoutes();
    expect(routes).toHaveLength(4);
    expect(routes.find((r) => r.id === 'new')?.distanceKm).toBe(7);
  });
});