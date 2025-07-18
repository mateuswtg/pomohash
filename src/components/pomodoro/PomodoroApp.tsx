import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TodoList, type TaskList } from './TodoList';
import type { Task } from './TaskItem';
import { SettingsDialog, PomodoroSettings } from './SettingsDialog';
import { Settings, HelpCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { EditableText } from '@/components/ui/EditableText';
import useLocalStorage from '@/hooks/useLocalStorage';
import { TaskListManager } from './TaskListManager';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { showError } from '@/utils/toast';
import { Link } from 'react-router-dom';
import { AnimatedDigit } from './AnimatedDigit';
import { PomodoroInfoDialog } from './PomodoroInfoDialog';
import { NextActionDialog } from './NextActionDialog';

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

export function PomodoroApp() {
  const { user } = useAuth();
  const [settings, setSettings] = useLocalStorage<PomodoroSettings>('pomodoro-settings', {
    pomodoro: 25,
    shortBreak: 5,
    longBreak: 15,
    cycleMode: 'auto',
    soundEnabled: true,
  });
  
  const [lists, setLists] = useLocalStorage<TaskList[]>('pomodoro-lists', []);
  const [activeListId, setActiveListId] = useLocalStorage<string | null>('pomodoro-active-list', null);

  // Local state for the timer
  const [mode, setMode] = useState<Mode>('pomodoro');
  const [time, setTime] = useState(settings.pomodoro * 60);
  const [isActive, setIsActive] = useState(false);
  const [pomodoros, setPomodoros] = useState(0);
  const [sessionTitle, setSessionTitle] = useState('Sessão');
  const [isNextActionDialogOpen, setIsNextActionDialogOpen] = useState(false);

  // Shared state for the timer
  const [sharedTimerState, setSharedTimerState] = useState<SharedTimerState | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const activeList = lists.find(l => l.id === activeListId);
  const isOwner = user && activeList && user.id === activeList.owner_id;
  const canControlSharedTimer = !!(user && activeList && (isOwner || activeList.members_can_control_timer));

  // Settings migration from old `autoStart` boolean
  useEffect(() => {
    if (settings && typeof (settings as any).autoStart !== 'undefined') {
      const newSettings = { ...settings };
      newSettings.cycleMode = (settings as any).autoStart ? 'auto' : 'single';
      delete (newSettings as any).autoStart;
      setSettings(newSettings);
    }
  }, [settings, setSettings]);

  const fetchLists = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase.rpc('get_my_lists_and_tasks');
    
    if (error) {
      showError(`Erro ao carregar listas: ${error.message}`);
      setLists([]);
    } else {
      const listsData = data as unknown as TaskList[];
      if (listsData && listsData.length > 0) {
        setLists(listsData);
        if (!activeListId || !listsData.some(list => list.id === activeListId)) {
          setActiveListId(listsData[0].id);
        }
      } else {
        const { data: newListData, error: createError } = await supabase
          .from('task_lists')
          .insert({ name: 'Minha Primeira Lista', owner_id: user.id })
          .select()
          .single();
        
        if (createError) {
          showError(`Erro ao criar lista padrão: ${createError.message}`);
        } else if (newListData) {
          const brandNewList: TaskList = { ...newListData, tasks: [] };
          setLists([brandNewList]);
          setActiveListId(brandNewList.id);
        }
      }
    }
  }, [user, activeListId, setLists, setActiveListId]);

  useEffect(() => {
    if (user) {
      fetchLists();
    } else {
      if (lists.length === 0 || !activeListId) {
        const localListId = crypto.randomUUID();
        const defaultLocalList: TaskList = { id: localListId, name: 'Minha Lista de Tarefas', owner_id: 'local', tasks: [] };
        setLists([defaultLocalList]);
        setActiveListId(localListId);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Real-time for lists and tasks
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel('realtime-all')
      .on('postgres_changes', { event: '*', schema: 'public' }, 
        (payload) => {
          if (['task_lists', 'tasks', 'list_members'].includes(payload.table)) {
            fetchLists();
          }
        }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user, fetchLists]);

  // Real-time for shared timer state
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

  const isSharedMode = !!(activeList?.shared_timer_enabled && sharedTimerState);
  
  const currentTime = isSharedMode ? sharedTimerState.time_remaining : time;
  const currentMode = isSharedMode ? sharedTimerState.mode : mode;
  const currentIsActive = isSharedMode ? sharedTimerState.is_active : isActive;
  const currentPomodoros = isSharedMode ? sharedTimerState.pomodoros_completed : pomodoros;

  // Sync local state from shared state
  useEffect(() => {
    if (isSharedMode) {
      setTime(sharedTimerState.time_remaining);
      setMode(sharedTimerState.mode);
      setIsActive(sharedTimerState.is_active);
      setPomodoros(sharedTimerState.pomodoros_completed);
    }
  }, [sharedTimerState, isSharedMode]);

  const getDuration = useCallback((currentMode: Mode) => {
    switch (currentMode) {
      case 'pomodoro': return settings.pomodoro * 60;
      case 'shortBreak': return settings.shortBreak * 60;
      case 'longBreak': return settings.longBreak * 60;
      default: return settings.pomodoro * 60;
    }
  }, [settings]);

  const switchMode = useCallback(async (newMode: Mode, autoStartNext = false) => {
    if (isSharedMode) {
      if (!canControlSharedTimer) return;
      setIsSyncing(true);
      await supabase.from('shared_timer_states').update({ mode: newMode, is_active: autoStartNext, time_remaining: getDuration(newMode) }).eq('list_id', activeList.id);
      setIsSyncing(false);
    } else {
      setMode(newMode);
      setIsActive(autoStartNext);
      setTime(getDuration(newMode));
    }
  }, [isSharedMode, canControlSharedTimer, getDuration, activeList]);

  // Main timer countdown loop
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (currentIsActive && time > 0) {
      interval = setInterval(() => setTime(prev => prev - 1), 1000);
    } else if (time <= 0 && currentIsActive) {
      if (settings.soundEnabled) {
        new Audio(NOTIFICATION_SOUND_URL).play().catch(e => console.error("Error playing sound:", e));
      }

      const handleTimerEnd = async () => {
        const newPomodoroCount = currentMode === 'pomodoro' ? currentPomodoros + 1 : currentPomodoros;
        const nextBreakMode = newPomodoroCount % 4 === 0 ? 'longBreak' : 'shortBreak';
        const nextMode = currentMode === 'pomodoro' ? nextBreakMode : 'pomodoro';

        if (isSharedMode) {
          if (!canControlSharedTimer) return;
          await supabase.from('shared_timer_states').update({
            is_active: settings.cycleMode === 'auto',
            mode: settings.cycleMode === 'auto' ? nextMode : currentMode,
            time_remaining: getDuration(settings.cycleMode === 'auto' ? nextMode : currentMode),
            pomodoros_completed: newPomodoroCount,
          }).eq('list_id', activeList.id);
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
  }, [time, currentIsActive, settings, isSharedMode, canControlSharedTimer, currentMode, currentPomodoros, pomodoros, mode, getDuration, switchMode, activeList]);

  useEffect(() => {
    document.title = `${formatTime(currentTime)} - ${currentMode === 'pomodoro' ? 'Foco' : 'Pausa'}`;
  }, [currentTime, currentMode]);

  const toggleTimer = async () => {
    if (isSyncing) return;
    if (isSharedMode) {
      if (!canControlSharedTimer) return showError("Você não tem permissão para controlar este timer.");
      setIsSyncing(true);
      await supabase.from('shared_timer_states').update({ is_active: !currentIsActive }).eq('list_id', activeList.id);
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

  const handleSaveSettings = (newSettings: PomodoroSettings) => setSettings(newSettings);
  const handleApplyRecommendedSettings = (recommended: Partial<PomodoroSettings>) => {
    setSettings(prev => ({ ...prev, ...recommended }));
  };
  const handleCreateList = async (listName: string) => { /* ... existing code ... */ };
  const handleDeleteList = async (listId: string) => { /* ... existing code ... */ };
  const handleAddTask = async (taskText: string) => { /* ... existing code ... */ };
  const handleToggleTask = async (taskId: string) => { /* ... existing code ... */ };
  const handleDeleteTask = async (taskId: string) => { /* ... existing code ... */ };
  const handleUpdateTask = async (taskId: string, updates: Partial<Task>) => { /* ... existing code ... */ };
  const handleRenameList = async (newName: string) => { /* ... existing code ... */ };

  const timeString = formatTime(currentTime);
  const controlsDisabled = isSharedMode && !canControlSharedTimer;

  return (
    <div className="relative z-20 w-full max-w-md mx-auto p-4">
      <Card className="bg-background/50 border-border/50 backdrop-blur-lg shadow-2xl">
        <CardContent className="flex flex-col items-center gap-6 p-6">
          <div className="w-full flex justify-end gap-2">
            <PomodoroInfoDialog onApplyRecommended={handleApplyRecommendedSettings}>
              <Button variant="ghost" size="icon">
                <HelpCircle className="h-5 w-5 text-muted-foreground hover:text-foreground transition-colors" />
              </Button>
            </PomodoroInfoDialog>
            <SettingsDialog settings={settings} onSave={handleSaveSettings}>
              <Button variant="ghost" size="icon"><Settings className="h-5 w-5 text-muted-foreground hover:text-foreground transition-colors" /></Button>
            </SettingsDialog>
          </div>
          
          <Tabs value={currentMode} onValueChange={(value) => switchMode(value as Mode)} className="w-full">
            <TabsList className="grid w-full grid-cols-3" style={{ pointerEvents: controlsDisabled ? 'none' : 'auto', opacity: controlsDisabled ? 0.7 : 1 }}>
              <TabsTrigger value="pomodoro">Pomodoro</TabsTrigger>
              <TabsTrigger value="shortBreak">Pausa Curta</TabsTrigger>
              <TabsTrigger value="longBreak">Pausa Longa</TabsTrigger>
            </TabsList>
          </Tabs>
          
          <div className="relative w-64 h-64 md:w-72 md:h-72 flex items-center justify-center">
            <motion.div key={currentMode} initial={{ opacity: 0 }} animate={{ opacity: 0.1, scale: 1 }} className={`absolute w-full h-full rounded-full bg-primary ${currentMode === 'shortBreak' ? 'bg-secondary' : ''} ${currentMode === 'longBreak' ? 'bg-accent' : ''}`} />
            <div className="absolute w-full h-full flex items-center justify-center text-7xl md:text-8xl font-bold tracking-tighter text-foreground tabular-nums">
              {timeString.split('').map((char, index) => char === ':' ? <span key={index}>:</span> : <AnimatedDigit key={index} digit={char} />)}
            </div>
          </div>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="w-full">
            <Button onClick={toggleTimer} disabled={controlsDisabled} className={`w-full text-2xl font-bold py-8 rounded-lg transition-all duration-300 ${currentIsActive ? 'bg-muted text-muted-foreground hover:bg-muted/80' : 'bg-primary text-primary-foreground hover:bg-primary/90'}`}>
              {currentIsActive ? 'PAUSAR' : 'INICIAR'}
            </Button>
          </motion.div>

          <div className="text-lg text-muted-foreground flex items-center gap-2">
            <EditableText initialValue={sessionTitle} onSave={setSessionTitle} className="text-lg text-muted-foreground" inputClassName="text-lg" />
            <span>#{currentPomodoros + 1}</span>
          </div>
          
          <div className="w-full space-y-4">
            <TaskListManager lists={lists} activeListId={activeListId} onSelectList={setActiveListId} onCreateList={handleCreateList} onDeleteList={handleDeleteList} pomodoroSettings={settings} onListSettingsChange={fetchLists} />
            {activeList ? (
              <TodoList list={activeList} onAddTask={handleAddTask} onToggleTask={handleToggleTask} onDeleteTask={handleDeleteTask} onUpdateTask={handleUpdateTask} onRenameList={handleRenameList} />
            ) : (
              <p className="text-center text-muted-foreground text-sm pt-4">{user ? 'Carregando listas...' : 'Crie uma lista ou selecione uma existente.'}</p>
            )}
            {!user && (
               <div className="text-center text-muted-foreground text-sm pt-6 border-t mt-4">
                <p className="mb-2">Gostando do app? <Link to="/login" className="underline text-primary">Faça login</Link> ou <Link to="/signup" className="underline text-primary">crie uma conta</Link> para salvar suas tarefas e acessá-las de qualquer lugar.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      <NextActionDialog 
        isOpen={isNextActionDialogOpen}
        onOpenChange={setIsNextActionDialogOpen}
        currentMode={currentMode}
        onSelectAction={handleSelectNextAction}
      />
    </div>
  );
}