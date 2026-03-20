import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MOVIE_LANGUAGE_OPTIONS } from '../constants/movieLanguages';
import { FocusButton } from '../components/FocusButton';
import { colors, radii, space } from '../theme';
import { useAuthStore } from '../store/authStore';

export function LanguageSelectScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();
  const setPreferredLanguages = useAuthStore(s => s.setPreferredLanguages);
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(['en', 'hi']),
  );

  useFocusEffect(
    useCallback(() => {
      const id = useAuthStore.getState().sessionUserId;
      const u = useAuthStore.getState().users.find(x => x.id === id);
      if (u?.preferredLanguages && u.preferredLanguages.length > 0) {
        setSelected(new Set(u.preferredLanguages));
      } else {
        setSelected(new Set(['en', 'hi']));
      }
    }, []),
  );

  const toggle = (code: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(code)) {
        next.delete(code);
      } else {
        next.add(code);
      }
      return next;
    });
  };

  const onContinue = () => {
    const codes = [...selected];
    if (codes.length === 0) {
      return;
    }
    setPreferredLanguages(codes);
    if (route.name === 'EditLanguages') {
      navigation.goBack();
    }
  };

  const editing = route.name === 'EditLanguages';
  const title = editing ? 'Edit languages' : 'Movie languages';
  const ctaLabel = editing ? 'Save' : 'Continue';

  return (
    <View style={[styles.root, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 16 }]}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>
        We’ll prioritize films whose original language matches your choices (Netflix / Prime /
        Hotstar India).
      </Text>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.chips}
        showsVerticalScrollIndicator={false}>
        {MOVIE_LANGUAGE_OPTIONS.map(opt => {
          const on = selected.has(opt.code);
          return (
            <TouchableOpacity
              key={opt.code}
              onPress={() => toggle(opt.code)}
              activeOpacity={0.85}
              style={[styles.chip, on && styles.chipOn]}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}>
              <Text style={[styles.chipText, on && styles.chipTextOn]}>{opt.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <Text style={styles.hint}>Select at least one language.</Text>

      <FocusButton
        label={ctaLabel}
        onPress={onContinue}
        variant="primary"
        disabled={selected.size === 0}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: space.lg,
  },
  title: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginBottom: space.sm,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: space.lg,
  },
  scroll: {
    flex: 1,
    marginBottom: space.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
    paddingBottom: space.md,
  },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.bgElevated,
  },
  chipOn: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(250,250,250,0.12)',
  },
  chipText: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '600',
  },
  chipTextOn: {
    color: colors.text,
  },
  hint: {
    color: colors.textSubtle,
    fontSize: 13,
    marginBottom: space.md,
    textAlign: 'center',
  },
});
