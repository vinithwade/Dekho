import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FocusButton } from '../components/FocusButton';
import { labelForLanguageCode } from '../constants/movieLanguages';
import type { MainStackParamList } from '../navigation/types';
import { colors, radii, space } from '../theme';
import { useAuthStore } from '../store/authStore';
import { useCineStore } from '../store/useCineStore';

export function ProfileScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList, 'Profile'>>();
  const sessionId = useAuthStore(s => s.sessionUserId);
  const user = useAuthStore(s => s.users.find(u => u.id === sessionId));
  const logoutAuth = useAuthStore(s => s.logout);
  const resetSession = useCineStore(s => s.resetSession);

  const onLogout = useCallback(() => {
    logoutAuth();
    resetSession();
  }, [logoutAuth, resetSession]);

  const langs = user?.preferredLanguages ?? [];

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Back">
          <Ionicons name="chevron-back" size={26} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Account</Text>
          <Text style={styles.username}>{user?.username ?? '—'}</Text>
          <Text style={styles.hint}>Signed in on this device only.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Movie languages</Text>
          <Text style={styles.langSummary}>
            {langs.length > 0
              ? langs.map(c => labelForLanguageCode(c)).join(' · ')
              : 'Not set'}
          </Text>
          <FocusButton
            label="Edit languages"
            onPress={() => navigation.navigate('EditLanguages')}
            variant="secondary"
            style={styles.editBtn}
          />
        </View>

        <FocusButton
          label="Log out"
          onPress={onLogout}
          variant="ghost"
          style={styles.logoutBtn}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.sm,
    paddingBottom: space.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  backBtn: {
    padding: space.sm,
    borderRadius: radii.sm,
  },
  pressed: {
    opacity: 0.75,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  headerSpacer: {
    width: 42,
  },
  scroll: {
    padding: space.lg,
    paddingBottom: space.xl * 2,
  },
  card: {
    backgroundColor: 'rgba(24,24,27,0.65)',
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.lg,
    marginBottom: space.md,
  },
  sectionLabel: {
    color: colors.textSubtle,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: space.sm,
  },
  username: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  hint: {
    color: colors.textMuted,
    fontSize: 14,
    marginTop: space.xs,
  },
  langSummary: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: space.md,
  },
  editBtn: {
    alignSelf: 'flex-start',
  },
  logoutBtn: {
    marginTop: space.sm,
  },
});
