/**
 * CineSwipe — discovery layer for Netflix / Prime / Hotstar (India).
 *
 * @format
 */

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StatusBar, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { enableScreens } from 'react-native-screens';
import { MissingKeyScreen } from './src/screens/MissingKeyScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { LanguageSelectScreen } from './src/screens/LanguageSelectScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { SwipeScreen } from './src/screens/SwipeScreen';
import { WatchlistScreen } from './src/screens/WatchlistScreen';
import { useAuthStore } from './src/store/authStore';
import { useCineStore } from './src/store/useCineStore';
import { colors } from './src/theme';
import { TMDB_API_KEY } from './src/tmdbKey';

enableScreens();

const Stack = createNativeStackNavigator();

function MainStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Swipe" component={SwipeScreen} />
      <Stack.Screen name="Watchlist" component={WatchlistScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="EditLanguages" component={LanguageSelectScreen} />
    </Stack.Navigator>
  );
}

function AuthGate() {
  const hasKey = TMDB_API_KEY.trim().length > 0;
  const session = useAuthStore(s => s.sessionUserId);
  const user = useAuthStore(s => s.users.find(u => u.id === session));
  const [hydrated, setHydrated] = useState(() => {
    return (
      useAuthStore.persist.hasHydrated() && useCineStore.persist.hasHydrated()
    );
  });

  useEffect(() => {
    const sync = () => {
      if (
        useAuthStore.persist.hasHydrated() &&
        useCineStore.persist.hasHydrated()
      ) {
        setHydrated(true);
      }
    };
    sync();
    const u1 = useAuthStore.persist.onFinishHydration(sync);
    const u2 = useCineStore.persist.onFinishHydration(sync);
    return () => {
      u1();
      u2();
    };
  }, []);

  if (!hydrated) {
    return (
      <View style={styles.loadingRoot}>
        <ActivityIndicator size="large" color={colors.textMuted} />
      </View>
    );
  }

  if (!hasKey) {
    return <MissingKeyScreen />;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!session ? (
        <Stack.Screen name="Login" component={LoginScreen} />
      ) : !user?.languagesOnboarded ? (
        <Stack.Screen name="LanguageSelect" component={LanguageSelectScreen} />
      ) : (
        <Stack.Screen name="Main" component={MainStack} />
      )}
    </Stack.Navigator>
  );
}

function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" />
        <NavigationContainer>
          <AuthGate />
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  loadingRoot: {
    flex: 1,
    backgroundColor: colors.bg,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default App;
