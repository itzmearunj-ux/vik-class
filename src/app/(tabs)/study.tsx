import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { Course } from '../../data/courses';
import { colors, inr } from '../../theme';

export default function StudyScreen() {
  const { enrolledIds, courses } = useApp();
  const enrolled = courses.filter((c) => enrolledIds.includes(c.id));

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>My Study</Text>
        <Text style={styles.subtitle}>
          {enrolled.length === 0
            ? 'Courses you enroll in will appear here'
            : `${enrolled.length} course${enrolled.length > 1 ? 's' : ''} enrolled`}
        </Text>
      </View>

      {enrolled.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Ionicons name="book-outline" size={40} color={colors.primary} />
          </View>
          <Text style={styles.emptyTitle}>No courses yet</Text>
          <Text style={styles.emptyText}>
            Browse courses and enroll to find them here. You can enter a LIVE classroom 10
            minutes before it starts.
          </Text>
          <Pressable style={styles.browseBtn} onPress={() => router.push('/')}>
            <Text style={styles.browseBtnText}>Browse Courses</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={enrolled}
          keyExtractor={(c) => c.id}
          contentContainerStyle={{ paddingBottom: 24 }}
          renderItem={({ item }) => <EnrolledCard course={item} />}
        />
      )}
    </SafeAreaView>
  );
}

function EnrolledCard({ course }: { course: Course }) {
  return (
    <Pressable style={styles.card} onPress={() => router.push(`/course/${course.id}`)}>
      <View style={styles.cardTop}>
        <View style={styles.classTag}>
          <Text style={styles.classTagText}>CLASS {course.classLevel}</Text>
        </View>
        <Text style={styles.price}>{inr(course.price)}</Text>
      </View>
      <Text style={styles.cardTitle} numberOfLines={2}>
        {course.title}
      </Text>
      <View style={styles.subjectRow}>
        {course.subjects.slice(0, 3).map((s) => (
          <View key={s} style={styles.subjectChip}>
            <Text style={styles.subjectText}>{s}</Text>
          </View>
        ))}
      </View>
      <View style={styles.cardBottom}>
        <View style={styles.meta}>
          <Ionicons name="calendar-outline" size={13} color={colors.muted} />
          <Text style={styles.metaText}>
            {course.startDate} - {course.endDate}
          </Text>
        </View>
        {course.nextLive ? (
          <Pressable
            style={styles.liveBtn}
            onPress={() => router.push(`/live/${course.nextLive!.id}`)}
          >
            <View style={styles.liveDot} />
            <Text style={styles.liveBtnText}>Join Live</Text>
          </Pressable>
        ) : (
          <View style={styles.soonBtn}>
            <Text style={styles.soonBtnText}>Upcoming</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 },
  title: { fontSize: 24, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 13, color: colors.muted, marginTop: 4 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
  emptyIcon: {
    width: 88,
    height: 88,
    borderRadius: 28,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: { fontSize: 19, fontWeight: '800', color: colors.text, marginBottom: 8 },
  emptyText: { fontSize: 14, color: colors.muted, textAlign: 'center', lineHeight: 21, marginBottom: 24 },
  browseBtn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: 28,
    paddingVertical: 13,
  },
  browseBtnText: { color: colors.white, fontWeight: '700', fontSize: 15 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  classTag: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  classTagText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  price: { fontSize: 15, fontWeight: '800', color: colors.text },
  cardTitle: { fontSize: 15, fontWeight: '700', color: colors.text, lineHeight: 20, marginBottom: 8 },
  subjectRow: { flexDirection: 'row', gap: 6, marginBottom: 12 },
  subjectChip: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  subjectText: { fontSize: 11, color: colors.muted, fontWeight: '600' },
  cardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12, color: colors.muted },
  liveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.live,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.white },
  liveBtnText: { color: colors.white, fontWeight: '700', fontSize: 13 },
  soonBtn: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  soonBtnText: { color: colors.muted, fontWeight: '700', fontSize: 13 },
});
