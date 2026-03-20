import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FocusButton } from '../components/FocusButton';
import { colors, radii, space } from '../theme';
import { useAuthStore } from '../store/authStore';
import { useCineStore } from '../store/useCineStore';

export function LoginScreen() {
  const insets = useSafeAreaInsets();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const register = useAuthStore(s => s.register);
  const login = useAuthStore(s => s.login);
  const ensureUserSlice = useCineStore(s => s.ensureUserSlice);

  const onRegister = async () => {
    setError(null);
    setBusy(true);
    try {
      const res = await register(username, password);
      if (!res.ok) {
        setError(res.error ?? 'Could not register');
        return;
      }
      const uid = useAuthStore.getState().sessionUserId;
      if (uid) {
        ensureUserSlice(uid);
      }
    } finally {
      setBusy(false);
    }
  };

  const onLogin = async () => {
    setError(null);
    setBusy(true);
    try {
      const res = await login(username, password);
      if (!res.ok) {
        setError(res.error ?? 'Could not sign in');
        return;
      }
      const uid = useAuthStore.getState().sessionUserId;
      if (uid) {
        ensureUserSlice(uid);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + 40,
            paddingBottom: insets.bottom + 28,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.brand}>CineSwipe</Text>
          <Text style={styles.headline}>Sign in</Text>
          <Text style={styles.sub}>
            Your lists and taste profile stay on this device only.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.field}>
            <Text style={styles.label}>Username</Text>
            <TextInput
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
              editable={!busy}
              placeholder="e.g. alex"
              placeholderTextColor={colors.textSubtle}
              style={styles.input}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              editable={!busy}
              placeholder="Enter password"
              placeholderTextColor={colors.textSubtle}
              style={styles.input}
            />
          </View>

          {error ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <FocusButton
            label={busy ? 'Signing in…' : 'Sign in'}
            onPress={onLogin}
            variant="primary"
            style={styles.primaryBtn}
            disabled={busy}
          />

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <FocusButton
            label={busy ? 'Please wait…' : 'Create account'}
            onPress={onRegister}
            variant="secondary"
            style={styles.secondaryBtn}
            disabled={busy}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: space.lg,
    maxWidth: 420,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    marginBottom: space.xl + 4,
  },
  brand: {
    color: colors.textSubtle,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 3.2,
    textTransform: 'uppercase',
    marginBottom: space.sm,
  },
  headline: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.6,
    marginBottom: space.sm,
  },
  sub: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
    maxWidth: 320,
  },
  card: {
    backgroundColor: 'rgba(24,24,27,0.65)',
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.lg + 2,
  },
  field: {
    marginBottom: space.md + 2,
  },
  label: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '500',
    marginBottom: space.xs + 2,
  },
  input: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: radii.md,
    paddingHorizontal: space.md,
    paddingVertical: 14,
    color: colors.text,
    fontSize: 16,
  },
  errorBanner: {
    backgroundColor: 'rgba(248,113,113,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(248,113,113,0.25)',
    borderRadius: radii.sm,
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
    marginBottom: space.md + 2,
  },
  errorText: {
    color: colors.danger,
    fontSize: 14,
    lineHeight: 20,
  },
  primaryBtn: {
    width: '100%',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: space.md + 4,
    gap: space.md,
  },
  dividerLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  dividerText: {
    color: colors.textSubtle,
    fontSize: 13,
    fontWeight: '500',
  },
  secondaryBtn: {
    width: '100%',
  },
});
