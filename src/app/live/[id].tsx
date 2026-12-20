import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { useApp } from '../../context/AppContext';
import LiveQuiz from '../../components/LiveQuiz';
import { liveSessionsFor } from '../../data/courses';
import { colors } from '../../theme';

function roomUrl(sessionId: string) {
  return `https://meet.jit.si/bloomclass-${sessionId}`;
}

export default function LiveClass() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { courses } = useApp();
  const session = liveSessionsFor(courses).find((s) => s.id === id);
  const webRef = useRef<any>(null);
  const [quizOpen, setQuizOpen] = useState(false);

  // Web: inject a Jitsi iframe into the container div
  useEffect(() => {
    if (Platform.OS !== 'web' || !session) return;
    const node = webRef.current as unknown as HTMLElement | null;
    if (!node || typeof node.appendChild !== 'function') return;

    const iframe = document.createElement('iframe');
    iframe.src = roomUrl(session.id);
    iframe.allow =
      'camera; microphone; fullscreen; display-capture; autoplay; clipboard-write';
    iframe.allowFullscreen = true;
    iframe.style.width = '100%';
    iframe.style.height = '100%';
    iframe.style.border = '0';
    iframe.style.background = '#0B0F1A';
    node.appendChild(iframe);

    return () => {
      if (iframe.parentNode === node) node.removeChild(iframe);
    };
  }, [session]);

  if (!session) {
    return (
      <View style={styles.center}>
        <Text style={{ color: colors.white }}>Class not found</Text>
        <Pressable onPress={() => router.back()} style={{ marginTop: 12 }}>
          <Text style={{ color: '#A5B4FC' }}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const url = roomUrl(session.id);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.liveBadge}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>LIVE</Text>
        </View>
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.sessionTitle} numberOfLines={1}>
            {session.topic}
          </Text>
          <Text style={styles.sessionSub} numberOfLines={1}>
            Class {session.classLevel} · {session.subject} · {session.teacher}
          </Text>
        </View>
        <Pressable style={styles.quizBtn} onPress={() => setQuizOpen(true)}>
          <Ionicons name="game-controller" size={16} color={colors.white} />
          <Text style={styles.leaveText}>Quiz</Text>
        </Pressable>
        <Pressable style={styles.leaveBtn} onPress={() => router.back()}>
          <Ionicons name="call" size={16} color={colors.white} style={{ transform: [{ rotate: '135deg' }] }} />
          <Text style={styles.leaveText}>Leave</Text>
        </Pressable>
      </View>

      {/* Jitsi embed */}
      {Platform.OS === 'web' ? (
        <View ref={webRef} style={styles.videoArea} collapsable={false} />
      ) : (
        <WebView
          source={{ uri: url }}
          style={styles.videoArea}
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          javaScriptEnabled
          domStorageEnabled
          startInLoadingState
        />
      )}

      <LiveQuiz visible={quizOpen} onClose={() => setQuizOpen(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0F1A' },
  center: { flex: 1, backgroundColor: '#0B0F1A', alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#111827',
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.live,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.white },
  liveText: { color: colors.white, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  sessionTitle: { color: colors.white, fontSize: 14, fontWeight: '700' },
  sessionSub: { color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 1 },
  quizBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.accent,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
  },
  leaveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.danger,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  leaveText: { color: colors.white, fontWeight: '800', fontSize: 13 },
  videoArea: { flex: 1, backgroundColor: '#0B0F1A' },
});
