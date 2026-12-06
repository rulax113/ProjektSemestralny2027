import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useLayoutEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { userMessage } from '../data/repository';
import { canDeleteRoute, formatNumber, formatPace, summarizeRuns } from '../domain/rules';
import { Route } from '../domain/types';
import {
  hasErrors,
  LIMITS,
  RouteFormErrors,
  RouteFormInput,
} from '../domain/validation';
import { RootStackParamList } from '../navigation/types';
import { useDiary } from '../state/DiaryContext';

type Props = NativeStackScreenProps<RootStackParamList, 'RouteForm'>;

// Dane startowe formularza: puste (nowa trasa) albo z istniejącej trasy (edycja).
function initialInput(route: Route | undefined): RouteFormInput {
  if (!route) {
    return { name: '', distanceKm: '' };
  }
  return {
    name: route.name,
    distanceKm: String(route.distanceKm).replace('.', ','),
  };
}

export default function RouteFormScreen({ navigation, route }: Props) {
  const routeId = route.params?.routeId;
  const isEdit = routeId !== undefined;
  const { routes, runs, addRoute, updateRoute, deleteRoute } = useDiary();
  const editedRoute = isEdit ? routes.find((item) => item.id === routeId) : undefined;

  const [input, setInput] = useState<RouteFormInput>(() => initialInput(editedRoute));
  const [errors, setErrors] = useState<RouteFormErrors>({});
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useLayoutEffect(() => {
    navigation.setOptions({ title: isEdit ? 'Trasa' : 'Nowa trasa' });
  }, [navigation, isEdit]);

  function update(field: keyof RouteFormInput, value: string) {
    setInput((current) => ({ ...current, [field]: value }));
  }

  async function handleSave() {
    if (busy) {
      return;
    }
    setBusy(true);
    setSaveError(null);
    try {
      const found = isEdit ? await updateRoute(routeId, input) : await addRoute(input);
      setErrors(found);
      if (!hasErrors(found)) {
        navigation.goBack();
      }
    } catch (error) {
      setSaveError(userMessage(error, 'Nie udało się zapisać trasy. Spróbuj ponownie.'));
    } finally {
      setBusy(false);
    }
  }

  async function performDelete() {
    if (!isEdit) {
      return;
    }
    setBusy(true);
    try {
      await deleteRoute(routeId);
      navigation.goBack();
    } catch (error) {
      setBusy(false);
      Alert.alert(
        'Nie udało się usunąć',
        userMessage(error, 'Nie udało się usunąć trasy. Spróbuj ponownie.'),
      );
    }
  }

  // BR-04: trasa z biegami jest blokowana od razu z informacją; pusta trasa wymaga potwierdzenia.
  function confirmDelete() {
    if (!isEdit || !editedRoute) {
      return;
    }
    const check = canDeleteRoute(routeId, runs);
    if (!check.allowed) {
      Alert.alert('Nie można usunąć trasy', check.reason);
      return;
    }
    Alert.alert(
      'Usunąć trasę?',
      `${editedRoute.name}. Tej operacji nie można cofnąć.`,
      [
        { text: 'Anuluj', style: 'cancel' },
        { text: 'Usuń', style: 'destructive', onPress: performDelete },
      ],
    );
  }

  if (isEdit && !editedRoute) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
        <View style={styles.container}>
          <Text style={styles.hint}>Nie znaleziono trasy. Mogła zostać usunięta.</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Statystyki trasy w trybie edycji (szczegóły trasy, FR-04 i FR-10).
  const routeRuns = isEdit ? runs.filter((run) => run.parentId === routeId) : [];
  const summary = summarizeRuns(routeRuns, routes);

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {isEdit ? (
          <View style={styles.stats}>
            <Stat label="BIEGI" value={String(summary.runCount)} />
            <Stat label="ŁĄCZNIE" value={`${formatNumber(summary.totalMin)} min`} />
            <Stat label="ŚR. TEMPO" value={formatPace(summary.averagePace)} />
          </View>
        ) : null}

        <Text style={styles.label}>NAZWA TRASY</Text>
        <TextInput
          style={styles.input}
          placeholder="np. Park Miejski"
          placeholderTextColor="#9aa59d"
          value={input.name}
          onChangeText={(text) => update('name', text)}
          maxLength={LIMITS.routeNameMax + 10}
        />
        {errors.name ? <Text style={styles.error}>{errors.name}</Text> : null}

        <Text style={styles.label}>DYSTANS (KM)</Text>
        <TextInput
          style={styles.input}
          placeholder="np. 8,5"
          placeholderTextColor="#9aa59d"
          value={input.distanceKm}
          onChangeText={(text) => update('distanceKm', text)}
          keyboardType="decimal-pad"
        />
        {errors.distanceKm ? <Text style={styles.error}>{errors.distanceKm}</Text> : null}
        {isEdit && summary.runCount > 0 ? (
          <Text style={styles.hint}>
            Zmiana dystansu przeliczy tempo wszystkich biegów na tej trasie.
          </Text>
        ) : null}

        <Pressable
          style={[styles.button, busy ? styles.buttonDisabled : null]}
          onPress={handleSave}
          disabled={busy}
        >
          <Text style={styles.buttonText}>
            {busy ? 'Zapisywanie…' : isEdit ? 'Zapisz zmiany' : 'Dodaj trasę'}
          </Text>
        </Pressable>
        {saveError ? <Text style={styles.error}>{saveError}</Text> : null}

        {isEdit ? (
          <Pressable
            style={[styles.buttonDanger, busy ? styles.buttonDisabled : null]}
            onPress={confirmDelete}
            disabled={busy}
          >
            <Text style={styles.buttonDangerText}>Usuń trasę</Text>
          </Pressable>
        ) : null}
      </ScrollView>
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

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f4f6f2' },
  container: { padding: 24, paddingBottom: 40 },
  stats: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e5eae4',
    paddingVertical: 14,
  },
  stat: { flex: 1, alignItems: 'center' },
  statLabel: { color: '#728078', fontSize: 10, fontWeight: '700', letterSpacing: 1.2 },
  statValue: { color: '#1d3427', fontSize: 15, fontWeight: '700', marginTop: 6 },
  label: {
    color: '#728078',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginTop: 22,
    marginBottom: 8,
  },
  hint: { color: '#8a958d', fontSize: 14, marginTop: 6 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e5eae4',
    paddingVertical: 13,
    paddingHorizontal: 14,
    fontSize: 16,
    color: '#1d3427',
  },
  error: { color: '#b3402f', fontSize: 13, marginTop: 6 },
  button: {
    backgroundColor: '#234a34',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 30,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  buttonDanger: {
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#e2b9b1',
  },
  buttonDangerText: { color: '#b3402f', fontSize: 16, fontWeight: '700' },
});