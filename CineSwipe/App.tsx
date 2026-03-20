/**
 * CineSwipe — discovery layer for Netflix / Prime / Hotstar (India).
 *
 * @format
 */

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { enableScreens } from 'react-native-screens';
import { MissingKeyScreen } from './src/screens/MissingKeyScreen';
import { SwipeScreen } from './src/screens/SwipeScreen';
import { TMDB_API_KEY } from './src/tmdbKey';

enableScreens();

const Stack = createNativeStackNavigator();

function MainScreen() {
  if (!TMDB_API_KEY.trim()) {
    return <MissingKeyScreen />;
  }
  return <SwipeScreen />;
}

function App() {
  const isDark = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Main" component={MainScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

export default App;
