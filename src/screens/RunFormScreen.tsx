import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useLayoutEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { userMessage } from '../data/repository';
import { calculatePace, formatNumber, formatPace, sortRoutesByName } from '../domain/rules';
import { Run } from '../domain/types';
import {
  hasErrors,
  LIMITS,
  parseDecimal,
  RunFormErrors,
  RunFormInput,
  todayIso,
} from '../domain/validation';
import { RootStackParamList } from '../navigation/types';
import { useDiary } from '../state/DiaryContext';

type Props = NativeStackScreenProps<RootStackParamList, 'RunForm'>;

// Audyt dostępności: ciemniejsze kolory tekstów pomocniczych (kontrast min. 4,5:1, WCAG AA).
const LABEL_COLOR = '#4f5c54'; // 6,5:1 na tle #f4f6f2 (wcześniej #728078: 3,8:1)
const HINT_COLOR = '#5c6a61'; // 5,2:1 na tle #f4f6f2 (wcześniej #8a958d: 2,9:1)
const PLACEHOLDER_COLOR = '#6b766f'; // 4,7:1 na białym polu (wcześniej #9aa59d: 2,6:1)

// Dane startowe formularza: puste (nowy bieg) albo z istniejącego biegu (edycja).
function initialInput(run: Run | undefined): RunFormInput {
  if (!run) {
    return { parentId: '', date: '', durationMin: '', notes: '' };
  }
  return {
    parentId: run.parentId,
    date: run.date,
    durationMin: String(run.durationMin).replace('.', ','),
    notes: run.notes ?? '',
  };
}

export default function RunFormScreen({ navigation, route }: Props) {
  const runId = route.params?.runId;
  const isEdit = runId !== undefined;
  const { routes, runs, addRun, updateRun } = useDiary();
  const editedRun = isEdit ? runs.find((item) => item.id === runId) : undefined;

  const [input, setInput] = useState<RunFormInput>(() => initialInput(editedRun));
  const [errors, setErrors] = useState<RunFormErrors>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Tytuł w nagłówku zależy od trybu.
  useLayoutEffect(() => {
    navigation.setOptions({ title: isEdit ? 'Edycja biegu' : 'Nowy bieg' });
  }, [navigation, isEdit]);

  // Zmienia jedno pole formularza.
  function update(field: keyof RunFormInput, value: string) {
    setInput((current) => ({ ...current, [field]: value }));
  }

  // Podgląd tempa na żywo (BR-02), gdy wybrano trasę i wpisano poprawny czas.
  const selectedRoute = routes.find((item) => item.id === input.parentId);
  const minutes = parseDecimal(input.durationMin);
  const previewPace =
    selectedRoute && minutes !== null ? calculatePace(minutes, selectedRoute.distanceKm) : null;

  async function handleSave() {
    if (saving) {
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      const found = isEdit ? await updateRun(runId, input) : await addRun(input);
      setErrors(found);
      if (!hasErrors(found)) {
        navigation.goBack();
      }
    } catch (error) {
      setSaveError(userMessage(error, 'Nie udało się zapisać biegu. Spróbuj ponownie.'));
    } finally {
      setSaving(false);
    }
  }

  // Edycja biegu, który w międzyczasie zniknął (np. został usunięty).
  if (isEdit && !editedRun) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
        <View style={styles.container}>
          <Text style={styles.hint}>Nie znaleziono biegu do edycji. Mógł zostać usunięty.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>TRASA</Text>
        {routes.length === 0 ? (
          <Text style={styles.hint}>Brak tras do wyboru. Najpierw dodaj trasę.</Text>
        ) : (
          <View style={styles.chips}>
            {sortRoutesByName(routes).map((item) => {
              const selected = input.parentId === item.id;
              return (
                <Pressable
                  key={item.id}
                  style={[styles.chip, selected ? styles.chipSelected : null]}
                  onPress={() => update('parentId', item.id)}
                  // Audyt dostępności: VoiceOver czyta nazwę, rolę i to, czy trasa jest wybrana.
                  accessibilityRole="button"
                  accessibilityLabel={`Trasa ${item.name}, ${formatNumber(item.distanceKm)} km`}
                  accessibilityState={{ selected }}
                >
                  <Text style={[styles.chipText, selected ? styles.chipTextSelected : null]}>
                    {item.name} · {formatNumber(item.distanceKm)} km
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
        {errors.parentId ? <Text style={styles.error} accessibilityRole="alert">{errors.parentId}</Text> : null}

        <View style={styles.labelRow}>
          <Text style={styles.labelInline}>DATA</Text>
          <Pressable
            onPress={() => update('date', todayIso())}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Wstaw dzisiejszą datę"
          >
            <Text style={styles.link}>Wstaw dzisiejszą</Text>
          </Pressable>
        </View>
        <TextInput
          style={styles.input}
          placeholder="RRRR-MM-DD"
          placeholderTextColor={PLACEHOLDER_COLOR}
          accessibilityLabel="Data biegu w formacie rok, miesiąc, dzień"
          value={input.date}
          onChangeText={(text) => update('date', text)}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {errors.date ? <Text style={styles.error} accessibilityRole="alert">{errors.date}</Text> : null}

        <Text style={styles.label}>CZAS (MIN)</Text>
        <TextInput
          style={styles.input}
          placeholder="np. 32,5"
          placeholderTextColor={PLACEHOLDER_COLOR}
          accessibilityLabel="Czas biegu w minutach"
          value={input.durationMin}
          onChangeText={(text) => update('durationMin', text)}
          keyboardType="decimal-pad"
        />
        {errors.durationMin ? <Text style={styles.error} accessibilityRole="alert">{errors.durationMin}</Text> : null}
        {previewPace !== null ? (
          <Text style={styles.hint}>Tempo: {formatPace(previewPace)}</Text>
        ) : null}

        <Text style={styles.label}>UWAGI (OPCJONALNE)</Text>
        <TextInput
          style={[styles.input, styles.inputMultiline]}
          placeholder="np. lekki bieg po pracy"
          placeholderTextColor={PLACEHOLDER_COLOR}
          accessibilityLabel="Uwagi, opcjonalne"
          value={input.notes}
          onChangeText={(text) => update('notes', text)}
          multiline
        />
        <Text style={styles.counter}>
          {input.notes.trim().length}/{LIMITS.notesMax}
        </Text>
        {errors.notes ? <Text style={styles.error} accessibilityRole="alert">{errors.notes}</Text> : null}

        <Pressable
          style={[styles.button, saving ? styles.buttonDisabled : null]}
          onPress={handleSave}
          disabled={saving}
          accessibilityRole="button"
          accessibilityState={{ disabled: saving, busy: saving }}
        >
          <Text style={styles.buttonText}>
            {saving ? 'Zapisywanie…' : isEdit ? 'Zapisz zmiany' : 'Zapisz'}
          </Text>
        </Pressable>
        {saveError ? <Text style={styles.error} accessibilityRole="alert">{saveError}</Text> : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f4f6f2' },
  container: { padding: 24, paddingBottom: 40 },
  label: {
    color: LABEL_COLOR,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginTop: 22,
    marginBottom: 8,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 22,
    marginBottom: 8,
  },
  labelInline: { color: LABEL_COLOR, fontSize: 12, fontWeight: '700', letterSpacing: 1.2 },
  link: { color: '#234a34', fontSize: 13, fontWeight: '600' },
  hint: { color: HINT_COLOR, fontSize: 14, marginTop: 6 },
  counter: { color: HINT_COLOR, fontSize: 12, marginTop: 4, textAlign: 'right' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#e5eae4',
  },
  chipSelected: { backgroundColor: '#234a34', borderColor: '#234a34' },
  chipText: { color: '#36483c', fontSize: 15, fontWeight: '500' },
  chipTextSelected: { color: '#fff' },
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
  inputMultiline: { minHeight: 90, textAlignVertical: 'top' },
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
});