import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ConfirmDialog from '../components/ConfirmDialog';
import { useApp } from '../context/AppContext';
import { Subject } from '../data/courses';
import { api } from '../services/api';
import { colors, inr } from '../theme';

const SUBJECT_OPTIONS = ['Maths', 'Physics', 'Chemistry', 'Biology', 'English', 'Science', 'CS', 'SST'];
const MODES = ['Live Interactive', 'Recorded'];
const BADGES = ['None', 'Free', 'Hot'];

export default function AdminScreen() {
  const { adminToken, adminLogin, adminLogout, courses, refreshCourses, classLevels } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const doLogin = async () => {
    setLoginError('');
    setLoggingIn(true);
    try {
      await adminLogin(username.trim(), password);
    } catch (e: any) {
      setLoginError(e?.message || 'Login failed');
    } finally {
      setLoggingIn(false);
    }
  };

  if (!adminToken) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} hitSlop={10}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>
          <Text style={styles.headerTitle}>Admin Login</Text>
          <View style={{ width: 24 }} />
        </View>
        <ScrollView contentContainerStyle={styles.formScroll} keyboardShouldPersistTaps="handled">
          <View style={styles.loginCard}>
            <View style={styles.loginIcon}>
              <Ionicons name="shield-checkmark" size={30} color={colors.primary} />
            </View>
            <Text style={styles.loginTitle}>Bloom Class Admin</Text>
            <Text style={styles.loginSub}>Sign in to manage classes and courses</Text>

            <Text style={styles.label}>Username</Text>
            <TextInput
              style={styles.input}
              placeholder="admin"
              placeholderTextColor={colors.muted}
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
            />
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor={colors.muted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
            {loginError ? <Text style={styles.error}>{loginError}</Text> : null}
            <Pressable
              style={[styles.primaryBtn, loggingIn && { opacity: 0.7 }]}
              onPress={doLogin}
              disabled={loggingIn}
            >
              {loggingIn ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.primaryBtnText}>Sign In</Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return <AdminDashboard onLogout={adminLogout} courses={courses} classLevels={classLevels} refresh={refreshCourses} />;
}

function AdminDashboard({
  onLogout,
  courses,
  classLevels,
  refresh,
}: {
  onLogout: () => void;
  courses: ReturnType<typeof useApp>['courses'];
  classLevels: number[];
  refresh: () => Promise<void>;
}) {
  const { adminToken } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingCourse, setEditingCourse] = useState<(typeof courses)[number] | null>(null);

  // Form state
  const [classLevel, setClassLevel] = useState('9');
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [badge, setBadge] = useState('None');
  const [mode, setMode] = useState(MODES[0]);
  const [teacher, setTeacher] = useState('');
  const [description, setDescription] = useState('');
  const [curriculum, setCurriculum] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [liveTime, setLiveTime] = useState('');
  const [liveTopic, setLiveTopic] = useState('');
  const [subjects, setSubjects] = useState<string[]>([]);

  const customCourses = useMemo(
    () => courses.filter((c) => String(c.id).startsWith('custom-')),
    [courses],
  );

  const toggleSubject = (s: string) =>
    setSubjects((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));

  const resetForm = () => {
    setEditingId(null);
    setEditingCourse(null);
    setTitle(''); setPrice(''); setOriginalPrice(''); setTeacher('');
    setDescription(''); setCurriculum(''); setStartDate(''); setEndDate('');
    setLiveTime(''); setLiveTopic(''); setSubjects([]); setBadge('None');
    setClassLevel('9'); setMode(MODES[0]);
    setFormError('');
  };

  const loadEdit = (c: (typeof courses)[number]) => {
    setEditingId(c.id);
    setEditingCourse(c);
    setClassLevel(String(c.classLevel));
    setTitle(c.title);
    setPrice(c.price ? String(c.price) : '');
    setOriginalPrice(c.originalPrice ? String(c.originalPrice) : '');
    setBadge(c.badge || 'None');
    setMode(c.mode || MODES[0]);
    setTeacher(c.teacher || '');
    setDescription(c.description || '');
    setCurriculum((c.curriculum || []).join('\n'));
    setStartDate(c.startDate || '');
    setEndDate(c.endDate || '');
    setLiveTime(c.nextLive?.time || '');
    setLiveTopic(c.nextLive?.topic || '');
    setSubjects((c.subjects || []).filter((s) => SUBJECT_OPTIONS.includes(s)));
    setFormError('');
    setShowForm(true);
  };

  const submit = async () => {
    setFormError('');
    if (!title.trim()) return setFormError('Course title is required');
    if (subjects.length === 0) return setFormError('Select at least one subject');
    const priceNum = parseFloat(price) || 0;
    setSaving(true);
    try {
      const payload = {
        classLevel: parseInt(classLevel, 10) || 1,
        title: title.trim(),
        price: priceNum,
        originalPrice: originalPrice ? parseFloat(originalPrice) : undefined,
        badge: badge === 'None' ? undefined : (badge as 'Free' | 'Hot'),
        mode,
        teacher: teacher.trim() || 'Bloom Educator',
        description: description.trim() || 'Live classes by expert educators.',
        curriculum: curriculum.split('\n').map((s) => s.trim()).filter(Boolean),
        subjects: subjects as Subject[],
        startDate: startDate.trim() || 'TBD',
        endDate: endDate.trim() || 'TBD',
        students: editingCourse?.students ?? 0,
        rating: editingCourse?.rating ?? 4.5,
        nextLive: liveTime.trim() && liveTopic.trim()
          ? {
              id: `s-${editingId || `custom-${Date.now()}`}`,
              time: liveTime.trim(),
              topic: liveTopic.trim(),
              teacher: teacher.trim() || 'Bloom Educator',
            }
          : undefined,
      };
      if (editingId) {
        await api.adminUpdateCourse(adminToken!, editingId, payload);
      } else {
        await api.adminCreateCourse(adminToken!, payload);
      }
      resetForm();
      setShowForm(false);
      await refresh();
    } catch (e: any) {
      setFormError(e?.message || 'Failed to save course');
    } finally {
      setSaving(false);
    }
  };

  const doDelete = async (id: string) => {
    try {
      await api.adminDeleteCourse(adminToken!, id);
      await refresh();
    } catch (e: any) {
      setFormError(e?.message || 'Delete failed');
    } finally {
      setConfirmDelete(null);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Admin Panel</Text>
        <Pressable onPress={onLogout} hitSlop={10}>
          <Ionicons name="log-out-outline" size={22} color={colors.muted} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <View style={styles.summaryRow}>
          <View style={styles.summaryBox}>
            <Text style={styles.summaryNum}>{customCourses.length}</Text>
            <Text style={styles.summaryLabel}>Custom Courses</Text>
          </View>
          <View style={styles.summaryBox}>
            <Text style={styles.summaryNum}>{classLevels.length}</Text>
            <Text style={styles.summaryLabel}>Class Levels</Text>
          </View>
          <View style={styles.summaryBox}>
            <Text style={styles.summaryNum}>{courses.length}</Text>
            <Text style={styles.summaryLabel}>Total</Text>
          </View>
        </View>

        <Pressable
          style={styles.addBtn}
          onPress={() => {
            if (showForm) resetForm();
            setShowForm((v) => !v);
          }}
        >
          <Ionicons name={showForm ? 'close' : 'add'} size={20} color={colors.white} />
          <Text style={styles.addBtnText}>
            {showForm ? 'Close Form' : 'Add New Class / Course'}
          </Text>
        </Pressable>

        {showForm && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{editingId ? 'Edit Course' : 'New Course'}</Text>

            <Text style={styles.label}>Class</Text>
            <View style={styles.chipRow}>
              {classLevels.map((cls) => (
                <Pressable
                  key={cls}
                  style={[styles.chip, parseInt(classLevel, 10) === cls && styles.chipActive]}
                  onPress={() => setClassLevel(String(cls))}
                >
                  <Text style={[styles.chipText, parseInt(classLevel, 10) === cls && styles.chipTextActive]}>
                    {cls}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.label}>Course Title *</Text>
            <TextInput style={styles.input} placeholder="e.g. IIT JEE Crash Course" value={title} onChangeText={setTitle} />

            <Text style={styles.label}>Subjects * (tap to select)</Text>
            <View style={styles.chipRow}>
              {SUBJECT_OPTIONS.map((s) => (
                <Pressable
                  key={s}
                  style={[styles.chip, subjects.includes(s) && styles.chipActive]}
                  onPress={() => toggleSubject(s)}
                >
                  <Text style={[styles.chipText, subjects.includes(s) && styles.chipTextActive]}>{s}</Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Price (₹)</Text>
                <TextInput style={styles.input} placeholder="499" keyboardType="numeric" value={price} onChangeText={setPrice} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Original Price (₹, optional)</Text>
                <TextInput style={styles.input} placeholder="999" keyboardType="numeric" value={originalPrice} onChangeText={setOriginalPrice} />
              </View>
            </View>

            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Badge</Text>
                <View style={styles.chipRow}>
                  {BADGES.map((b) => (
                    <Pressable key={b} style={[styles.chip, badge === b && styles.chipActive]} onPress={() => setBadge(b)}>
                      <Text style={[styles.chipText, badge === b && styles.chipTextActive]}>{b}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Mode</Text>
                <View style={styles.chipRow}>
                  {MODES.map((m) => (
                    <Pressable key={m} style={[styles.chip, mode === m && styles.chipActive]} onPress={() => setMode(m)}>
                      <Text style={[styles.chipText, mode === m && styles.chipTextActive]} numberOfLines={1}>{m.split(' ')[0]}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>

            <Text style={styles.label}>Teacher Name</Text>
            <TextInput style={styles.input} placeholder="e.g. Priya Nair" value={teacher} onChangeText={setTeacher} />

            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Start Date</Text>
                <TextInput style={styles.input} placeholder="15 Nov 2025" value={startDate} onChangeText={setStartDate} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>End Date</Text>
                <TextInput style={styles.input} placeholder="15 Dec 2025" value={endDate} onChangeText={setEndDate} />
              </View>
            </View>

            <Text style={styles.label}>Live Class (optional)</Text>
            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <TextInput style={styles.input} placeholder="Time e.g. 4:00 PM" value={liveTime} onChangeText={setLiveTime} />
              </View>
              <View style={{ flex: 1 }}>
                <TextInput style={styles.input} placeholder="Topic e.g. Quadratic Eq" value={liveTopic} onChangeText={setLiveTopic} />
              </View>
            </View>
            <Text style={styles.hint}>Fill both to enable a Join Live button on this course.</Text>

            <Text style={styles.label}>Description</Text>
            <TextInput style={[styles.input, styles.textArea]} placeholder="About the course…" multiline value={description} onChangeText={setDescription} />

            <Text style={styles.label}>Curriculum (one per line)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder={'Chapter 1: Basics\nChapter 2: Advanced'}
              multiline
              value={curriculum}
              onChangeText={setCurriculum}
            />

            {formError ? <Text style={styles.error}>{formError}</Text> : null}

            <Pressable style={[styles.primaryBtn, saving && { opacity: 0.7 }]} onPress={submit} disabled={saving}>
              {saving ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.primaryBtnText}>{editingId ? 'Save Changes' : 'Create Course'}</Text>
              )}
            </Pressable>
          </View>
        )}

        <Text style={styles.sectionTitle}>
          All Courses ({courses.length}) — tap pencil to edit class, price & more
        </Text>
        {courses.map((c) => {
          const isCustom = String(c.id).startsWith('custom-');
          return (
            <View key={c.id} style={styles.courseRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.courseTitle} numberOfLines={1}>{c.title}</Text>
                <Text style={styles.courseMeta}>
                  Class {c.classLevel} · {c.subjects.join(', ') || '—'} · {inr(c.price)}
                  {isCustom ? ' · Custom' : ''}
                </Text>
              </View>
              <Pressable onPress={() => loadEdit(c)} hitSlop={8} style={{ marginRight: 10 }}>
                <Ionicons name="create-outline" size={19} color={colors.primary} />
              </Pressable>
              {isCustom && (
                <Pressable onPress={() => setConfirmDelete(c.id)} hitSlop={8}>
                  <Ionicons name="trash-outline" size={20} color={colors.danger} />
                </Pressable>
              )}
            </View>
          );
        })}
      </ScrollView>

      <ConfirmDialog
        visible={!!confirmDelete}
        title="Delete course?"
        message="This removes the course for all users. This cannot be undone."
        confirmText="Delete"
        destructive
        onConfirm={() => confirmDelete && doDelete(confirmDelete)}
        onCancel={() => setConfirmDelete(null)}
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
  headerTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  formScroll: { padding: 16 },
  loginCard: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 24,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  loginIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  loginTitle: { fontSize: 20, fontWeight: '800', color: colors.text },
  loginSub: { fontSize: 13, color: colors.muted, marginTop: 4, marginBottom: 22, textAlign: 'center' },
  label: { fontSize: 12, fontWeight: '700', color: colors.text, marginBottom: 6, alignSelf: 'flex-start' },
  input: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.text,
    marginBottom: 12,
    width: '100%',
  },
  textArea: { minHeight: 70, textAlignVertical: 'top' },
  error: { color: colors.danger, fontSize: 13, marginBottom: 10 },
  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    marginTop: 6,
  },
  primaryBtnText: { color: colors.white, fontWeight: '800', fontSize: 15 },
  summaryRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  summaryBox: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryNum: { fontSize: 20, fontWeight: '800', color: colors.primary },
  summaryLabel: { fontSize: 11, color: colors.muted, marginTop: 3, fontWeight: '600' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 15,
    marginBottom: 16,
  },
  addBtnText: { color: colors.white, fontWeight: '800', fontSize: 15 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 20,
  },
  cardTitle: { fontSize: 16, fontWeight: '800', color: colors.text, marginBottom: 14 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  chip: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 12, fontWeight: '700', color: colors.muted },
  chipTextActive: { color: colors.white },
  row2: { flexDirection: 'row', gap: 10 },
  hint: { fontSize: 11, color: colors.muted, marginTop: -6, marginBottom: 12 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: colors.text, marginBottom: 10, marginTop: 4 },
  emptyText: { fontSize: 13, color: colors.muted, marginBottom: 16 },
  courseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  courseTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  courseMeta: { fontSize: 12, color: colors.muted, marginTop: 3 },
});
