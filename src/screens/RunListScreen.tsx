import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RootStackParamList } from '../navigation/types';
import { useDiary } from '../state/DiaryContext';

type Props = NativeStackScreenProps<RootStackParamList, 'RunList'>;

export default function RunListScreen({ navigation }: Props) {
  const { routes, runs, loading, error } = useDiary();

  // Nazwa trasy dla biegu (szukamy wśród tras z zapisu).
  function routeName(routeId: string): string {
    const route = routes.find((item) => item.id === routeId);
    return route ? route.name : 'Nieznana trasa';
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
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={runs}
        keyExtractor={(run) => run.id}
        contentContainerStyle={styles.container}
        ListHeaderComponent={
          <View>
            <Text style={styles.eyebrow}>TWÓJ DZIENNIK AKTYWNOŚCI</Text>
            <Text style={styles.title}>RunningDiary</Text>
            <Text style={styles.description}>
              Wszystkie Twoje trasy i biegi w jednym, uporządkowanym miejscu.
            </Text>
            <Text style={styles.sectionTitle}>Twoje biegi</Text>
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            Brak biegów. Dodaj pierwszy bieg przyciskiem poniżej.
          </Text>
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => navigation.navigate('RunDetails', { runId: item.id })}
          >
            <Text style={styles.cardTitle}>{routeName(item.parentId)}</Text>
            <Text style={styles.cardMeta}>
              {item.date} · {item.durationMin} min
            </Text>
          </Pressable>
        )}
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

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f4f6f2' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  container: { padding: 24, paddingTop: 32, paddingBottom: 16 },
  eyebrow: { color: '#587462', fontSize: 11, fontWeight: '700', letterSpacing: 1.5 },
  title: { color: '#172b21', fontSize: 36, fontWeight: '800', marginTop: 10 },
  description: { color: '#647269', fontSize: 16, lineHeight: 24, marginTop: 10, maxWidth: 330 },
  sectionTitle: { color: '#22372a', fontSize: 18, fontWeight: '700', marginTop: 30, marginBottom: 12 },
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