import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatNumber, formatPace, sortRoutesByName, summarizeRuns } from '../domain/rules';
import { RootStackParamList } from '../navigation/types';
import { useDiary } from '../state/DiaryContext';

type Props = NativeStackScreenProps<RootStackParamList, 'RouteList'>;

export default function RouteListScreen({ navigation }: Props) {
  const { routes, runs } = useDiary();
  const sorted = sortRoutesByName(routes);

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <FlatList
        data={sorted}
        keyExtractor={(route) => route.id}
        contentContainerStyle={styles.container}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            Brak tras. Dodaj pierwszą trasę przyciskiem poniżej.
          </Text>
        }
        renderItem={({ item }) => {
          // Statystyki tej trasy: liczba biegów i średnie tempo (BR-02).
          const summary = summarizeRuns(
            runs.filter((run) => run.parentId === item.id),
            routes,
          );
          return (
            <Pressable
              style={styles.card}
              onPress={() => navigation.navigate('RouteForm', { routeId: item.id })}
            >
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={styles.cardMeta}>
                {formatNumber(item.distanceKm)} km · biegi: {summary.runCount}
                {summary.runCount > 0 ? ` · śr. tempo ${formatPace(summary.averagePace)}` : ''}
              </Text>
            </Pressable>
          );
        }}
      />
      <View style={styles.footer}>
        <Pressable style={styles.button} onPress={() => navigation.navigate('RouteForm')}>
          <Text style={styles.buttonText}>Dodaj trasę</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f4f6f2' },
  container: { padding: 24, paddingBottom: 16 },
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
  footer: {
    padding: 16,
    backgroundColor: '#f4f6f2',
    borderTopWidth: 1,
    borderTopColor: '#e4e9e3',
  },
  button: { backgroundColor: '#234a34', borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});