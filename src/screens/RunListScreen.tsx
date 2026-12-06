import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  calculatePace,
  DEFAULT_RUN_QUERY,
  filterAndSortRuns,
  formatNumber,
  formatPace,
  RunQuery,
  SortField,
  sortRoutesByName,
  summarizeRuns,
} from '../domain/rules';
import { isValidIsoDate } from '../domain/validation';
import { RootStackParamList } from '../navigation/types';
import { useDiary } from '../state/DiaryContext';

type Props = NativeStackScreenProps<RootStackParamList, 'RunList'>;

// Komunikat dla pola daty w filtrze (pusty tekst = brak filtra).
function dateFilterError(value: string): string | null {
  if (value.trim() === '' || isValidIsoDate(value.trim())) {
    return null;
  }
  return 'Wpisz datę RRRR-MM-DD. Do tego czasu ten filtr nie działa.';
}

export default function RunListScreen({ navigation }: Props) {
  const { routes, runs, loading, error, reload } = useDiary();
  const [query, setQuery] = useState<RunQuery>(DEFAULT_RUN_QUERY);
  const [filtersOpen, setFiltersOpen] = useState(false);

  function change<K extends keyof RunQuery>(field: K, value: RunQuery[K]) {
    setQuery((current) => ({ ...current, [field]: value }));
  }

  function chooseSort(field: SortField) {
    // Ponowne kliknięcie tego samego pola odwraca kierunek (FR-07).
    if (query.sortField === field) {
      change('sortDirection', query.sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setQuery((current) => ({
        ...current,
        sortField: field,
        sortDirection: field === 'date' ? 'desc' : 'asc',
      }));
    }
  }

  // Nazwa i dystans trasy dla biegu.
  function routeOf(routeId: string) {
    return routes.find((item) => item.id === routeId);
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <Text style={styles.emptyText}>Ładowanie…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable style={[styles.button, styles.retry]} onPress={reload}>
            <Text style={styles.buttonText}>Spróbuj ponownie</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const visibleRuns = filterAndSortRuns(runs, routes, query);
  const summary = summarizeRuns(visibleRuns, routes);
  const fromError = dateFilterError(query.dateFrom);
  const toError = dateFilterError(query.dateTo);
  const rangeError =
    !fromError &&
    !toError &&
    query.dateFrom.trim() !== '' &&
    query.dateTo.trim() !== '' &&
    query.dateFrom.trim() > query.dateTo.trim()
      ? 'Data „od” jest późniejsza niż „do”, więc nic nie pasuje.'
      : null;
  const activeFilters =
    (query.routeId !== null ? 1 : 0) +
    (query.dateFrom.trim() !== '' ? 1 : 0) +
    (query.dateTo.trim() !== '' ? 1 : 0);
  const anyFilter = activeFilters > 0 || query.search.trim() !== '';
  const arrow = query.sortDirection === 'asc' ? '↑' : '↓';

  const header = (
    <View>
      <Text style={styles.eyebrow}>TWÓJ DZIENNIK AKTYWNOŚCI</Text>
      <Text style={styles.title}>RunningDiary</Text>

      {/* Podsumowanie widocznych biegów (kryterium akceptacji 3, BR-02) */}
      <View style={styles.summary}>
        <Stat label="BIEGI" value={String(summary.runCount)} />
        <Stat label="KM" value={formatNumber(summary.totalKm)} />
        <Stat label="ŚR. TEMPO" value={formatPace(summary.averagePace)} />
      </View>

      {/* FR-05: wyszukiwanie po nazwie trasy lub uwagach */}
      <TextInput
        style={[styles.input, styles.search]}
        placeholder="Szukaj: nazwa trasy lub uwagi"
        placeholderTextColor="#9aa59d"
        value={query.search}
        onChangeText={(text) => change('search', text)}
        autoCorrect={false}
        clearButtonMode="while-editing"
      />

      {/* FR-07: sortowanie po dacie lub nazwie, z kierunkiem */}
      <View style={styles.toolbar}>
        <Text style={styles.toolbarLabel}>Sortuj:</Text>
        <Chip
          label={query.sortField === 'date' ? `Data ${arrow}` : 'Data'}
          selected={query.sortField === 'date'}
          onPress={() => chooseSort('date')}
        />
        <Chip
          label={query.sortField === 'name' ? `Nazwa ${arrow}` : 'Nazwa'}
          selected={query.sortField === 'name'}
          onPress={() => chooseSort('name')}
        />
        <Pressable style={styles.filtersToggle} onPress={() => setFiltersOpen(!filtersOpen)}>
          <Text style={styles.link}>
            {filtersOpen ? 'Ukryj filtry' : `Filtry${activeFilters > 0 ? ` (${activeFilters})` : ''}`}
          </Text>
        </Pressable>
      </View>

      {/* FR-06: filtr po trasie (encja nadrzędna) i po dacie */}
      {filtersOpen ? (
        <View style={styles.filters}>
          <Text style={styles.label}>TRASA</Text>
          <View style={styles.chips}>
            <Chip
              label="Wszystkie"
              selected={query.routeId === null}
              onPress={() => change('routeId', null)}
            />
            {sortRoutesByName(routes).map((item) => (
              <Chip
                key={item.id}
                label={item.name}
                selected={query.routeId === item.id}
                onPress={() => change('routeId', item.id)}
              />
            ))}
          </View>

          <Text style={styles.label}>DATA OD – DO</Text>
          <View style={styles.dateRow}>
            <TextInput
              style={[styles.input, styles.dateInput]}
              placeholder="od RRRR-MM-DD"
              placeholderTextColor="#9aa59d"
              value={query.dateFrom}
              onChangeText={(text) => change('dateFrom', text)}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TextInput
              style={[styles.input, styles.dateInput]}
              placeholder="do RRRR-MM-DD"
              placeholderTextColor="#9aa59d"
              value={query.dateTo}
              onChangeText={(text) => change('dateTo', text)}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
          {fromError ? <Text style={styles.error}>Od: {fromError}</Text> : null}
          {toError ? <Text style={styles.error}>Do: {toError}</Text> : null}
          {rangeError ? <Text style={styles.error}>{rangeError}</Text> : null}
        </View>
      ) : null}

      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>Twoje biegi</Text>
        {anyFilter ? (
          <Pressable onPress={() => setQuery(DEFAULT_RUN_QUERY)} hitSlop={8}>
            <Text style={styles.link}>Wyczyść filtry</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={visibleRuns}
        keyExtractor={(run) => run.id}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={header}
        ListEmptyComponent={
          // FR-09: pusta lista vs brak wyników dla filtrów.
          runs.length === 0 ? (
            <Text style={styles.emptyText}>
              Brak biegów. Dodaj pierwszy bieg przyciskiem poniżej.
            </Text>
          ) : (
            <Text style={styles.emptyText}>
              Brak biegów pasujących do wyszukiwania lub filtrów.
            </Text>
          )
        }
        renderItem={({ item }) => {
          const runRoute = routeOf(item.parentId);
          const pace = runRoute ? calculatePace(item.durationMin, runRoute.distanceKm) : null;
          return (
            <Pressable
              style={styles.card}
              onPress={() => navigation.navigate('RunDetails', { runId: item.id })}
            >
              <Text style={styles.cardTitle}>{runRoute ? runRoute.name : 'Nieznana trasa'}</Text>
              <Text style={styles.cardMeta}>
                {item.date} · {formatNumber(item.durationMin)} min · {formatPace(pace)}
              </Text>
            </Pressable>
          );
        }}
      />
      <View style={styles.footer}>
        <Pressable
          style={[styles.button, styles.buttonSecondary]}
          onPress={() => navigation.navigate('RouteList')}
        >
          <Text style={styles.buttonSecondaryText}>Trasy</Text>
        </Pressable>
        <Pressable
          style={[styles.button, styles.buttonMain]}
          onPress={() => navigation.navigate('RunForm')}
        >
          <Text style={styles.buttonText}>Dodaj bieg</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={[styles.chip, selected ? styles.chipSelected : null]} onPress={onPress}>
      <Text style={[styles.chipText, selected ? styles.chipTextSelected : null]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f4f6f2' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  container: { padding: 24, paddingTop: 24, paddingBottom: 16 },
  eyebrow: { color: '#587462', fontSize: 11, fontWeight: '700', letterSpacing: 1.5 },
  title: { color: '#172b21', fontSize: 32, fontWeight: '800', marginTop: 6 },
  summary: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e5eae4',
    paddingVertical: 14,
    marginTop: 18,
  },
  stat: { flex: 1, alignItems: 'center' },
  statLabel: { color: '#728078', fontSize: 10, fontWeight: '700', letterSpacing: 1.2 },
  statValue: { color: '#1d3427', fontSize: 15, fontWeight: '700', marginTop: 6 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e5eae4',
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    color: '#1d3427',
  },
  search: { marginTop: 14 },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  toolbarLabel: { color: '#68766e', fontSize: 14 },
  filtersToggle: { marginLeft: 'auto', paddingVertical: 6 },
  link: { color: '#234a34', fontSize: 14, fontWeight: '600' },
  filters: {
    backgroundColor: '#fff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e5eae4',
    padding: 14,
    marginTop: 12,
  },
  label: {
    color: '#728078',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginTop: 6,
    marginBottom: 8,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  chip: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#dfe5e0',
  },
  chipSelected: { backgroundColor: '#234a34', borderColor: '#234a34' },
  chipText: { color: '#36483c', fontSize: 14, fontWeight: '500' },
  chipTextSelected: { color: '#fff' },
  dateRow: { flexDirection: 'row', gap: 8 },
  dateInput: { flex: 1, fontSize: 15 },
  error: { color: '#b3402f', fontSize: 13, marginTop: 6 },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 22,
    marginBottom: 12,
  },
  sectionTitle: { color: '#22372a', fontSize: 18, fontWeight: '700' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5eae4',
  },
  cardTitle: { color: '#1d3427', fontSize: 17, fontWeight: '700' },
  cardMeta: { color: '#68766e', fontSize: 14, marginTop: 6 },
  emptyText: { color: '#8a958d', fontSize: 14, lineHeight: 21 },
  errorText: { color: '#b3402f', fontSize: 14, lineHeight: 21, textAlign: 'center' },
  retry: { marginTop: 16, paddingHorizontal: 24 },
  footer: {
    flexDirection: 'row',
    gap: 10,
    padding: 16,
    backgroundColor: '#f4f6f2',
    borderTopWidth: 1,
    borderTopColor: '#e4e9e3',
  },
  button: { backgroundColor: '#234a34', borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  buttonMain: { flex: 2 },
  buttonSecondary: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#cfd8d1',
  },
  buttonSecondaryText: { color: '#234a34', fontSize: 16, fontWeight: '700' },
});