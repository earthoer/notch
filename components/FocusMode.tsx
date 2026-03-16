import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Platform } from 'react-native';
import { Counter } from '../types';
import { useStore } from '../store';
import { useShallow } from 'zustand/react/shallow';
import { useTheme, useFontScale, fs } from '../hooks/useTheme';

const triggerHaptic = async (style: 'light' | 'medium' = 'medium') => {
  if (Platform.OS === 'web') return;
  // haptics disabled for Expo Go compatibility
  
};

interface Props {
  counter: Counter;
  onClose: () => void;
}

export function FocusMode({ counter, onClose }: Props) {
  const theme = useTheme();
  const scale = useFontScale();
  const { increment, decrement, reset, settings } = useStore(useShallow((s) => ({
    increment: s.increment, decrement: s.decrement, reset: s.reset, settings: s.settings,
  })));

  const progress = counter.goal > 0 ? Math.min(counter.value / counter.goal, 1) : null;

  const handleIncrement = () => {
    if (settings.haptic) triggerHaptic('medium');
    increment(counter.id);
  };

  const handleDecrement = () => {
    if (settings.haptic) triggerHaptic('light');
    decrement(counter.id);
  };

  const handleReset = () => {
    if (settings.confirmReset) {
      Alert.alert('Reset', `Reset "${counter.name}" to 0?`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: () => reset(counter.id) },
      ]);
    } else {
      reset(counter.id);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <TouchableOpacity onPress={onClose} style={styles.back}>
        <Text style={{ color: theme.textMuted, fontSize: fs(14, scale) }}>← back</Text>
      </TouchableOpacity>
      <Text style={[styles.label, { color: theme.textMuted, fontSize: fs(16, scale) }]}>{counter.name}</Text>
      <Text style={[styles.num, { color: theme.text, fontSize: fs(96, scale) }]}>{counter.value}</Text>
      {progress !== null && (
        <View style={[styles.progressWrap, { backgroundColor: 'rgba(128,128,128,0.15)' }]}>
          <View style={[styles.progressFill, { width: (progress * 100 + '%') as any, backgroundColor: counter.color }]} />
        </View>
      )}
      <View style={styles.btnRow}>
        <TouchableOpacity onPress={handleDecrement} style={[styles.bigBtn, { backgroundColor: counter.color + '25' }]}>
          <Text style={[styles.bigBtnText, { color: counter.color, fontSize: fs(36, scale) }]}>−</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleIncrement} style={[styles.bigBtn, { backgroundColor: counter.color }]}>
          <Text style={[styles.bigBtnText, { color: '#fff', fontSize: fs(36, scale) }]}>+</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity onPress={handleReset} style={[styles.resetBtn, { backgroundColor: theme.surface }]}>
        <Text style={{ color: theme.textMuted, fontSize: fs(13, scale) }}>reset</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 10, alignItems: 'center', justifyContent: 'center', gap: 24 },
  back: { position: 'absolute', top: 52, left: 20 },
  label: { fontWeight: '400' },
  num: { fontWeight: '500', letterSpacing: -4 },
  progressWrap: { width: 200, height: 3, borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: 3, borderRadius: 2 },
  btnRow: { flexDirection: 'row', gap: 24 },
  bigBtn: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  bigBtnText: { lineHeight: 40 },
  resetBtn: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20 },
});
