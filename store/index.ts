import { create } from 'zustand';
import { Platform } from 'react-native';
import { Counter, HistoryEntry, Settings } from '../types';

// STORAGE: localStorage บนเว็บ, AsyncStorage บน native — ใช้ memCache เพื่อ sync read
const memCache: Record<string, string> = {};

function initWeb() {
  ['counters', 'history', 'settings'].forEach((k) => {
    try {
      const v = localStorage.getItem(k);
      if (v) memCache[k] = v;
    } catch {}
  });
}

async function initNative() {
  try {
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    const pairs: [string, string | null][] = await AsyncStorage.multiGet(['counters', 'history', 'settings']);
    pairs.forEach(([k, v]) => { if (v) memCache[k] = v; });
  } catch {}
}

if (Platform.OS === 'web') {
  initWeb();
} else {
  initNative();
}

function load<T>(key: string, fallback: T): T {
  const raw = memCache[key];
  if (!raw) return fallback;
  try { return JSON.parse(raw); } catch { return fallback; }
}

function save(key: string, value: unknown) {
  const str = JSON.stringify(value);
  memCache[key] = str;
  try {
    if (Platform.OS === 'web') {
      localStorage.setItem(key, str);
    } else {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      AsyncStorage.setItem(key, str);
    }
  } catch {}
}

const ACCENT_COLORS = ['#FF6B35', '#4ECDC4', '#A78BFA', '#F59E0B', '#34D399'];
const MERGE_WINDOW_MS = 2000;

interface StoreState {
  counters: Counter[];
  history: HistoryEntry[];
  settings: Settings;
  focusedId: string | null;

  addCounter: (name: string) => void;
  removeCounter: (id: string) => void;
  increment: (id: string) => void;
  decrement: (id: string) => void;
  reset: (id: string) => void;
  updateCounter: (id: string, patch: Partial<Counter>) => void;
  setFocused: (id: string | null) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  clearHistory: () => void;
  incrementAppOpenCount: () => void;
}

export const useStore = create<StoreState>((set, get) => ({
  counters: load<Counter[]>('counters', []),
  history: load<HistoryEntry[]>('history', []),
  settings: load<Settings>('settings', {
    darkMode: true,
    haptic: true,
    confirmReset: true,
    defaultStep: 1,
    defaultGoal: 0,
    fontSize: 'medium',
    appOpenCount: 0,
  }),
  focusedId: null,

  addCounter: (name) => {
    const { counters, settings } = get();
    const newCounter: Counter = {
      id: Date.now().toString(),
      name,
      value: 0,
      step: settings.defaultStep,
      goal: settings.defaultGoal,
      color: ACCENT_COLORS[counters.length % ACCENT_COLORS.length],
      createdAt: Date.now(),
    };
    const updated = [...counters, newCounter];
    save('counters', updated);
    set({ counters: updated });
  },

  removeCounter: (id) => {
    const updated = get().counters.filter((c) => c.id !== id);
    save('counters', updated);
    set({ counters: updated });
  },

  increment: (id) => {
    const { counters, history } = get();
    const updated = counters.map((c) => {
      if (c.id !== id) return c;
      const after = c.value + c.step;
      const last = history[0];
      if (last && last.counterId === id && Date.now() - last.timestamp < MERGE_WINDOW_MS) {
        const merged = { ...last, delta: last.delta + c.step, valueAfter: after, timestamp: Date.now() };
        const newHistory = [merged, ...history.slice(1)];
        save('history', newHistory);
        set({ history: newHistory });
      } else {
        const entry: HistoryEntry = {
          id: Date.now().toString(),
          counterId: id,
          counterName: c.name,
          delta: c.step,
          valueBefore: c.value,
          valueAfter: after,
          timestamp: Date.now(),
        };
        const newHistory = [entry, ...history].slice(0, 100);
        save('history', newHistory);
        set({ history: newHistory });
      }
      return { ...c, value: after };
    });
    save('counters', updated);
    set({ counters: updated });
  },

  decrement: (id) => {
    const { counters, history } = get();
    const updated = counters.map((c) => {
      if (c.id !== id) return c;
      const after = Math.max(0, c.value - c.step);
      if (after === c.value) return c;
      const last = history[0];
      if (last && last.counterId === id && Date.now() - last.timestamp < MERGE_WINDOW_MS) {
        const merged = { ...last, delta: last.delta - (c.value - after), valueAfter: after, timestamp: Date.now() };
        const newHistory = [merged, ...history.slice(1)];
        save('history', newHistory);
        set({ history: newHistory });
      } else {
        const entry: HistoryEntry = {
          id: Date.now().toString(),
          counterId: id,
          counterName: c.name,
          delta: -(c.value - after),
          valueBefore: c.value,
          valueAfter: after,
          timestamp: Date.now(),
        };
        const newHistory = [entry, ...history].slice(0, 100);
        save('history', newHistory);
        set({ history: newHistory });
      }
      return { ...c, value: after };
    });
    save('counters', updated);
    set({ counters: updated });
  },

  reset: (id) => {
    const { counters, history } = get();
    const updated = counters.map((c) => {
      if (c.id !== id) return c;
      const entry: HistoryEntry = {
        id: Date.now().toString(),
        counterId: id,
        counterName: c.name,
        delta: 0,
        valueBefore: c.value,
        valueAfter: 0,
        timestamp: Date.now(),
      };
      const newHistory = [entry, ...history].slice(0, 100);
      save('history', newHistory);
      set({ history: newHistory });
      return { ...c, value: 0 };
    });
    save('counters', updated);
    set({ counters: updated });
  },

  updateCounter: (id, patch) => {
    const updated = get().counters.map((c) => (c.id === id ? { ...c, ...patch } : c));
    save('counters', updated);
    set({ counters: updated });
  },

  setFocused: (id) => set({ focusedId: id }),

  updateSettings: (patch) => {
    const updated = { ...get().settings, ...patch };
    save('settings', updated);
    set({ settings: updated });
  },

  clearHistory: () => {
    save('history', []);
    set({ history: [] });
  },

  incrementAppOpenCount: () => {
    const updated = { ...get().settings, appOpenCount: (get().settings.appOpenCount ?? 0) + 1 };
    save('settings', updated);
    set({ settings: updated });
  },
}));
