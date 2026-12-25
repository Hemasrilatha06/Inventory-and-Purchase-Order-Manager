import { NavigationContainer } from '@react-navigation/native';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  return (
    <NavigationContainer onReady={() => { SplashScreen.hideAsync().catch(() => {}); }}>
      <StatusBar style="auto" />
      <RootNavigator />
    </NavigationContainer>
  );
}
