import React from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableHighlight,
  View,
} from 'react-native';
import type { WatchProvider } from '../types/tmdb';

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
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Watch on</Text>
          <Text style={styles.sub} numberOfLines={2}>
            {movieTitle}
          </Text>
          {providers.map((p, i) => (
            <TouchableHighlight
              key={p.provider_id}
              style={styles.row}
              underlayColor="#3d3d5c"
              onPress={() => onSelect(p)}
              hasTVPreferredFocus={i === 0}
              accessible
              accessibilityRole="button"
              accessibilityLabel={`Open ${p.provider_name}`}>
              <Text style={styles.rowText}>{p.provider_name}</Text>
            </TouchableHighlight>
          ))}
          <TouchableHighlight
            style={[styles.row, styles.cancel]}
            underlayColor="#4a2a2a"
            onPress={onClose}
            accessible
            accessibilityRole="button"
            accessibilityLabel="Cancel">
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableHighlight>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
    padding: 32,
  },
  sheet: {
    backgroundColor: '#1c1c28',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#3d3d5c',
  },
  title: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  sub: {
    color: '#a8a8b8',
    fontSize: 16,
    marginBottom: 20,
  },
  row: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: '#2a2a3e',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#5c5c7a',
  },
  rowText: {
    color: '#f4f4f8',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  cancel: {
    marginTop: 8,
    backgroundColor: '#2e2525',
    borderColor: '#6a4a4a',
  },
  cancelText: {
    color: '#e0a0a0',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});
