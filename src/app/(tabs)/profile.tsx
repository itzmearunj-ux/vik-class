import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useApp } from '../../context/AppContext';
import { colors } from '../../theme';

const MENU = [
  { icon: 'bookmark-outline' as const, label: 'My Courses', desc: 'All enrolled courses', route: '/study' },
  { icon: 'download-outline' as const, label: 'Downloads', desc: 'Recorded classes & PDFs' },
  { icon: 'notifications-outline' as const, label: 'Notifications', desc: 'Class reminders & updates' },
  { icon: 'card-outline' as const, label: 'Payments & Orders', desc: 'Invoices and transactions' },
  { icon: 'help-circle-outline' as const, label: 'Help & Support', desc: 'FAQs and contact us' },
  { icon: 'document-text-outline' as const, label: 'Terms & Privacy', desc: 'Policies and agreements' },
  { icon: 'settings-outline' as const, label: 'Admin Panel', desc: 'Manage classes & courses', route: '/admin' },
];

export default function ProfileScreen() {
  const { user, enrolledIds, selectedClass, courses, classLevels, signOut } = useApp();
  const [showLogout, setShowLogout] = useState(false);
  const enrolledCount = enrolledIds.length;
  const initials = (user?.name || 'S')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const doSignOut = () => {
    signOut();
    router.replace('/welcome');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
        </View>

        <View style={styles.userCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.userName}>{user?.name || 'Student'}</Text>
            <Text style={styles.userPhone}>+91 {user?.phone || '—'}</Text>
            <View style={styles.classPill}>
              <Ionicons name="school" size={11} color={colors.primary} />
              <Text style={styles.classPillText}>Class {selectedClass} student</Text>
            </View>
          </View>
          <Pressable onPress={() => setShowLogout(true)} hitSlop={8}>
            <Ionicons name="log-out-outline" size={22} color={colors.muted} />
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{enrolledCount}</Text>
            <Text style={styles.statLabel}>Enrolled</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{courses.length}</Text>
            <Text style={styles.statLabel}>Total Courses</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{classLevels.length}</Text>
            <Text style={styles.statLabel}>Classes</Text>
          </View>
        </View>

        <View style={styles.menuCard}>
          {MENU.map((item, i) => (
            <Pressable
              key={item.label}
              style={[styles.menuRow, i < MENU.length - 1 && styles.menuBorder]}
              onPress={() => {
                if ('route' in item && item.route) router.push(item.route as any);
              }}
            >
              <View style={styles.menuIcon}>
                <Ionicons name={item.icon} size={18} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Text style={styles.menuDesc}>{item.desc}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </Pressable>
          ))}

          <Pressable style={styles.menuRow} onPress={() => setShowLogout(true)}>
            <View style={[styles.menuIcon, { backgroundColor: '#FEE2E2' }]}>
              <Ionicons name="log-out" size={18} color={colors.danger} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.menuLabel, { color: colors.danger }]}>Log Out</Text>
              <Text style={styles.menuDesc}>Sign out of your account</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </Pressable>
        </View>

        <Text style={styles.version}>ViK Class v1.0.0 (demo)</Text>
      </ScrollView>

      <ConfirmDialog
        visible={showLogout}
        title="Log out?"
        message="You will need to sign in again to access your courses."
        confirmText="Log Out"
        destructive
        onConfirm={() => {
          setShowLogout(false);
          doSignOut();
        }}
        onCancel={() => setShowLogout(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 },
  title: { fontSize: 24, fontWeight: '800', color: colors.text },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.white, fontSize: 20, fontWeight: '800' },
  userName: { fontSize: 17, fontWeight: '800', color: colors.text },
  userPhone: { fontSize: 13, color: colors.muted, marginTop: 2 },
  classPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 6,
  },
  classPillText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginHorizontal: 16,
    marginTop: 14,
  },
  statBox: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statNum: { fontSize: 20, fontWeight: '800', color: colors.primary },
  statLabel: { fontSize: 11, color: colors.muted, marginTop: 4, fontWeight: '600' },
  menuCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    marginHorizontal: 16,
    marginTop: 20,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  menuBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: { fontSize: 14, fontWeight: '700', color: colors.text },
  menuDesc: { fontSize: 12, color: colors.muted, marginTop: 1 },
  version: { textAlign: 'center', fontSize: 11, color: colors.muted, marginTop: 24 },
});
