import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { liveSessionsFor, LiveSession } from '../../data/courses';
import { colors } from '../../theme';

export default function LiveScreen() {
  const { courses } = useApp();
  const sessions = liveSessionsFor(courses).filter((s) => s.classLevel >= 9);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.liveTag}>
          <View style={styles.pulseDot} />
          <Text style={styles.liveTagText}>LIVE NOW</Text>
        </View>
        <Text style={styles.title}>Live Classes</Text>
        <Text style={styles.subtitle}>Join a live classroom anytime — a new class starts every hour</Text>
      </View>

      <FlatList
        data={sessions}
        keyExtractor={(s) => s.id}
        contentContainerStyle={{ paddingBottom: 24 }}
        renderItem={({ item }) => <SessionCard session={item} />}
      />
    </SafeAreaView>
  );
}

function SessionCard({ session }: { session: LiveSession }) {
  return (
    <Pressable style={styles.card} onPress={() => router.push(`/live/${session.id}`)}>
      <View style={styles.cardLeft}>
        <View style={styles.classBadge}>
          <Text style={styles.classBadgeText}>C{session.classLevel}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.courseTitle} numberOfLines={1}>
            {session.courseTitle}
          </Text>
          <Text style={styles.topic}>{session.topic}</Text>
          <View style={styles.metaRow}>
            <Ionicons name="person-outline" size={12} color={colors.muted} />
            <Text style={styles.metaText}>{session.teacher}</Text>
            <Ionicons name="time-outline" size={12} color={colors.muted} style={{ marginLeft: 8 }} />
            <Text style={styles.metaText}>{session.time}</Text>
          </View>
        </View>
      </View>
      <View style={styles.joinBtn}>
        <Ionicons name="play" size={14} color={colors.white} />
        <Text style={styles.joinText}>Join</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 },
  liveTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 8,
  },
  pulseDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.live },
  liveTagText: { fontSize: 11, fontWeight: '800', color: colors.live, letterSpacing: 0.5 },
  title: { fontSize: 24, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 13, color: colors.muted, marginTop: 4, lineHeight: 18 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  classBadge: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  classBadgeText: { fontSize: 14, fontWeight: '800', color: colors.primary },
  courseTitle: { fontSize: 13, fontWeight: '700', color: colors.text },
  topic: { fontSize: 15, fontWeight: '700', color: colors.text, marginTop: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  metaText: { fontSize: 11, color: colors.muted, marginLeft: 3 },
  joinBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.live,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  joinText: { color: colors.white, fontWeight: '700', fontSize: 13 },
});
