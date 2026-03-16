export interface Counter {
  id: string;
  name: string;
  value: number;
  step: number;
  goal: number;
  color: string;
  createdAt: number;
}

export interface HistoryEntry {
  id: string;
  counterId: string;
  counterName: string;
  delta: number;
  valueBefore: number;
  valueAfter: number;
  timestamp: number;
}

export interface Settings {
  darkMode: boolean;
  haptic: boolean;
  confirmReset: boolean;
  defaultStep: number;
  defaultGoal: number;
  fontSize: 'small' | 'medium' | 'large';
  appOpenCount: number;
}
