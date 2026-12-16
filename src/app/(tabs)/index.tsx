import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CourseCard from '../../components/CourseCard';
import { useApp } from '../../context/AppContext';
import { colors } from '../../theme';

const MIN_CLASS = 9;

export default function CoursesScreen() {
  const { selectedClass, setSelectedClass, user, courses, classLevels } = useApp();

  const visibleLevels = useMemo(
    () => classLevels.filter((l) => l >= MIN_CLASS),
    [classLevels],
  );

  useEffect(() => {
    if (selectedClass < MIN_CLASS) setSelectedClass(MIN_CLASS);
  }, [selectedClass, setSelectedClass]);

  const list = useMemo(
    () => courses.filter((c) => c.classLevel === selectedClass),
    [courses, selectedClass],
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hi{user?.name ? `, ${user.name.split(' ')[0]}` : ''} 👋</Text>
          <Text style={styles.headerTitle}>What class are you in?</Text>
        </View>
        <View style={styles.classBadge}>
          <Ionicons name="school" size={16} color={colors.primary} />
          <Text style={styles.classBadgeText}>Class {selectedClass}</Text>
        </View>
      </View>

      <Text style={styles.chipsLabel}>Select your class</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        {visibleLevels.map((cls) => {
          const active = cls === selectedClass;
          return (
            <Pressable
              key={cls}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setSelectedClass(cls)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                Class {cls}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <FlatList
        data={list}
        keyExtractor={(c) => c.id}
        renderItem={({ item }) => <CourseCard course={item} />}
        contentContainerStyle={{ paddingTop: 4, paddingBottom: 24 }}
        ListHeaderComponent={
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Courses for Class {selectedClass}</Text>
            <Text style={styles.sectionCount}>{list.length} courses</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  greeting: { fontSize: 13, color: colors.muted },
  headerTitle: { fontSize: 22, fontWeight: '800', color: colors.text, marginTop: 2 },
  classBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  classBadgeText: { fontSize: 13, fontWeight: '700', color: colors.primary },
  chipsLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  chips: { paddingHorizontal: 16, paddingBottom: 10, gap: 8 },
  chip: {
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 14, fontWeight: '700', color: colors.muted },
  chipTextActive: { color: colors.white },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
  sectionCount: { fontSize: 12, color: colors.muted },
});
