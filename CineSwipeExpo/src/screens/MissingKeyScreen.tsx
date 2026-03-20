import React from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { FocusButton } from '../components/FocusButton';
import { colors, radii, space } from '../theme';

export function MissingKeyScreen() {
  return (
    <View style={styles.root}>
      <Text style={styles.kicker}>Setup</Text>
      <Text style={styles.title}>API key</Text>
      <Text style={styles.body}>
        Local: create <Text style={styles.mono}>.env</Text> with{' '}
        <Text style={styles.mono}>EXPO_PUBLIC_TMDB_API_KEY</Text>, then reload.
        {'\n\n'}
        EAS builds: set the same variable in Expo → your project → Environment
        variables for <Text style={styles.mono}>preview</Text> or{' '}
        <Text style={styles.mono}>production</Text>, then rebuild.
      </Text>
      <FocusButton
        label="Get a key"
        onPress={() =>
          Linking.openURL('https://www.themoviedb.org/settings/api')
        }
        variant="primary"
        hasTVPreferredFocus
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    justifyContent: 'center',
    paddingHorizontal: space.xl,
  },
  kicker: {
    color: colors.textSubtle,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: space.xs,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
    marginBottom: space.md,
  },
  body: {
    color: colors.textMuted,
    fontSize: 16,
    lineHeight: 24,
    marginBottom: space.xl,
    maxWidth: 360,
  },
  mono: {
    fontFamily: 'Menlo',
    color: colors.text,
    fontSize: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: space.xs,
    borderRadius: radii.sm,
    overflow: 'hidden',
  },
});
