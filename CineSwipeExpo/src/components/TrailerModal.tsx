import React from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import YoutubePlayer from 'react-native-youtube-iframe';
import { colors, radii, space } from '../theme';

type Props = {
  videoId: string | null;
  onClose: () => void;
};

function embedUri(id: string) {
  const q = new URLSearchParams({
    autoplay: '1',
    playsinline: '1',
    rel: '0',
    modestbranding: '1',
  });
  return `https://www.youtube.com/embed/${id}?${q.toString()}`;
}

export function TrailerModal({ videoId, onClose }: Props) {
  const visible = videoId != null && videoId.length > 0;
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const playerW = Math.min(width - space.lg * 2, 720);
  const playerH = Math.round(playerW * (9 / 16));

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
      statusBarTranslucent>
      <View style={[styles.root, { paddingTop: insets.top + 8 }]}>
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityLabel="Close trailer"
        />
        <View style={styles.sheet} pointerEvents="box-none">
          <View style={styles.toolbar}>
            <Pressable
              onPress={onClose}
              style={({ pressed }) => [styles.closeBtn, pressed && styles.closePressed]}
              accessibilityRole="button"
              accessibilityLabel="Close">
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </View>
          {visible && videoId ? (
            Platform.OS === 'web' ? (
              <WebView
                style={[styles.webview, { width: playerW, height: playerH }]}
                source={{ uri: embedUri(videoId) }}
                allowsFullscreenVideo
                allowsInlineMediaPlayback
                mediaPlaybackRequiresUserAction={false}
                javaScriptEnabled
                domStorageEnabled
              />
            ) : (
              <YoutubePlayer
                height={playerH}
                width={playerW}
                videoId={videoId}
                play={visible}
                webViewProps={{
                  androidLayerType: 'hardware',
                }}
              />
            )
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: space.md,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.82)',
  },
  sheet: {
    zIndex: 2,
    maxWidth: '100%',
    alignItems: 'center',
  },
  toolbar: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: space.sm,
  },
  closeBtn: {
    paddingVertical: space.xs,
    paddingHorizontal: space.md,
    borderRadius: radii.full,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  closePressed: {
    opacity: 0.85,
  },
  closeText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  webview: {
    backgroundColor: '#000',
    borderRadius: radii.sm,
    overflow: 'hidden',
  },
});
