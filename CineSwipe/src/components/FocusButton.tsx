import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableHighlight,
  ViewStyle,
} from 'react-native';

type Props = {
  label: string;
  onPress: () => void;
  style?: ViewStyle;
  hasTVPreferredFocus?: boolean;
};

export function FocusButton({
  label,
  onPress,
  style,
  hasTVPreferredFocus,
}: Props) {
  return (
    <TouchableHighlight
      style={[styles.wrap, style]}
      onPress={onPress}
      underlayColor="#3d3d5c"
      tvParallaxProperties={{ enabled: true, magnification: 1.08 }}
      hasTVPreferredFocus={hasTVPreferredFocus}
      accessible
      accessibilityRole="button"
      accessibilityLabel={label}>
      <Text style={styles.text}>{label}</Text>
    </TouchableHighlight>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 8,
    backgroundColor: '#2a2a3e',
    borderWidth: 2,
    borderColor: '#5c5c7a',
  },
  text: {
    color: '#f4f4f8',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
});
