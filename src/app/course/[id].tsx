import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useApp } from '../../context/AppContext';
import { payForCourse } from '../../services/payments';
import { colors, inr } from '../../theme';

export default function CourseDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { courses, enroll, isEnrolled } = useApp();
  const course = courses.find((c) => c.id === id);
  const [justEnrolled, setJustEnrolled] = useState(false);
  const [paying, setPaying] = useState(false);
  const [notice, setNotice] = useState<{ title: string; message: string } | null>(null);

  if (!course) {
    return (
      <View style={styles.center}>
        <Text style={styles.notFound}>Course not found</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backLink}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const enrolled = isEnrolled(course.id) || justEnrolled;

  const handleEnroll = async () => {
    if (enrolled) {
      router.push('/study');
      return;
    }
    if (paying) return;

    try {
      setPaying(true);
      let paymentId: string | undefined;
      if (course.price > 0) {
        paymentId = await payForCourse(course.id, course.price, course.title);
      }
      enroll(course.id, paymentId);
      setJustEnrolled(true);
      setNotice({
        title: 'Enrollment successful',
        message: `You have been enrolled in "${course.title}".`,
      });
    } catch (e: any) {
      setNotice({ title: 'Payment failed', message: e?.message || 'Please try again.' });
    } finally {
      setPaying(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.heroTop}>
            <View style={styles.classTag}>
              <Text style={styles.classTagText}>CLASS {course.classLevel}</Text>
            </View>
            {course.badge === 'Free' ? (
              <View style={[styles.badge, { backgroundColor: colors.successSoft }]}>
                <Text style={[styles.badgeText, { color: colors.success }]}>FREE TRIAL</Text>
              </View>
            ) : course.badge === 'Hot' ? (
              <View style={[styles.badge, { backgroundColor: colors.accentSoft }]}>
                <Text style={[styles.badgeText, { color: colors.accent }]}>HOT</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.title}>{course.title}</Text>
          <View style={styles.heroMeta}>
            <View style={styles.metaItem}>
              <Ionicons name="star" size={14} color="#F59E0B" />
              <Text style={styles.metaStrong}>{course.rating.toFixed(1)}</Text>
              <Text style={styles.metaMuted}>({(course.students / 1000).toFixed(1)}k students)</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="school-outline" size={14} color={colors.muted} />
              <Text style={styles.metaMuted}>by {course.teacher}</Text>
            </View>
          </View>
        </View>

        {/* Schedule card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Schedule</Text>
          <View style={styles.infoGrid}>
            <Info icon="calendar" label="Dates" value={`${course.startDate} - ${course.endDate}`} />
            <Info icon="videocam" label="Mode" value={course.mode} />
            <Info icon="layers" label="Level" value={`Class ${course.classLevel}`} />
            <Info icon="pricetag" label="Price" value={inr(course.price)} />
          </View>
        </View>

        {/* Subjects */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Subjects</Text>
          <View style={styles.subjectRow}>
            {course.subjects.map((s) => (
              <View key={s} style={styles.subjectChip}>
                <Text style={styles.subjectText}>{s}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* About */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>About this course</Text>
          <Text style={styles.desc}>{course.description}</Text>
        </View>

        {/* Curriculum */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>What you&apos;ll learn</Text>
          {course.curriculum.map((item, i) => (
            <View key={i} style={styles.currRow}>
              <View style={styles.currBullet}>
                <Ionicons name="checkmark" size={12} color={colors.success} />
              </View>
              <Text style={styles.currText}>{item}</Text>
            </View>
          ))}
        </View>

        {/* Teacher */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Your teacher</Text>
          <View style={styles.teacherRow}>
            <View style={styles.teacherAvatar}>
              <Ionicons name="person" size={22} color={colors.primary} />
            </View>
            <View>
              <Text style={styles.teacherName}>{course.teacher}</Text>
              <Text style={styles.teacherRole}>Star Educator · Bloom Class</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      <View style={styles.ctaBar}>
        <View style={styles.ctaPriceCol}>
          {course.originalPrice && course.originalPrice > course.price && (
            <Text style={styles.ctaOriginal}>{inr(course.originalPrice)}</Text>
          )}
          <Text style={[styles.ctaPrice, course.price === 0 && { color: colors.success }]}>
            {inr(course.price)}
          </Text>
        </View>
        <Pressable
          style={[styles.ctaBtn, enrolled && { backgroundColor: colors.success }, paying && { opacity: 0.7 }]}
          onPress={handleEnroll}
          disabled={paying}
        >
          <Text style={styles.ctaBtnText}>
            {paying ? 'Processing…' : enrolled ? 'Go to My Study' : course.price === 0 ? 'Enroll Free' : 'Enroll Now'}
          </Text>
        </Pressable>
      </View>

      <ConfirmDialog
        visible={!!notice}
        title={notice?.title ?? ''}
        message={notice?.message}
        confirmText="OK"
        showCancel={false}
        onConfirm={() => setNotice(null)}
        onCancel={() => setNotice(null)}
      />
    </SafeAreaView>
  );
}

function Info({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  return (
    <View style={styles.infoItem}>
      <Ionicons name={icon} size={16} color={colors.primary} />
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  notFound: { fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: 12 },
  backLink: { color: colors.primary, fontWeight: '700' },
  hero: {
    backgroundColor: colors.primary,
    padding: 20,
    paddingTop: 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  classTag: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  classTagText: { fontSize: 12, fontWeight: '800', color: colors.white },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  badgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  title: { fontSize: 22, fontWeight: '800', color: colors.white, lineHeight: 28, marginBottom: 12 },
  heroMeta: { gap: 6 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaStrong: { fontSize: 13, fontWeight: '700', color: colors.white },
  metaMuted: { fontSize: 13, color: 'rgba(255,255,255,0.85)' },
  card: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: { fontSize: 15, fontWeight: '800', color: colors.text, marginBottom: 12 },
  infoGrid: { gap: 12 },
  infoItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  infoLabel: { fontSize: 12, color: colors.muted, width: 60 },
  infoValue: { fontSize: 13, fontWeight: '600', color: colors.text, flex: 1 },
  subjectRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  subjectChip: {
    backgroundColor: colors.primarySoft,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  subjectText: { fontSize: 12, fontWeight: '700', color: colors.primary },
  desc: { fontSize: 14, color: colors.muted, lineHeight: 21 },
  currRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 10 },
  currBullet: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  currText: { fontSize: 14, color: colors.text, flex: 1, lineHeight: 20 },
  teacherRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  teacherAvatar: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  teacherName: { fontSize: 15, fontWeight: '700', color: colors.text },
  teacherRole: { fontSize: 12, color: colors.muted, marginTop: 2 },
  ctaBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  ctaPriceCol: { alignItems: 'flex-start' },
  ctaOriginal: { fontSize: 12, color: colors.muted, textDecorationLine: 'line-through' },
  ctaPrice: { fontSize: 22, fontWeight: '800', color: colors.text },
  ctaBtn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: 30,
    paddingVertical: 14,
  },
  ctaBtnText: { color: colors.white, fontWeight: '800', fontSize: 15 },
});
