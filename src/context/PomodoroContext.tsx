import { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from 'react';
import { useSettings } from '@/context/SettingsContext';
import useLocalStorage from '@/hooks/useLocalStorage';

type Mode = 'pomodoro' | 'shortBreak' | 'longBreak';

interface PomodoroStats {
  totalPomodoros: number;
  totalFocusTime: number; // em segundos
  streak: number;
  lastSessionDate: string;
}

const initialStats: PomodoroStats = {
  totalPomodoros: 0,
  totalFocusTime: 0,
  streak: 0,
  lastSessionDate: new Date().toDateString(),
};

interface PomodoroContextType {
  time: number;
  mode: Mode;
  isActive: boolean;
  pomodoros: number;
  stats: PomodoroStats;
  isNextActionDialogOpen: boolean;
  toggleTimer: () => void;
  switchMode: (newMode: Mode, autoStart?: boolean) => void;
  handleSelectNextAction: (selectedMode: Mode) => void;
  setIsNextActionDialogOpen: (isOpen: boolean) => void;
  formatTime: (seconds: number) => string;
  resetSession: () => void;
  resetStats: () => void;
}

const PomodoroContext = createContext<PomodoroContextType | undefined>(undefined);

export const usePomodoro = () => {
  const context = useContext(PomodoroContext);
  if (!context) {
    throw new Error('usePomodoro must be used within a PomodoroProvider');
  }
  return context;
};

export function PomodoroProvider({ children }: { children: ReactNode }) {
  const { settings } = useSettings();
  const isPipWindow = !!window.opener;

  const [mode, setMode] = useLocalStorage<Mode>('pomodoro-mode', 'pomodoro');
  const [isActive, setIsActive] = useLocalStorage<boolean>('pomodoro-isActive', false);
  const [pomodoros, setPomodoros] = useLocalStorage<number>('pomodoro-pomodoros', 0);
  const [time, setTime] = useLocalStorage<number>('pomodoro-time', settings.pomodoro * 60);
  
  const [isNextActionDialogOpen, setIsNextActionDialogOpen] = useState(false);
  const [stats, setStats] = useLocalStorage<PomodoroStats>('pomodoro-stats', initialStats);

  const workerRef = useRef<Worker | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const focusSessionStartTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (settings.soundEnabled && settings.timerSound) {
      audioRef.current = new Audio(settings.timerSound);
      audioRef.current.preload = 'auto';
    }
  }, [settings.soundEnabled, settings.timerSound]);

  const getDuration = useCallback((m: Mode) => (settings[m] || settings.pomodoro) * 60, [settings]);

  const commitFocusTime = useCallback(() => {
    if (focusSessionStartTimeRef.current) {
      const elapsedSeconds = Math.floor((Date.now() - focusSessionStartTimeRef.current) / 1000);
      if (elapsedSeconds > 0) {
        setStats(prev => ({
          ...prev,
          totalFocusTime: prev.totalFocusTime + elapsedSeconds,
        }));
      }
      focusSessionStartTimeRef.current = null;
    }
  }, [setStats]);

  const incrementPomodoroCount = useCallback(() => {
    const today = new Date().toDateString();
    const isNewDay = stats.lastSessionDate !== today;
    setStats(prev => ({
      ...prev,
      totalPomodoros: prev.totalPomodoros + 1,
      streak: isNewDay ? 1 : prev.streak + 1,
      lastSessionDate: today,
    }));
  }, [stats.lastSessionDate, setStats]);

  useEffect(() => {
    if (!isActive) {
      setTime(getDuration(mode));
    }
  }, [settings, mode, getDuration, isActive, setTime]);

  const switchMode = useCallback((newMode: Mode, autoStart = false) => {
    if (isPipWindow) return;
    if (mode === 'pomodoro') commitFocusTime();
    workerRef.current?.postMessage({ command: 'pause' });
    setIsActive(autoStart);
    setMode(newMode);
    const newDuration = getDuration(newMode);
    setTime(newDuration);
    if (autoStart) {
      workerRef.current?.postMessage({ command: 'start', value: newDuration });
      if (newMode === 'pomodoro') focusSessionStartTimeRef.current = Date.now();
    }
  }, [isPipWindow, getDuration, mode, commitFocusTime, setMode, setIsActive, setTime]);

  const handleTimerFinish = useCallback(() => {
    if (isPipWindow) return;
    setIsActive(false);
    if (settings.soundEnabled && audioRef.current) audioRef.current.play().catch(e => console.warn("Could not play sound:", e));
    if (settings.browserNotificationsEnabled && Notification.permission === 'granted') {
      const title = mode === 'pomodoro' ? 'Sessão de foco concluída!' : 'A pausa acabou!';
      const body = mode === 'pomodoro' ? "Hora de fazer uma pausa." : "Hora de voltar ao foco.";
      new Notification(title, { body, icon: '/favicon.ico', tag: 'pomodoro-timer' });
    }
    if (mode === 'pomodoro') {
      incrementPomodoroCount();
      commitFocusTime();
    }
    const newPomodoroCount = mode === 'pomodoro' ? pomodoros + 1 : pomodoros;
    setPomodoros(newPomodoroCount);
    const nextBreakMode = newPomodoroCount > 0 && newPomodoroCount % 4 === 0 ? 'longBreak' : 'shortBreak';
    const nextMode = mode === 'pomodoro' ? nextBreakMode : 'pomodoro';
    if (settings.cycleMode === 'auto') {
      switchMode(nextMode, true);
    } else {
      setMode(nextMode);
      setTime(getDuration(nextMode));
      if (settings.cycleMode === 'confirm') setIsNextActionDialogOpen(true);
    }
  }, [isPipWindow, setIsActive, settings, mode, pomodoros, incrementPomodoroCount, commitFocusTime, setPomodoros, switchMode, setMode, setTime, getDuration]);

  useEffect(() => {
    if (isPipWindow) return;
    workerRef.current = new Worker(new URL('../workers/timer.worker.ts', import.meta.url), { type: 'module' });
    workerRef.current.onmessage = (e: MessageEvent) => {
      const { type: messageType, time: newTime } = e.data;
      if (messageType === 'tick') setTime(newTime);
      else if (messageType === 'finished') handleTimerFinish();
    };
    return () => { workerRef.current?.terminate(); workerRef.current = null; };
  }, [isPipWindow, handleTimerFinish, setTime]);

  const toggleTimer = useCallback(() => {
    if (isPipWindow) return;
    if (!isActive && mode === 'pomodoro') {
      focusSessionStartTimeRef.current = Date.now();
    } else if (isActive && mode === 'pomodoro') {
      commitFocusTime();
    }
    workerRef.current?.postMessage({ command: isActive ? 'pause' : 'start', value: time });
    setIsActive(!isActive);
  }, [isPipWindow, isActive, time, mode, commitFocusTime, setIsActive]);

  const handleSelectNextAction = useCallback((selectedMode: Mode) => {
    if (isPipWindow) return;
    switchMode(selectedMode, true);
    setIsNextActionDialogOpen(false);
  }, [isPipWindow, switchMode]);

  const resetSession = useCallback(() => {
    if (isPipWindow) return;
    if (mode === 'pomodoro') commitFocusTime();
    workerRef.current?.postMessage({ command: 'pause' });
    setIsActive(false);
    setPomodoros(0);
    setMode('pomodoro');
    setTime(settings.pomodoro * 60);
  }, [isPipWindow, settings.pomodoro, mode, commitFocusTime, setIsActive, setPomodoros, setMode, setTime]);

  const resetStats = useCallback(() => {
    if (isPipWindow) return;
    setStats(initialStats);
    setPomodoros(0);
  }, [isPipWindow, setStats, setPomodoros]);

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, []);

  const value = { time, mode, isActive, pomodoros, stats, isNextActionDialogOpen, toggleTimer, switchMode, handleSelectNextAction, setIsNextActionDialogOpen, formatTime, resetSession, resetStats };

  return <PomodoroContext.Provider value={value}>{children}</PomodoroContext.Provider>;
}