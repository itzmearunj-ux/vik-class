import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AuthBackdrop from '../../components/AuthBackdrop';
import { colors } from '../../theme';

const FEATURES = [
  { icon: 'videocam' as const, text: 'FREE trial live class everyday' },
  { icon: 'star' as const, text: 'Learn from star teachers' },
  { icon: 'school' as const, text: 'Live courses for Class 9 to 12' },
  { icon: 'trophy' as const, text: 'Weekly tests & report cards' },
];

export default function Welcome() {
  return (
    <View style={styles.container}>
      <AuthBackdrop />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.hero}>
          <Image source={require('../../assets/bloom-books.gif')} style={styles.heroGif} resizeMode="contain" />
          <View style={styles.logoWrap}>
            <Ionicons name="school" size={44} color={colors.white} />
          </View>
          <Text style={styles.brand}>Bloom Class</Text>
          <Text style={styles.tagline}>Learn Live. Learn Better.</Text>
          <View style={styles.trialPill}>
            <View style={styles.trialDot} />
            <Text style={styles.trialText}>FREE trial live class everyday</Text>
          </View>
        </View>

        <View style={styles.card}>
          {FEATURES.map((f) => (
            <View key={f.text} style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Ionicons name={f.icon} size={18} color={colors.primary} />
              </View>
              <Text style={styles.featureText}>{f.text}</Text>
            </View>
          ))}
        </View>

        <View style={styles.actions}>
          <Pressable style={styles.primaryBtn} onPress={() => router.push('/signin')}>
            <Text style={styles.primaryBtnText}>Join for Free</Text>
          </Pressable>
          <Pressable style={styles.secondaryBtn} onPress={() => router.push('/signin')}>
            <Text style={styles.secondaryBtnText}>Sign In</Text>
          </Pressable>
        </View>

        <Text style={styles.footer}>By continuing you agree to our Terms of Service & Privacy Policy</Text>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#431407' },
  safe: { flex: 1, paddingHorizontal: 24 },
  hero: { alignItems: 'center', marginTop: 56, marginBottom: 28 },
  heroGif: { width: 120, height: 100, marginBottom: 8 },
  logoWrap: {
    width: 96,
    height: 96,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  brand: {
    fontSize: 36,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0,0,0,0.25)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  tagline: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 6,
    fontWeight: '500',
  },
  trialPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 16,
  },
  trialDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#FBBF24' },
  trialText: { color: colors.white, fontSize: 12, fontWeight: '700', letterSpacing: 0.3 },
  card: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    gap: 14,
    marginBottom: 24,
  },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  featureIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: { fontSize: 15, color: colors.white, fontWeight: '600' },
  actions: { gap: 12 },
  primaryBtn: {
    backgroundColor: colors.white,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  primaryBtnText: { color: colors.primaryDark, fontSize: 16, fontWeight: '800' },
  secondaryBtn: {
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.6)',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  secondaryBtnText: { color: colors.white, fontSize: 16, fontWeight: '700' },
  footer: {
    textAlign: 'center',
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 20,
    lineHeight: 16,
  },
});
