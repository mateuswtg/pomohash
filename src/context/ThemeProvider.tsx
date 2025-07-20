import { createContext, useContext, useEffect, ReactNode } from 'react';
import useLocalStorage from '@/hooks/useLocalStorage';
import { Theme, themes } from '@/lib/themes';
import { parseHslString } from '@/lib/utils';

type ThemeMode = 'light' | 'dark';

interface ThemeProviderState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
}

const ThemeProviderContext = createContext<ThemeProviderState | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useLocalStorage<Theme>('app-theme', themes[0]);
  const [mode, setMode] = useLocalStorage<ThemeMode>('app-theme-mode', 'dark');

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(mode);

    // Set theme colors
    root.style.setProperty('--primary', theme.primary);
    root.style.setProperty('--secondary', theme.secondary);

    // Set dynamic background color based on theme
    const primaryHsl = parseHslString(theme.primary);
    if (primaryHsl) {
      const { h, s } = primaryHsl;
      if (mode === 'light') {
        const lightBgL = 97;
        const lightBgS = Math.min(s, 30);
        root.style.setProperty('--background-values', `${h} ${lightBgS}% ${lightBgL}%`);
      } else {
        const darkBgL = 5;
        const darkBgS = Math.min(s, 15);
        root.style.setProperty('--background-values', `${h} ${darkBgS}% ${darkBgL}%`);
      }
    }
  }, [mode, theme]);

  const value = { theme, setTheme, mode, setMode };

  return (
    <ThemeProviderContext.Provider value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};