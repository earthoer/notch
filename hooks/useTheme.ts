import { createContext, useContext } from 'react';
import { dark, Theme } from '../constants/theme';

export const ThemeContext = createContext<Theme>(dark);
export const useTheme = () => useContext(ThemeContext);

// FONT_SCALE: multiplier สำหรับขนาดตัวอักษรทั่วแอพ
export const fontScaleMap = {
  small: 0.85,
  medium: 1.0,
  large: 1.2,
} as const;

export function useFontScale(): number {
  // import inline เพื่อหลีกเลี่ยง circular dependency
  const { useStore } = require('../store');
  const fontSize = useStore((s: any) => s.settings.fontSize) as 'small' | 'medium' | 'large';
  return fontScaleMap[fontSize ?? 'medium'];
}

// FS: helper คูณ scale — ใช้แทน fontSize ตรงๆ
export function fs(base: number, scale: number): number {
  return Math.round(base * scale);
}
