import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FocusButton } from '../components/FocusButton';
import { PlatformPicker } from '../components/PlatformPicker';
import type { MainStackParamList } from '../navigation/types';
import { openWatchForProvider } from '../services/openWatch';
import { colors, radii, space } from '../theme';
import { useAuthStore } from '../store/authStore';
import { useCineStore, useUserCineData } from '../store/useCineStore';
import type { EnrichedMovie, WatchProvider } from '../types/tmdb';

function Row({
  movie,
  onRemove,
  onOpen,
}: {
  movie: EnrichedMovie;
  onRemove: () => void;
  onOpen: () => void;
}) {
  const uri = movie.posterUrl ?? movie.backdropUrl;
  const year = movie.release_date?.slice(0, 4) ?? '';

  return (
    <View style={styles.row}>
      {uri ? (
        <Image source={{ uri }} style={styles.poster} resizeMode="cover" />
      ) : (
        <View style={[styles.poster, styles.posterFallback]} />
      )}
      <View style={styles.rowBody}>
        <Text style={styles.rowTitle} numberOfLines={2}>
          {movie.title}
        </Text>
        {year ? <Text style={styles.rowYear}>{year}</Text> : null}
        <View style={styles.rowActions}>
          <FocusButton label="Open" onPress={onOpen} variant="secondary" />
          <Pressable
            onPress={onRemove}
            accessibilityRole="button"
            accessibilityLabel="Remove from saved"
            style={({ pressed }) => [styles.removeBtn, pressed && styles.pressed]}>
            <Text style={styles.removeText}>Remove</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

export function WatchlistScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList, 'Watchlist'>>();
  const { watchlist } = useUserCineData();
  const removeFromWatchlist = useCineStore(s => s.removeFromWatchlist);

  const [pickerForId, setPickerForId] = useState<number | null>(null);
  const pickerMovie = useMemo(
    () => watchlist.find(m => m.id === pickerForId) ?? null,
    [watchlist, pickerForId],
  );

  const onPickProvider = async (p: WatchProvider) => {
    const id = pickerForId;
    setPickerForId(null);
    if (id == null) {
      return;
    }
    const uid = useAuthStore.getState().sessionUserId;
    const m =
      uid != null
        ? useCineStore.getState().byUser[uid]?.watchlist.find(x => x.id === id)
        : undefined;
    if (!m) {
      return;
    }
    await openWatchForProvider(
      p.provider_name,
      p.provider_id,
      m.title,
      m.id,
      m.release_date?.slice(0, 4),
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <FocusButton
          label="Back"
          onPress={() => navigation.goBack()}
          variant="ghost"
          style={styles.backBtn}
        />
        <Text style={styles.title}>Saved</Text>
        <View style={styles.headerSpacer} />
      </View>

      <FlatList
        contentContainerStyle={styles.listContent}
        data={watchlist}
        keyExtractor={item => String(item.id)}
        ListEmptyComponent={
          <Text style={styles.empty}>
            Nothing saved yet. Swipe right on a card to add it here.
          </Text>
        }
        renderItem={({ item }) => (
          <Row
            movie={item}
            onRemove={() => removeFromWatchlist(item.id)}
            onOpen={() => setPickerForId(item.id)}
          />
        )}
      />

      <PlatformPicker
        visible={pickerForId != null && pickerMovie != null}
        providers={pickerMovie?.flatrateProviders ?? []}
        movieTitle={pickerMovie?.title ?? ''}
        onSelect={onPickProvider}
        onClose={() => setPickerForId(null)}
      />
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
    justifyContent: 'space-between',
    paddingHorizontal: space.sm,
    paddingBottom: space.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  backBtn: {
    minWidth: 72,
    paddingVertical: space.xs,
  },
  headerSpacer: {
    width: 72,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  listContent: {
    padding: space.md,
    paddingBottom: space.xl * 2,
    flexGrow: 1,
  },
  empty: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: space.xl * 2,
    paddingHorizontal: space.lg,
  },
  row: {
    flexDirection: 'row',
    backgroundColor: colors.bgElevated,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: space.md,
    overflow: 'hidden',
  },
  poster: {
    width: 88,
    height: 132,
    backgroundColor: colors.surface,
  },
  posterFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: {
    flex: 1,
    padding: space.md,
    justifyContent: 'space-between',
  },
  rowTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  rowYear: {
    color: colors.textSubtle,
    fontSize: 13,
    marginTop: 4,
  },
  rowActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: space.sm,
    marginTop: space.sm,
  },
  removeBtn: {
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  removeText: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.75,
  },
});
