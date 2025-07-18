import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { PomodoroSettings } from '@/components/pomodoro/SettingsDialog';
import type { TaskList } from '@/components/pomodoro/TodoList';
import { showError } from '@/utils/toast';
import { useAuth } from '@/context/AuthContext';

type Mode = 'pomodoro' | 'shortBreak' | 'longBreak';
type SyncPreference = 'synced' | 'local';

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
  activeList: TaskList | null,
  syncPreference: SyncPreference
) {
  const { user } = useAuth();
  
  const [mode, setMode] = useState<Mode>('pomodoro');
  const [time, setTime] = useState(settings.pomodoro * 60);
  const [isActive, setIsActive] = useState(false);
  const [pomodoros, setPomodoros] = useState(0);
  const [isNextActionDialogOpen, setIsNextActionDialogOpen] = useState(false);

  const [sharedTimerState, setSharedTimerState] = useState<SharedTimerState | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  
  const syncIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const isOwner = user && activeList && user.id === activeList.owner_id;
  
  const isEffectivelyShared = activeList?.shared_timer_enabled && (isOwner || syncPreference === 'synced');
  const isSharedMode = !!(isEffectivelyShared && sharedTimerState);

  const canControlSharedTimer = !!(user && activeList && (isOwner || activeList.members_can_control_timer));
  const controlsDisabled = isSharedMode && !canControlSharedTimer;

  const currentTime = isSharedMode ? sharedTimerState.time_remaining : time;
  const currentMode = isSharedMode ? sharedTimerState.mode : mode;
  const currentIsActive = isSharedMode ? sharedTimerState.is_active : isActive;
  const currentPomodoros = isSharedMode ? sharedTimerState.pomodoros_completed : pomodoros;

  const getDuration = useCallback((m: Mode) => {
    switch (m) {
      case 'pomodoro': return settings.pomodoro * 60;
      case 'shortBreak': return settings.shortBreak * 60;
      case 'longBreak': return settings.longBreak * 60;
      default: return settings.pomodoro * 60;
    }
  }, [settings]);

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

  useEffect(() => {
    if (isSharedMode) {
      setTime(sharedTimerState.time_remaining);
      setMode(sharedTimerState.mode);
      setIsActive(sharedTimerState.is_active);
      setPomodoros(sharedTimerState.pomodoros_completed);
    } else {
      // When switching from shared to local, reset to a clean state
      setMode('pomodoro');
      setTime(getDuration('pomodoro'));
      setIsActive(false);
    }
  }, [isSharedMode, sharedTimerState, getDuration]);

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
  }, [isSharedMode, canControlSharedTimer, getDuration, activeList]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (currentIsActive && currentTime > 0) {
      interval = setInterval(() => {
        if (!isSharedMode) {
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
          } else {
            setIsActive(false);
          }
        }
      };
      handleTimerEnd();
    }
    return () => { if (interval) clearInterval(interval); };
  }, [currentTime, currentIsActive, settings, isSharedMode, canControlSharedTimer, currentMode, currentPomodoros, getDuration, switchMode, activeList]);

  useEffect(() => {
    if (syncIntervalRef.current) {
      clearInterval(syncIntervalRef.current);
      syncIntervalRef.current = null;
    }

    if (isSharedMode && currentIsActive && canControlSharedTimer) {
      syncIntervalRef.current = setInterval(async () => {
        const { error } = await supabase
          .from('shared_timer_states')
          .update({ time_remaining: Math.max(0, currentTime - 5) })
          .eq('list_id', activeList!.id);
        if (error) {
          console.error('Timer sync failed:', error);
        }
      }, 5000);
    }

    return () => {
      if (syncIntervalRef.current) {
        clearInterval(syncIntervalRef.current);
      }
    };
  }, [isSharedMode, currentIsActive, canControlSharedTimer, activeList, currentTime]);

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