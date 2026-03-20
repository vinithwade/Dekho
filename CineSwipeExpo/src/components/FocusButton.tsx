import React from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import { colors, radii, space } from '../theme';

type Variant = 'primary' | 'secondary' | 'ghost';

type Props = {
  label: string;
  onPress: () => void;
  style?: ViewStyle;
  hasTVPreferredFocus?: boolean;
  variant?: Variant;
  disabled?: boolean;
};

export function FocusButton({
  label,
  onPress,
  style,
  hasTVPreferredFocus,
  variant = 'secondary',
  disabled = false,
}: Props) {
  const tvProps = Platform.isTV
    ? {
        tvParallaxProperties: { enabled: true, magnification: 1.04 },
        hasTVPreferredFocus,
      }
    : {};

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary' && styles.primary,
        variant === 'secondary' && styles.secondary,
        variant === 'ghost' && styles.ghost,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
      {...tvProps}>
      <Text
        style={[
          styles.label,
          variant === 'primary' && styles.labelOnPrimary,
          variant === 'ghost' && styles.labelGhost,
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: space.sm + 2,
    paddingHorizontal: space.lg,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 88,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  ghost: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.42,
  },
  label: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  labelOnPrimary: {
    color: colors.onPrimary,
  },
  labelGhost: {
    color: colors.textMuted,
    fontWeight: '500',
  },
});
