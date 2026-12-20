import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import AuthBackdrop from '../../components/AuthBackdrop';
import { confirmFirebaseOtp, isFirebaseConfigured, sendFirebaseOtp } from '../../services/firebase';
import { api } from '../../services/api';
import { colors } from '../../theme';

const USE_FIREBASE = Platform.OS === 'web' && isFirebaseConfigured;

export default function SignIn() {
  const { signIn } = useApp();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const sendOtp = async () => {
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Enter a valid 10-digit mobile number');
      return;
    }
    setError('');
    setLoading(true);
    try {
      if (USE_FIREBASE) {
        await sendFirebaseOtp(digits);
      } else {
        const res = await api.requestOtp(digits);
        if (res.dev && res.otp) setDevOtp(res.otp);
      }
      setStep('otp');
    } catch (e: any) {
      setError(e?.message || 'Failed to send OTP. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const resend = async (channel?: 'text' | 'voice') => {
    setError('');
    setLoading(true);
    try {
      if (USE_FIREBASE) {
        await sendFirebaseOtp(phone.replace(/\D/g, ''));
      } else {
        const res = await api.resendOtp(phone.replace(/\D/g, ''), channel);
        if (res.dev && res.otp) setDevOtp(res.otp);
      }
    } catch (e: any) {
      setError(e?.message || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  const verify = async () => {
    if (otp.trim().length < 4) {
      setError('Enter the OTP sent to your phone');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const digits = phone.replace(/\D/g, '');
      let res;
      if (USE_FIREBASE) {
        const idToken = await confirmFirebaseOtp(otp.trim());
        res = await api.firebaseSignIn(idToken, name);
      } else {
        res = await api.verifyOtp(name, digits, otp.trim());
      }
      signIn(name, res.user.phone || digits, res.token, res.user);
      router.replace('/');
    } catch (e: any) {
      setError(e?.message || 'Incorrect or expired OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <AuthBackdrop />
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Pressable onPress={() => (step === 'otp' ? setStep('phone') : router.back())} style={styles.backBtn} hitSlop={10}>
            <Ionicons name="arrow-back" size={24} color={colors.white} />
          </Pressable>

          {step === 'phone' ? (
            <>
              <Text style={styles.title}>Welcome to Bloom Class</Text>
              <Text style={styles.subtitle}>
                Enter your mobile number to receive a one-time password
              </Text>

              <Text style={styles.label}>Full Name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Aarav Sharma"
                placeholderTextColor={colors.muted}
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />

              <Text style={styles.label}>Mobile Number</Text>
              <View style={styles.phoneRow}>
                <View style={styles.ccBox}>
                  <Text style={styles.ccText}>+91</Text>
                </View>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="10-digit mobile number"
                  placeholderTextColor={colors.muted}
                  value={phone}
                  onChangeText={(t) => setPhone(t.replace(/[^\d]/g, '').slice(0, 10))}
                  keyboardType="phone-pad"
                  maxLength={10}
                />
              </View>

              {error ? <Text style={styles.error}>{error}</Text> : null}

              <Pressable style={[styles.cta, loading && { opacity: 0.7 }]} onPress={sendOtp} disabled={loading}>
                <Text style={styles.ctaText}>{loading ? 'Sending OTP…' : 'Send OTP'}</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={styles.title}>Enter OTP</Text>
              <Text style={styles.subtitle}>
                We sent a 6-digit code to +91 {phone}
              </Text>

              <Text style={styles.label}>One-Time Password</Text>
              <TextInput
                style={[styles.input, styles.otpInput]}
                placeholder="••••••"
                placeholderTextColor={colors.muted}
                value={otp}
                onChangeText={(t) => setOtp(t.replace(/[^\d]/g, '').slice(0, 6))}
                keyboardType="number-pad"
                maxLength={6}
                autoFocus
              />

              {devOtp ? (
                <View style={styles.devBox}>
                  <Ionicons name="flask-outline" size={14} color={colors.accent} />
                  <Text style={styles.devText}>Dev mode — your OTP is {devOtp}</Text>
                </View>
              ) : null}

              {error ? <Text style={styles.error}>{error}</Text> : null}

              <Pressable style={[styles.cta, loading && { opacity: 0.7 }]} onPress={verify} disabled={loading}>
                <Text style={styles.ctaText}>{loading ? 'Verifying…' : 'Verify & Continue'}</Text>
              </Pressable>

              <Pressable onPress={() => resend()} disabled={loading} style={styles.resend}>
                <Text style={styles.resendText}>{USE_FIREBASE ? 'Resend OTP' : 'Resend OTP (SMS)'}</Text>
              </Pressable>
              {!USE_FIREBASE && (
                <Pressable onPress={() => resend('voice')} disabled={loading} style={styles.resend}>
                  <Text style={styles.resendText}>Get OTP on Voice Call</Text>
                </Pressable>
              )}
            </>
          )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#431407' },
  scroll: { padding: 24, paddingTop: 8 },
  backBtn: { marginBottom: 16, alignSelf: 'flex-start' },
  title: { fontSize: 26, fontWeight: '800', color: colors.white, marginBottom: 8 },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.75)', marginBottom: 28, lineHeight: 20 },
  label: { fontSize: 13, fontWeight: '700', color: colors.white, marginBottom: 8 },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: colors.text,
    marginBottom: 18,
  },
  otpInput: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: 12,
    textAlign: 'center',
  },
  phoneRow: { flexDirection: 'row', gap: 10 },
  ccBox: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  ccText: { fontSize: 15, fontWeight: '700', color: colors.text },
  devBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.accentSoft,
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
  },
  devText: { fontSize: 13, fontWeight: '700', color: colors.accent, flex: 1 },
  error: { color: colors.danger, fontSize: 13, marginBottom: 12, marginTop: -10 },
  cta: {
    backgroundColor: colors.white,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  ctaText: { color: colors.primaryDark, fontSize: 16, fontWeight: '800' },
  resend: { alignItems: 'center', marginTop: 18 },
  resendText: { color: colors.white, fontSize: 14, fontWeight: '700', textDecorationLine: 'underline' },
});
