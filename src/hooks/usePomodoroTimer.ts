import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { PomodoroSettings } from '@/components/pomodoro/SettingsDialog';
import type { TaskList, Task } from '@/components/pomodoro/TodoList';
import { showError } from '@/utils/toast';
import { useAuth } from '@/context/AuthContext';
import { pushToDataLayer } from '@/lib/gtm';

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
  syncPreference: SyncPreference,
  activeTask: Task | null
) {
  const { user } = useAuth();
  
  const [time, setTime] = useState(settings.pomodoro * 60);
  const [mode, setMode] = useState<Mode>('pomodoro');
  const [isActive, setIsActive] = useState(false);
  const [pomodoros, setPomodoros] = useState(0);
  
  const [isNextActionDialogOpen, setIsNextActionDialogOpen] = useState(false);
  const syncIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const isOwner = user && activeList && user.id === activeList.owner_id;
  const isEffectivelyShared = activeList?.shared_timer_enabled && (isOwner || syncPreference === 'synced');
  const canControlSharedTimer = !!(user && activeList && (isOwner || activeList.members_can_control_timer));
  const controlsDisabled = isEffectivelyShared && !canControlSharedTimer;

  const getDuration = useCallback((m: Mode) => {
    switch (m) {
      case 'pomodoro': return settings.pomodoro * 60;
      case 'shortBreak': return settings.shortBreak * 60;
      case 'longBreak': return settings.longBreak * 60;
      default: return settings.pomodoro * 60;
    }
  }, [settings]);

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, []);

  useEffect(() => {
    const modeText = mode === 'pomodoro' ? 'Foco' : 'Pausa';
    const taskText = activeTask && mode === 'pomodoro' ? `${activeTask.text} - ` : '';
    document.title = `${formatTime(time)} - ${taskText}${modeText}`;
  }, [time, mode, activeTask, formatTime]);

  // Effect to subscribe to and sync FROM the database
  useEffect(() => {
    if (!isEffectivelyShared || !activeList) {
      setIsActive(false);
      setMode('pomodoro');
      setTime(getDuration('pomodoro'));
      setPomodoros(0);
      return;
    }

    const channel = supabase.channel(`shared-timer-${activeList.id}`);

    const handleIncomingUpdate = (payload: { new: SharedTimerState }) => {
      const serverState = payload.new;
      setMode(serverState.mode);
      setIsActive(serverState.is_active);
      setPomodoros(serverState.pomodoros_completed);

      if (!serverState.is_active || Math.abs(time - serverState.time_remaining) > 5) {
        setTime(serverState.time_remaining);
      }
    };

    const fetchAndSubscribe = async () => {
      const { data } = await supabase.from('shared_timer_states').select('*').eq('list_id', activeList.id).single();
      if (data) handleIncomingUpdate({ new: data });

      channel
        .on<SharedTimerState>('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'shared_timer_states', filter: `list_id=eq.${activeList.id}` }, handleIncomingUpdate)
        .subscribe();
    };

    fetchAndSubscribe();

    return () => { supabase.removeChannel(channel); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEffectivelyShared, activeList, getDuration]);

  // The main local countdown effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && time > 0) {
      interval = setInterval(() => setTime(t => t - 1), 1000);
    } else if (isActive && time <= 0) {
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
      const nextBreakMode = newPomodoroCount > 0 && newPomodoroCount % 4 === 0 ? 'longBreak' : 'shortBreak';
      const nextMode = mode === 'pomodoro' ? nextBreakMode : 'pomodoro';

      if (isEffectivelyShared) {
        if (canControlSharedTimer) {
          const autoStart = settings.cycleMode === 'auto';
          supabase.from('shared_timer_states').update({
            is_active: autoStart,
            mode: autoStart ? nextMode : mode,
            time_remaining: getDuration(autoStart ? nextMode : mode),
            pomodoros_completed: newPomodoroCount,
          }).eq('list_id', activeList!.id).then(({ error }) => {
            if (error) showError(`Erro ao atualizar timer: ${error.message}`);
            if (settings.cycleMode === 'confirm') setIsNextActionDialogOpen(true);
          });
        }
      } else {
        setPomodoros(newPomodoroCount);
        if (settings.cycleMode === 'auto') {
          setMode(nextMode);
          setTime(getDuration(nextMode));
          setIsActive(true);
        } else {
          setIsActive(false);
          if (settings.cycleMode === 'confirm') setIsNextActionDialogOpen(true);
        }
      }
    }
    return () => { if (interval) clearInterval(interval); };
  }, [isActive, time, mode, pomodoros, settings, isEffectivelyShared, canControlSharedTimer, activeList, getDuration]);

  // Effect for the CONTROLLER to sync local state TO the database
  useEffect(() => {
    if (syncIntervalRef.current) clearInterval(syncIntervalRef.current);
    if (isEffectivelyShared && isActive && canControlSharedTimer) {
      syncIntervalRef.current = setInterval(() => {
        supabase.from('shared_timer_states').update({ time_remaining: time }).eq('list_id', activeList!.id).then(({ error }) => {
          if (error) console.error('Timer sync failed:', error);
        });
      }, 5000);
    }
    return () => { if (syncIntervalRef.current) clearInterval(syncIntervalRef.current); };
  }, [isEffectivelyShared, isActive, canControlSharedTimer, activeList, time]);

  const updateSharedState = async (updates: Partial<SharedTimerState>) => {
    if (!isEffectivelyShared || !canControlSharedTimer || !activeList) return;
    const { error } = await supabase.from('shared_timer_states').update(updates).eq('list_id', activeList.id);
    if (error) {
      showError(`Erro ao sincronizar timer: ${error.message}`);
      // Re-fetch to revert optimistic update
      const { data } = await supabase.from('shared_timer_states').select('*').eq('list_id', activeList.id).single();
      if (data) {
        setMode(data.mode);
        setIsActive(data.is_active);
        setTime(data.time_remaining);
      }
    }
  };

  const toggleTimer = () => {
    pushToDataLayer({
      event_name: 'timer_toggle',
      timer_mode: mode,
      timer_status: !isActive ? 'start' : 'pause',
    });
    if (isEffectivelyShared) {
      if (!canControlSharedTimer) return showError("Você não tem permissão para controlar este timer.");
      // Optimistic update
      setIsActive(!isActive);
      updateSharedState({ is_active: !isActive, time_remaining: time });
    } else {
      setIsActive(!isActive);
    }
  };

  const switchMode = (newMode: Mode) => {
    pushToDataLayer({
      event_name: 'timer_switch_mode',
      timer_mode: newMode,
    });
    if (isEffectivelyShared) {
      if (!canControlSharedTimer) return;
      // Optimistic update
      setIsActive(false);
      setMode(newMode);
      setTime(getDuration(newMode));
      updateSharedState({ mode: newMode, time_remaining: getDuration(newMode), is_active: false });
    } else {
      setIsActive(false);
      setMode(newMode);
      setTime(getDuration(newMode));
    }
  };

  const handleSelectNextAction = (selectedMode: Mode) => {
    pushToDataLayer({
      event_name: 'timer_next_action',
      timer_mode: selectedMode,
    });
    if (isEffectivelyShared) {
      if (!canControlSharedTimer) return;
      // Optimistic update
      setIsActive(true);
      setMode(selectedMode);
      setTime(getDuration(selectedMode));
      updateSharedState({ mode: selectedMode, time_remaining: getDuration(selectedMode), is_active: true });
    } else {
      setIsActive(true);
      setMode(selectedMode);
      setTime(getDuration(selectedMode));
    }
    setIsNextActionDialogOpen(false);
  };

  return {
    currentTime: time,
    currentMode: mode,
    currentIsActive: isActive,
    currentPomodoros: pomodoros,
    controlsDisabled,
    isNextActionDialogOpen,
    setIsNextActionDialogOpen,
    switchMode,
    toggleTimer,
    handleSelectNextAction,
    formatTime,
  };
}