import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import RouteFormScreen from '../screens/RouteFormScreen';
import RouteListScreen from '../screens/RouteListScreen';
import RunDetailsScreen from '../screens/RunDetailsScreen';
import RunFormScreen from '../screens/RunFormScreen';
import RunListScreen from '../screens/RunListScreen';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="RunList"
        screenOptions={{
          headerStyle: { backgroundColor: '#f4f6f2' },
          headerTintColor: '#234a34',
          headerTitleStyle: { fontWeight: '700' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: '#f4f6f2' },
        }}
      >
        <Stack.Screen
          name="RunList"
          component={RunListScreen}
          // Audyt dostępności: tytuł jest używany jako napis przycisku "wstecz"
          // na kolejnych ekranach (wcześniej pokazywał techniczną nazwę "RunList").
          options={{ headerShown: false, title: 'Biegi' }}
        />
        <Stack.Screen
          name="RunDetails"
          component={RunDetailsScreen}
          options={{ title: 'Szczegóły biegu' }}
        />
        <Stack.Screen
          name="RunForm"
          component={RunFormScreen}
          options={{ title: 'Nowy bieg' }}
        />
        <Stack.Screen
          name="RouteList"
          component={RouteListScreen}
          options={{ title: 'Trasy' }}
        />
        <Stack.Screen
          name="RouteForm"
          component={RouteFormScreen}
          options={{ title: 'Nowa trasa' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}