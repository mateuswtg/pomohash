import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { PomodoroSettings } from '@/components/pomodoro/SettingsDialog';
import type { TaskList } from '@/components/pomodoro/TodoList';
import { showError } from '@/utils/toast';
import { useAuth } from '@/context/AuthContext';

type Mode = 'pomodoro' | 'shortBreak' | 'longBreak';

interface SharedTimerState {
  list_id: string;
  mode: Mode;
  time_remaining: number;
  is_active: boolean;
  pomodoros_completed: number;
  updated_at: string;
}

const NOTIFICATION_SOUND_URL = 'https://cdn.freesound.org/previews/220/220170_4100837-lq.mp3';

export function usePomodoroTimer(
  settings: PomodoroSettings,
  activeList: TaskList | null
) {
  const { user } = useAuth();
  
  // Local state
  const [mode, setMode] = useState<Mode>('pomodoro');
  const [time, setTime] = useState(settings.pomodoro * 60);
  const [isActive, setIsActive] = useState(false);
  const [pomodoros, setPomodoros] = useState(0);
  const [isNextActionDialogOpen, setIsNextActionDialogOpen] = useState(false);

  // Shared state
  const [sharedTimerState, setSharedTimerState] = useState<SharedTimerState | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const isOwner = user && activeList && user.id === activeList.owner_id;
  const canControlSharedTimer = !!(user && activeList && (isOwner || activeList.members_can_control_timer));
  const isSharedMode = !!(activeList?.shared_timer_enabled && sharedTimerState);

  const currentTime = isSharedMode ? sharedTimerState.time_remaining : time;
  const currentMode = isSharedMode ? sharedTimerState.mode : mode;
  const currentIsActive = isSharedMode ? sharedTimerState.is_active : isActive;
  const currentPomodoros = isSharedMode ? sharedTimerState.pomodoros_completed : pomodoros;
  const controlsDisabled = isSharedMode && !canControlSharedTimer;

  const getDuration = useCallback((m: Mode) => {
    switch (m) {
      case 'pomodoro': return settings.pomodoro * 60;
      case 'shortBreak': return settings.shortBreak * 60;
      case 'longBreak': return settings.longBreak * 60;
      default: return settings.pomodoro * 60;
    }
  }, [settings]);

  // Real-time subscription for shared timer
  useEffect(() => {
    if (!user || !activeList || !activeList.shared_timer_enabled) {
      setSharedTimerState(null);
      return;
    }

    const fetchInitialState = async () => {
      const { data } = await supabase.from('shared_timer_states').select('*').eq('list_id', activeList.id).single();
      if (data) setSharedTimerState(data);
    };
    fetchInitialState();

    const channel = supabase
      .channel(`shared-timer-${activeList.id}`)
      .on<SharedTimerState>('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'shared_timer_states', filter: `list_id=eq.${activeList.id}` },
        (payload) => setSharedTimerState(payload.new as SharedTimerState)
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user, activeList]);

  // Sync local state from shared state
  useEffect(() => {
    if (isSharedMode) {
      setTime(sharedTimerState.time_remaining);
      setMode(sharedTimerState.mode);
      setIsActive(sharedTimerState.is_active);
      setPomodoros(sharedTimerState.pomodoros_completed);
    }
  }, [sharedTimerState, isSharedMode]);

  const switchMode = useCallback(async (newMode: Mode, autoStartNext = false) => {
    if (isSharedMode) {
      if (!canControlSharedTimer) return;
      setIsSyncing(true);
      const { error } = await supabase.from('shared_timer_states').update({ mode: newMode, is_active: autoStartNext, time_remaining: getDuration(newMode) }).eq('list_id', activeList!.id);
      if (error) showError(`Erro ao mudar modo: ${error.message}`);
      setIsSyncing(false);
    } else {
      setMode(newMode);
      setIsActive(autoStartNext);
      setTime(getDuration(newMode));
    }
  }, [isSharedMode, canControlSharedTimer, getDuration, activeList, settings.pomodoro, settings.shortBreak, settings.longBreak]);

  // Main timer countdown loop
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (currentIsActive && currentTime > 0) {
      interval = setInterval(() => {
        if (isSharedMode) {
          // In shared mode, time is synced via subscription, not local countdown
        } else {
          setTime(prev => prev - 1);
        }
      }, 1000);
    } else if (currentTime <= 0 && currentIsActive) {
      if (settings.soundEnabled) {
        new Audio(NOTIFICATION_SOUND_URL).play().catch(e => console.error("Error playing sound:", e));
      }

      const handleTimerEnd = async () => {
        const newPomodoroCount = currentMode === 'pomodoro' ? currentPomodoros + 1 : currentPomodoros;
        const nextBreakMode = newPomodoroCount % 4 === 0 ? 'longBreak' : 'shortBreak';
        const nextMode = currentMode === 'pomodoro' ? nextBreakMode : 'pomodoro';

        if (isSharedMode) {
          if (!canControlSharedTimer) return;
          const { error } = await supabase.from('shared_timer_states').update({
            is_active: settings.cycleMode === 'auto',
            mode: settings.cycleMode === 'auto' ? nextMode : currentMode,
            time_remaining: getDuration(settings.cycleMode === 'auto' ? nextMode : currentMode),
            pomodoros_completed: newPomodoroCount,
          }).eq('list_id', activeList!.id);
          if (error) showError(`Erro ao atualizar timer: ${error.message}`);
          if (settings.cycleMode === 'confirm') setIsNextActionDialogOpen(true);
        } else {
          setPomodoros(newPomodoroCount);
          if (settings.cycleMode === 'auto') {
            switchMode(nextMode, true);
          } else if (settings.cycleMode === 'confirm') {
            setIsActive(false);
            setIsNextActionDialogOpen(true);
          } else { // 'single'
            setIsActive(false);
          }
        }
      };
      handleTimerEnd();
    }
    return () => { if (interval) clearInterval(interval); };
  }, [currentTime, currentIsActive, settings, isSharedMode, canControlSharedTimer, currentMode, currentPomodoros, pomodoros, mode, getDuration, switchMode, activeList]);

  // This effect is specifically for shared mode to decrement time visually
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isSharedMode && currentIsActive && currentTime > 0) {
      interval = setInterval(() => {
        setSharedTimerState(prev => prev ? { ...prev, time_remaining: prev.time_remaining - 1 } : null);
      }, 1000);
    }
    return () => { if (interval) clearInterval(interval); };
  }, [isSharedMode, currentIsActive, currentTime]);


  const toggleTimer = async () => {
    if (isSyncing) return;
    if (isSharedMode) {
      if (!canControlSharedTimer) return showError("Você não tem permissão para controlar este timer.");
      setIsSyncing(true);
      const { error } = await supabase.from('shared_timer_states').update({ is_active: !currentIsActive }).eq('list_id', activeList!.id);
      if (error) showError(`Erro ao ${!currentIsActive ? 'iniciar' : 'pausar'} timer: ${error.message}`);
      setIsSyncing(false);
    } else {
      setIsActive(!isActive);
    }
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

  return {
    currentTime,
    currentMode,
    currentIsActive,
    currentPomodoros,
    controlsDisabled,
    isNextActionDialogOpen,
    setIsNextActionDialogOpen,
    switchMode,
    toggleTimer,
    handleSelectNextAction,
    formatTime,
  };
}