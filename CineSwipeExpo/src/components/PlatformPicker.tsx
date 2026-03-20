import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { WatchProvider } from '../types/tmdb';
import { colors, radii, space } from '../theme';

type Props = {
  visible: boolean;
  providers: WatchProvider[];
  movieTitle: string;
  onSelect: (p: WatchProvider) => void;
  onClose: () => void;
};

export function PlatformPicker({
  visible,
  providers,
  movieTitle,
  onSelect,
  onClose,
}: Props) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, space.lg) },
          ]}
          onPress={e => e.stopPropagation()}>
          <View style={styles.handle} />
          <Text style={styles.kicker}>Open in app</Text>
          <Text style={styles.title} numberOfLines={2}>
            {movieTitle}
          </Text>
          {providers.map((p, i) => (
            <Pressable
              key={p.provider_id}
              style={({ pressed }) => [
                styles.row,
                pressed && styles.rowPressed,
              ]}
              onPress={() => onSelect(p)}
              accessibilityRole="button"
              accessibilityLabel={`Open ${p.provider_name}`}>
              <Text style={styles.rowText}>{p.provider_name}</Text>
            </Pressable>
          ))}
          <Pressable
            onPress={onClose}
            style={({ pressed }) => [styles.cancelBtn, pressed && styles.cancelPressed]}
            accessibilityRole="button"
            accessibilityLabel="Cancel">
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
    paddingHorizontal: space.md,
  },
  sheet: {
    backgroundColor: colors.bgElevated,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomWidth: 0,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.15)',
    marginBottom: space.lg,
  },
  kicker: {
    color: colors.textSubtle,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: space.xs,
  },
  title: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 26,
    marginBottom: space.lg,
  },
  row: {
    paddingVertical: space.md,
    paddingHorizontal: space.md,
    borderRadius: radii.md,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginBottom: space.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowPressed: {
    opacity: 0.85,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  rowText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  cancelBtn: {
    paddingVertical: space.md,
    alignItems: 'center',
    marginTop: space.xs,
  },
  cancelPressed: {
    opacity: 0.7,
  },
  cancelText: {
    color: colors.textMuted,
    fontSize: 16,
    fontWeight: '500',
  },
});
