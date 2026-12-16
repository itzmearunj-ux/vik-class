import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Course } from '../data/courses';
import { colors, inr } from '../theme';
import { useApp } from '../context/AppContext';

export function Badge({ label }: { label: string }) {
  const isFree = label === 'Free';
  return (
    <View style={[styles.badge, isFree ? styles.badgeFree : styles.badgeHot]}>
      <Text style={[styles.badgeText, isFree ? { color: colors.success } : { color: colors.accent }]}>
        {isFree ? 'FREE TRIAL' : 'HOT'}
      </Text>
    </View>
  );
}

export default function CourseCard({ course }: { course: Course }) {
  const { isEnrolled } = useApp();
  const enrolled = isEnrolled(course.id);

  return (
    <Pressable style={styles.card} onPress={() => router.push(`/course/${course.id}`)}>
      <View style={styles.topRow}>
        <Text style={styles.classTag}>CLASS {course.classLevel}</Text>
        {course.badge && <Badge label={course.badge} />}
      </View>

      <Text style={styles.title} numberOfLines={2}>
        {course.title}
      </Text>

      <View style={styles.subjectRow}>
        {course.subjects.slice(0, 4).map((s) => (
          <View key={s} style={styles.subjectChip}>
            <Text style={styles.subjectText}>{s}</Text>
          </View>
        ))}
        {course.subjects.length > 4 && (
          <Text style={styles.moreSubjects}>+{course.subjects.length - 4}</Text>
        )}
      </View>

      <View style={styles.metaRow}>
        <Ionicons name="calendar-outline" size={13} color={colors.muted} />
        <Text style={styles.metaText}>
          {course.startDate} - {course.endDate}
        </Text>
        <Ionicons name="videocam-outline" size={13} color={colors.muted} style={{ marginLeft: 10 }} />
        <Text style={styles.metaText}>{course.mode}</Text>
      </View>

      <View style={styles.bottomRow}>
        <View style={styles.stats}>
          <Ionicons name="star" size={13} color="#F59E0B" />
          <Text style={styles.statText}>{course.rating.toFixed(1)}</Text>
          <Text style={styles.statMuted}>({(course.students / 1000).toFixed(1)}k)</Text>
        </View>
        <View style={styles.priceCol}>
          {course.originalPrice && course.originalPrice > course.price && (
            <Text style={styles.originalPrice}>{inr(course.originalPrice)}</Text>
          )}
          <Text style={[styles.price, course.price === 0 && { color: colors.success }]}>
            {inr(course.price)}
          </Text>
        </View>
      </View>

      <Pressable
        style={[styles.enrollBtn, enrolled && styles.enrolledBtn]}
        onPress={(e) => {
          e.stopPropagation?.();
          router.push(`/course/${course.id}`);
        }}
      >
        <Text style={styles.enrollBtnText}>{enrolled ? 'Continue' : 'Enroll'}</Text>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  classTag: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: 'hidden',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeFree: { backgroundColor: colors.successSoft },
  badgeHot: { backgroundColor: colors.accentSoft },
  badgeText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    lineHeight: 20,
    marginBottom: 8,
  },
  subjectRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  subjectChip: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  subjectText: { fontSize: 11, color: colors.muted, fontWeight: '600' },
  moreSubjects: { fontSize: 11, color: colors.muted, alignSelf: 'center' },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    flexWrap: 'wrap',
  },
  metaText: { fontSize: 12, color: colors.muted, marginLeft: 4 },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stats: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  statText: { fontSize: 12, fontWeight: '700', color: colors.text },
  statMuted: { fontSize: 11, color: colors.muted },
  priceCol: { alignItems: 'flex-end' },
  originalPrice: { fontSize: 11, color: colors.muted, textDecorationLine: 'line-through' },
  price: { fontSize: 17, fontWeight: '800', color: colors.text },
  enrollBtn: {
    marginTop: 10,
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  enrolledBtn: { backgroundColor: colors.success },
  enrollBtnText: { color: colors.white, fontWeight: '700', fontSize: 14 },
});
