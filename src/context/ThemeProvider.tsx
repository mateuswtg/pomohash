import { createContext, useContext, useEffect, ReactNode } from 'react';
import useLocalStorage from '@/hooks/useLocalStorage';
import { Theme, themes } from '@/lib/themes';
import { parseHslString } from '@/lib/utils';

interface ThemeProviderState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeProviderContext = createContext<ThemeProviderState | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useLocalStorage<Theme>('app-theme', themes[0]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.add('dark');
    root.classList.remove('light');

    root.style.setProperty('--primary', theme.primary);
    root.style.setProperty('--secondary', theme.secondary);

    const primaryHsl = parseHslString(theme.primary);
    if (primaryHsl) {
      const { h, s } = primaryHsl;
      // Set background with more perceptible color
      root.style.setProperty('--background-values', `${h} ${Math.min(s, 35)}% 8%`);
    }
  }, [theme]);

  const value = { theme, setTheme };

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