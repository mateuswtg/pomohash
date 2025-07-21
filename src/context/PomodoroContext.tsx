import { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from 'react';
import { useSettings } from './SettingsContext';
import useLocalStorage from '@/hooks/useLocalStorage';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './AuthContext';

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
  isSynced: boolean;
  toggleTimer: () => void;
  switchMode: (newMode: Mode) => void;
  handleSelectNextAction: (selectedMode: Mode) => void;
  setIsNextActionDialogOpen: (isOpen: boolean) => void;
  formatTime: (seconds: number) => string;
  resetSession: () => void;
  resetStats: () => void;
  setSyncMode: (synced: boolean, listId?: string) => void;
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
  const { user } = useAuth();
  const [mode, setMode] = useState<Mode>('pomodoro');
  const [isActive, setIsActive] = useState(false);
  const [time, setTime] = useState(settings.pomodoro * 60);
  const [pomodoros, setPomodoros] = useState(0);
  const [isNextActionDialogOpen, setIsNextActionDialogOpen] = useState(false);
  const [stats, setStats] = useLocalStorage<PomodoroStats>('pomodoro-stats', initialStats);
  const [isSynced, setIsSynced] = useState(false);
  const [currentListId, setCurrentListId] = useState<string | null>(null);

  const workerRef = useRef<Worker | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const focusSessionStartTimeRef = useRef<number | null>(null);
  const syncIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastSyncTimeRef = useRef<number>(0);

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

  // Sincronização inteligente do timer compartilhado
  const syncWithSharedTimer = useCallback(async () => {
    if (!isSynced || !currentListId || !user) return;

    try {
      const { data, error } = await supabase
        .from('shared_timer_states')
        .select('*')
        .eq('list_id', currentListId)
        .single();

      if (error || !data) return;

      const timeDifference = Math.abs(time - data.time_remaining);
      const modeDifference = mode !== data.mode;
      const activeDifference = isActive !== data.is_active;

      // Só sincroniza se houver diferença significativa (>3 segundos) ou mudança de estado
      if (timeDifference > 3 || modeDifference || activeDifference) {
        setTime(data.time_remaining);
        setMode(data.mode as Mode);
        setIsActive(data.is_active);
        setPomodoros(data.pomodoros_completed);

        // Atualiza o worker se necessário
        if (workerRef.current) {
          if (data.is_active) {
            workerRef.current.postMessage({ command: 'start', value: data.time_remaining });
          } else {
            workerRef.current.postMessage({ command: 'pause' });
          }
        }

        lastSyncTimeRef.current = Date.now();
      }
    } catch (error) {
      console.error('Erro na sincronização:', error);
    }
  }, [isSynced, currentListId, user, time, mode, isActive]);

  const updateSharedTimer = useCallback(async () => {
    if (!isSynced || !currentListId || !user) return;

    try {
      await supabase
        .from('shared_timer_states')
        .update({
          mode,
          time_remaining: time,
          is_active: isActive,
          pomodoros_completed: pomodoros,
          updated_at: new Date().toISOString(),
        })
        .eq('list_id', currentListId);
    } catch (error) {
      console.error('Erro ao atualizar timer compartilhado:', error);
    }
  }, [isSynced, currentListId, user, mode, time, isActive, pomodoros]);

  // Configurar sincronização quando ativada
  useEffect(() => {
    if (isSynced && currentListId) {
      // Sincronização inicial
      syncWithSharedTimer();
      
      // Sincronização periódica (a cada 5 segundos)
      syncIntervalRef.current = setInterval(syncWithSharedTimer, 5000);
      
      return () => {
        if (syncIntervalRef.current) {
          clearInterval(syncIntervalRef.current);
        }
      };
    }
  }, [isSynced, currentListId, syncWithSharedTimer]);

  // Atualizar timer compartilhado quando há mudanças locais
  useEffect(() => {
    if (isSynced && Date.now() - lastSyncTimeRef.current > 1000) {
      updateSharedTimer();
    }
  }, [time, mode, isActive, pomodoros, updateSharedTimer, isSynced]);

  useEffect(() => { setTime(getDuration(mode)); }, [settings, mode, getDuration]);

  useEffect(() => {
    workerRef.current = new Worker(new URL('../workers/timer.worker.ts', import.meta.url), { type: 'module' });
    workerRef.current.onmessage = (e: MessageEvent) => {
      const { type: messageType, time: newTime } = e.data;
      if (messageType === 'tick') setTime(newTime);
      else if (messageType === 'finished') handleTimerFinish();
    };
    const handleTimerFinish = () => {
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
      if (settings.cycleMode === 'auto') switchMode(nextMode, true);
      else {
        setMode(nextMode);
        setTime(getDuration(nextMode));
        if (settings.cycleMode === 'confirm') setIsNextActionDialogOpen(true);
      }
    };
    return () => { workerRef.current?.terminate(); };
  }, [settings, mode, pomodoros, getDuration, incrementPomodoroCount, commitFocusTime]);

  const toggleTimer = useCallback(() => {
    if (!isActive && mode === 'pomodoro') {
      focusSessionStartTimeRef.current = Date.now();
    } else if (isActive && mode === 'pomodoro') {
      commitFocusTime();
    }
    workerRef.current?.postMessage({ command: isActive ? 'pause' : 'start', value: time });
    setIsActive(!isActive);
  }, [isActive, time, mode, commitFocusTime]);

  const switchMode = useCallback((newMode: Mode, autoStart = false) => {
    if (mode === 'pomodoro') commitFocusTime();
    
    workerRef.current?.postMessage({ command: 'pause' });
    setIsActive(autoStart);
    setMode(newMode);
    const newDuration = getDuration(newMode);
    setTime(newDuration);
    
    if (autoStart) {
      workerRef.current?.postMessage({ command: 'start', value: newDuration });
      if (newMode === 'pomodoro') {
        focusSessionStartTimeRef.current = Date.now();
      }
    }
  }, [getDuration, mode, commitFocusTime]);

  const handleSelectNextAction = useCallback((selectedMode: Mode) => {
    switchMode(selectedMode, true);
    setIsNextActionDialogOpen(false);
  }, [switchMode]);

  const resetSession = useCallback(() => {
    if (mode === 'pomodoro') commitFocusTime();
    workerRef.current?.postMessage({ command: 'pause' });
    setIsActive(false);
    setPomodoros(0);
    setMode('pomodoro');
    setTime(settings.pomodoro * 60);
  }, [settings.pomodoro, mode, commitFocusTime]);

  const resetStats = useCallback(() => {
    setStats(initialStats);
    setPomodoros(0);
  }, [setStats]);

  const setSyncMode = useCallback((synced: boolean, listId?: string) => {
    setIsSynced(synced);
    setCurrentListId(listId || null);
    
    if (syncIntervalRef.current) {
      clearInterval(syncIntervalRef.current);
      syncIntervalRef.current = null;
    }
  }, []);

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, []);

  const value = { 
    time, mode, isActive, pomodoros, stats, isNextActionDialogOpen, isSynced,
    toggleTimer, switchMode, handleSelectNextAction, setIsNextActionDialogOpen, 
    formatTime, resetSession, resetStats, setSyncMode 
  };

  return <PomodoroContext.Provider value={value}>{children}</PomodoroContext.Provider>;
}