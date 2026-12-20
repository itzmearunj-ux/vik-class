import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../theme';
import AuthIllustration from './AuthIllustration';

export default function AuthBackdrop() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={['#431407', '#9A3412', '#C2410C', '#EA580C']}
        locations={[0, 0.35, 0.7, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.glow, styles.glow1]} />
      <View style={[styles.glow, styles.glow2]} />
      <View style={[styles.glow, styles.glow3]} />
      <View style={styles.grid} />
      <AuthIllustration />
    </View>
  );
}

const styles = StyleSheet.create({
  glow: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  glow1: { width: 320, height: 320, top: -80, right: -100 },
  glow2: { width: 240, height: 240, top: 180, left: -120, backgroundColor: 'rgba(251,191,36,0.08)' },
  glow3: { width: 200, height: 200, bottom: 120, right: -60, backgroundColor: 'rgba(254,215,170,0.10)' },
  grid: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.05,
    backgroundColor: colors.white,
  },
});
