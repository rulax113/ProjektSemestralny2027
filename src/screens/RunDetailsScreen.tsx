import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { userMessage } from '../data/repository';
import { calculatePace, formatNumber, formatPace } from '../domain/rules';
import { RootStackParamList } from '../navigation/types';
import { useDiary } from '../state/DiaryContext';

type Props = NativeStackScreenProps<RootStackParamList, 'RunDetails'>;

export default function RunDetailsScreen({ navigation, route }: Props) {
  const { runId } = route.params;
  const { routes, runs, deleteRun } = useDiary();
  const [deleting, setDeleting] = useState(false);
  const run = runs.find((item) => item.id === runId);

  if (!run) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
        <View style={styles.container}>
          <Text style={styles.emptyText}>Nie znaleziono biegu.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const runRoute = routes.find((item) => item.id === run.parentId);
  // FR-10 / BR-02: tempo = czas w minutach / dystans w km.
  const pace = runRoute ? calculatePace(run.durationMin, runRoute.distanceKm) : null;

  async function performDelete() {
    setDeleting(true);
    try {
      await deleteRun(runId);
      navigation.goBack();
    } catch (error) {
      setDeleting(false);
      Alert.alert(
        'Nie udało się usunąć',
        userMessage(error, 'Nie udało się usunąć biegu. Spróbuj ponownie.'),
      );
    }
  }

  // FR-09: usunięcie wymaga potwierdzenia.
  function confirmDelete() {
    Alert.alert(
      'Usunąć bieg?',
      `${runRoute ? runRoute.name : 'Bieg'}, ${run!.date}. Tej operacji nie można cofnąć.`,
      [
        { text: 'Anuluj', style: 'cancel' },
        { text: 'Usuń', style: 'destructive', onPress: performDelete },
      ],
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <Row label="TRASA" value={runRoute ? runRoute.name : 'Nieznana trasa'} />
          <Row
            label="DYSTANS TRASY"
            value={runRoute ? `${formatNumber(runRoute.distanceKm)} km` : '—'}
          />
          <Row label="DATA" value={run.date} />
          <Row label="CZAS" value={`${formatNumber(run.durationMin)} min`} />
          <Row label="TEMPO" value={formatPace(pace)} />
          <Row label="UWAGI" value={run.notes ? run.notes : 'Brak uwag'} last />
        </View>

        <Pressable
          style={styles.button}
          onPress={() => navigation.navigate('RunForm', { runId })}
          disabled={deleting}
        >
          <Text style={styles.buttonText}>Edytuj</Text>
        </Pressable>
        <Pressable
          style={[styles.buttonDanger, deleting ? styles.buttonDisabled : null]}
          onPress={confirmDelete}
          disabled={deleting}
        >
          <Text style={styles.buttonDangerText}>{deleting ? 'Usuwanie…' : 'Usuń bieg'}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View style={[styles.row, last ? styles.rowLast : null]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f4f6f2' },
  container: { padding: 24, paddingBottom: 40 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 22,
    paddingHorizontal: 22,
    borderWidth: 1,
    borderColor: '#e5eae4',
  },
  row: { paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#edf0ec' },
  rowLast: { borderBottomWidth: 0 },
  rowLabel: { color: '#728078', fontSize: 10, fontWeight: '700', letterSpacing: 1.2 },
  rowValue: { color: '#1d3427', fontSize: 18, fontWeight: '700', marginTop: 6 },
  emptyText: { color: '#8a958d', fontSize: 14, lineHeight: 21 },
  button: {
    backgroundColor: '#234a34',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 24,
  },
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
  buttonDisabled: { opacity: 0.6 },
});