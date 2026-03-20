import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo, useRef } from 'react';
import {
  Animated,
  ImageBackground,
  PanResponder,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import type { EnrichedMovie } from '../types/tmdb';
import { colors } from '../theme';

/** Past this drag distance, pull eases so the card doesn’t feel stiff at the edges. */
function rubberBandDx(dx: number, width: number) {
  const linearRange = width * 0.52;
  const abs = Math.abs(dx);
  if (abs <= linearRange) {
    return dx;
  }
  const sign = dx > 0 ? 1 : -1;
  const excess = abs - linearRange;
  return sign * (linearRange + excess * 0.22);
}

type Props = {
  next: EnrichedMovie | undefined;
  children: React.ReactNode;
  dragX: Animated.Value;
  onGestureEnd: (dx: number, vx: number) => void;
};

/**
 * Next-card stack + swipe hints. Gesture mapping stays in the parent so
 * button actions can reuse the same exit animation.
 */
export function SwipeDeck({ next, children, dragX, onGestureEnd }: Props) {
  const { width: screenW } = useWindowDimensions();
  const w = screenW || 360;

  const rotate = useMemo(
    () =>
      dragX.interpolate({
        inputRange: [-w, 0, w],
        outputRange: ['-5.5deg', '0deg', '5.5deg'],
        extrapolate: 'clamp',
      }),
    [dragX, w],
  );

  const frontOpacity = useMemo(
    () =>
      dragX.interpolate({
        inputRange: [-w * 0.55, 0, w * 0.55],
        outputRange: [0.94, 1, 0.94],
        extrapolate: 'clamp',
      }),
    [dragX, w],
  );

  const nopeOpacity = useMemo(
    () =>
      dragX.interpolate({
        inputRange: [-w * 0.38, -w * 0.12, 0],
        outputRange: [1, 0.22, 0],
        extrapolate: 'clamp',
      }),
    [dragX, w],
  );

  const likeOpacity = useMemo(
    () =>
      dragX.interpolate({
        inputRange: [0, w * 0.12, w * 0.38],
        outputRange: [0, 0.22, 1],
        extrapolate: 'clamp',
      }),
    [dragX, w],
  );

  const nextScale = useMemo(
    () =>
      dragX.interpolate({
        inputRange: [-w * 0.42, 0, w * 0.42],
        outputRange: [0.972, 0.938, 0.972],
        extrapolate: 'clamp',
      }),
    [dragX, w],
  );

  const lastMoveDx = useRef(0);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) =>
          Math.abs(g.dx) > 5 && Math.abs(g.dx) > Math.abs(g.dy) * 0.78,
        onPanResponderGrant: () => {
          lastMoveDx.current = 0;
        },
        onPanResponderMove: (_, g) => {
          const dx = rubberBandDx(g.dx, w);
          lastMoveDx.current = dx;
          dragX.setValue(dx);
        },
        onPanResponderRelease: (_, g) => {
          onGestureEnd(lastMoveDx.current, g.vx);
        },
      }),
    [dragX, onGestureEnd, w],
  );

  const previewUri = next?.backdropUrl ?? next?.posterUrl;

  return (
    <View style={styles.root}>
      {previewUri ? (
        <Animated.View
          style={[
            styles.previewWrap,
            { transform: [{ scale: nextScale }] },
          ]}
          pointerEvents="none">
          <ImageBackground
            source={{ uri: previewUri }}
            style={styles.previewBg}
            resizeMode="cover">
            <LinearGradient
              colors={[
                'transparent',
                colors.scrimMid,
                colors.scrimBottom,
              ]}
              locations={[0.2, 0.55, 1]}
              style={StyleSheet.absoluteFill}
            />
            <Text style={styles.previewLabel}>Next</Text>
          </ImageBackground>
        </Animated.View>
      ) : (
        <View style={[styles.previewFallback, styles.previewWrap]} pointerEvents="none" />
      )}

      <Animated.View
        style={[
          styles.front,
          {
            opacity: frontOpacity,
            transform: [{ translateX: dragX }, { rotate }],
          },
        ]}
        {...panResponder.panHandlers}>
        <View style={styles.hintRow} pointerEvents="none">
          <Animated.Text style={[styles.hintNope, { opacity: nopeOpacity }]}>
            SKIP
          </Animated.Text>
          <Animated.Text style={[styles.hintLike, { opacity: likeOpacity }]}>
            SAVE
          </Animated.Text>
        </View>
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  previewWrap: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  previewBg: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 20,
  },
  previewFallback: {
    backgroundColor: colors.bgElevated,
  },
  previewLabel: {
    color: 'rgba(255,255,255,0.35)',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 8,
  },
  front: {
    flex: 1,
    zIndex: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 14,
  },
  hintRow: {
    position: 'absolute',
    top: 72,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
    zIndex: 2,
  },
  hintNope: {
    color: 'rgba(248,113,113,0.92)',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 3,
    transform: [{ rotate: '-14deg' }],
  },
  hintLike: {
    color: 'rgba(52,211,153,0.92)',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 3,
    transform: [{ rotate: '14deg' }],
  },
});
