import { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from 'react';
import { useSettings } from './SettingsContext';
import { pushToDataLayer } from '@/lib/gtm';

const NOTIFICATION_SOUND_URL = 'https://cdn.freesound.org/previews/220/220170_4100837-lq.mp3';

type Mode = 'pomodoro' | 'shortBreak' | 'longBreak';

interface PomodoroContextType {
  time: number;
  mode: Mode;
  isActive: boolean;
  pomodoros: number;
  isNextActionDialogOpen: boolean;
  toggleTimer: () => void;
  switchMode: (newMode: Mode) => void;
  handleSelectNextAction: (selectedMode: Mode) => void;
  setIsNextActionDialogOpen: (isOpen: boolean) => void;
  formatTime: (seconds: number) => string;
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
  const [mode, setMode] = useState<Mode>('pomodoro');
  const [isActive, setIsActive] = useState(false);
  const [time, setTime] = useState(settings.pomodoro * 60);
  const [pomodoros, setPomodoros] = useState(0);
  const [isNextActionDialogOpen, setIsNextActionDialogOpen] = useState(false);

  const workerRef = useRef<Worker | null>(null);

  const getDuration = useCallback((m: Mode) => {
    return (settings[m] || settings.pomodoro) * 60;
  }, [settings]);

  useEffect(() => {
    setTime(getDuration(mode));
  }, [settings, mode, getDuration]);

  useEffect(() => {
    workerRef.current = new Worker(new URL('../workers/timer.worker.ts', import.meta.url), { type: 'module' });

    const handleTimerFinish = () => {
      setIsActive(false);
      if (settings.soundEnabled) new Audio(NOTIFICATION_SOUND_URL).play().catch(e => console.error("Error playing sound:", e));
      
      if (settings.browserNotificationsEnabled && Notification.permission === 'granted') {
        const notificationTitle = mode === 'pomodoro' ? 'Sessão de foco concluída!' : 'A pausa acabou!';
        const notificationBody = mode === 'pomodoro' ? "Hora de fazer uma pausa curta." : "Hora de voltar ao foco.";
        new Notification(notificationTitle, { body: notificationBody });
      }

      pushToDataLayer({
        event_name: 'timer_completed',
        timer_mode: mode,
        pomodoros_completed: pomodoros + (mode === 'pomodoro' ? 1 : 0),
      });

      const newPomodoroCount = mode === 'pomodoro' ? pomodoros + 1 : pomodoros;
      setPomodoros(newPomodoroCount);
      
      const nextBreakMode = newPomodoroCount > 0 && newPomodoroCount % 4 === 0 ? 'longBreak' : 'shortBreak';
      const nextMode = mode === 'pomodoro' ? nextBreakMode : 'pomodoro';

      if (settings.cycleMode === 'auto') {
        switchMode(nextMode, true);
      } else {
        setMode(nextMode);
        setTime(getDuration(nextMode));
        if (settings.cycleMode === 'confirm') {
          setIsNextActionDialogOpen(true);
        }
      }
    };

    workerRef.current.onmessage = (e: MessageEvent) => {
      const { type: messageType, time: newTime } = e.data;
      if (messageType === 'tick') {
        setTime(newTime);
      } else if (messageType === 'finished') {
        handleTimerFinish();
      }
    };

    return () => {
      workerRef.current?.terminate();
    };
  }, [settings, mode, pomodoros, getDuration]);

  const toggleTimer = () => {
    if (isActive) {
      workerRef.current?.postMessage({ command: 'pause' });
    } else {
      workerRef.current?.postMessage({ command: 'start', value: time });
    }
    setIsActive(!isActive);
    pushToDataLayer({
      event_name: 'timer_toggle',
      timer_mode: mode,
      timer_status: !isActive ? 'start' : 'pause',
    });
  };

  const switchMode = (newMode: Mode, autoStart = false) => {
    workerRef.current?.postMessage({ command: 'pause' });
    setIsActive(autoStart);
    setMode(newMode);
    const newDuration = getDuration(newMode);
    setTime(newDuration);
    
    if (autoStart) {
      workerRef.current?.postMessage({ command: 'start', value: newDuration });
    }
    pushToDataLayer({
      event_name: 'timer_switch_mode',
      timer_mode: newMode,
    });
  };

  const handleSelectNextAction = (selectedMode: Mode) => {
    switchMode(selectedMode, true);
    setIsNextActionDialogOpen(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const value = {
    time,
    mode,
    isActive,
    pomodoros,
    isNextActionDialogOpen,
    toggleTimer,
    switchMode,
    handleSelectNextAction,
    setIsNextActionDialogOpen,
    formatTime,
  };

  return (
    <PomodoroContext.Provider value={value}>
      {children}
    </PomodoroContext.Provider>
  );
}