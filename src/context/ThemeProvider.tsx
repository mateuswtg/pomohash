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

    root.style.setProperty('--primary', theme.primary);
    root.style.setProperty('--secondary', theme.secondary);

    const primaryHsl = parseHslString(theme.primary);
    if (primaryHsl) {
      const { h, s } = primaryHsl;
      if (mode === 'light') {
        root.style.setProperty('--background-values', `${h} ${Math.min(s, 30)}% 97%`);
        root.style.setProperty('--card', `hsl(${h} ${Math.min(s, 25)}% 99%)`);
        root.style.setProperty('--popover', `hsl(${h} ${Math.min(s, 25)}% 99%)`);
        root.style.setProperty('--muted', `hsl(${h} ${Math.min(s, 25)}% 96%)`);
        root.style.setProperty('--accent', `hsl(${h} ${Math.min(s, 25)}% 96%)`);
        root.style.setProperty('--border', `hsl(${h} ${Math.min(s, 20)}% 90%)`);
        root.style.setProperty('--input', `hsl(${h} ${Math.min(s, 20)}% 90%)`);
      } else { // dark mode
        root.style.setProperty('--background-values', `${h} ${Math.min(s, 15)}% 5%`);
        // Reset light mode overrides, let CSS handle dark mode defaults
        root.style.removeProperty('--card');
        root.style.removeProperty('--popover');
        root.style.removeProperty('--muted');
        root.style.removeProperty('--accent');
        root.style.removeProperty('--border');
        root.style.removeProperty('--input');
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