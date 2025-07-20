import { createContext, useContext, ReactNode } from 'react';
import useLocalStorage from '@/hooks/useLocalStorage';
import { timerSounds } from '@/lib/sounds';

export interface PomodoroSettings {
  pomodoro: number;
  shortBreak: number;
  longBreak: number;
  cycleMode: 'auto' | 'confirm' | 'single';
  soundEnabled: boolean;
  browserNotificationsEnabled: boolean;
  timerSound: string;
}

interface SettingsContextType {
  settings: PomodoroSettings;
  setSettings: (settings: PomodoroSettings) => void;
  applyRecommendedSettings: () => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const recommendedSettings = {
  pomodoro: 25,
  shortBreak: 5,
  longBreak: 15,
};

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useLocalStorage<PomodoroSettings>('pomodoro-settings', {
    pomodoro: 25,
    shortBreak: 5,
    longBreak: 15,
    cycleMode: 'auto',
    soundEnabled: true,
    browserNotificationsEnabled: true,
    timerSound: timerSounds[0].url,
  });

  const applyRecommendedSettings = () => {
    setSettings(prev => ({ ...prev, ...recommendedSettings }));
  };

  const value = {
    settings,
    setSettings,
    applyRecommendedSettings,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};