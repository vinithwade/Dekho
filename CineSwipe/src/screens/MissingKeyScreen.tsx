import React from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { FocusButton } from '../components/FocusButton';

export function MissingKeyScreen() {
  return (
    <View style={styles.root}>
      <Text style={styles.title}>TMDB API key needed</Text>
      <Text style={styles.body}>
        Open{' '}
        <Text style={styles.mono}>src/tmdbKey.ts</Text> in this project and
        paste your v3 API key from themoviedb.org (free). Rebuild the app.
      </Text>
      <FocusButton
        label="Open TMDB API settings (device browser)"
        onPress={() =>
          Linking.openURL('https://www.themoviedb.org/settings/api')
        }
        hasTVPreferredFocus
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0f0f14',
    justifyContent: 'center',
    padding: 48,
  },
  title: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '800',
    marginBottom: 20,
  },
  body: {
    color: '#c8c8d8',
    fontSize: 20,
    lineHeight: 30,
    marginBottom: 32,
    maxWidth: 720,
  },
  mono: {
    fontFamily: 'Menlo',
    color: '#a8d4ff',
  },
});
