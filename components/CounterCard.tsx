import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Pressable, Platform } from 'react-native';
import { Counter } from '../types';
import { useStore } from '../store';
import { useShallow } from 'zustand/react/shallow';
import { useTheme, useFontScale, fs } from '../hooks/useTheme';
import { ACCENT } from '../constants/theme';

// HAPTIC_TRIGGER: web-safe haptic
const triggerHaptic = async () => {
  if (Platform.OS === 'web') return;
  // haptics disabled for Expo Go compatibility
  
};

interface Props {
  counter: Counter;
  isFocused: boolean;
  isAnyFocused: boolean;
  onFocus: () => void;
}

export function CounterCard({ counter, isFocused, isAnyFocused, onFocus }: Props) {
  const theme = useTheme();
  const scale = useFontScale();
  const { increment, decrement, settings } = useStore(useShallow((s) => ({
    increment: s.increment,
    decrement: s.decrement,
    settings: s.settings,
  })));

  const dimmed = isAnyFocused && !isFocused;
  const progress = counter.goal > 0 ? Math.min(counter.value / counter.goal, 1) : null;

  const handleIncrement = () => {
    if (settings.haptic) triggerHaptic();
    increment(counter.id);
  };

  const handleDecrement = () => {
    if (settings.haptic) triggerHaptic();
    decrement(counter.id);
  };

  const cardBg = isFocused ? counter.color : theme.surface;
  const labelColor = isFocused ? 'rgba(255,255,255,0.7)' : theme.textMuted;
  const numColor = isFocused ? '#fff' : theme.text;
  const btnBg = isFocused ? 'rgba(0,0,0,0.15)' : 'rgba(128,128,128,0.15)';

  return (
    <Pressable onPress={onFocus} style={{ opacity: dimmed ? 0.4 : 1 }}>
      <View style={[styles.card, { backgroundColor: cardBg, borderColor: isFocused ? 'transparent' : theme.border }]}>
        <View style={styles.row}>
          <View>
            <Text style={[styles.label, { color: labelColor, fontSize: fs(11, scale) }]}>{counter.name}</Text>
            <Text style={[styles.num, { color: numColor, fontSize: fs(32, scale) }]}>{counter.value}</Text>
            <Text style={[styles.hint, { color: isFocused ? 'rgba(255,255,255,0.4)' : theme.textDim, fontSize: fs(10, scale) }]}>
              tap to focus
            </Text>
          </View>
          <View style={styles.controls}>
            <TouchableOpacity onPress={handleDecrement} style={[styles.btn, { backgroundColor: btnBg }]}>
              <Text style={[styles.btnText, { color: isFocused ? '#fff' : theme.text, fontSize: fs(20, scale) }]}>−</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleIncrement} style={[styles.btn, { backgroundColor: btnBg }]}>
              <Text style={[styles.btnText, { color: isFocused ? '#fff' : theme.text, fontSize: fs(20, scale) }]}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
        {progress !== null && (
          <View style={[styles.progressWrap, { backgroundColor: isFocused ? 'rgba(0,0,0,0.15)' : 'rgba(128,128,128,0.15)' }]}>
            <View style={[styles.progressFill, {
              width: `${progress * 100}%`,
              backgroundColor: isFocused ? 'rgba(255,255,255,0.8)' : ACCENT,
            }]} />
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 14, paddingHorizontal: 18, borderWidth: 0.5, gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontWeight: '400' },
  num: { fontWeight: '500', letterSpacing: -1 },
  hint: { marginTop: 2 },
  controls: { flexDirection: 'row', gap: 6 },
  btn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  btnText: { lineHeight: 22 },
  progressWrap: { height: 3, borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: 3, borderRadius: 2 },
});
