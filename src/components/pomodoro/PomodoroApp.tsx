import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TodoList, type TaskList } from './TodoList';
import type { Task } from './TaskItem';
import { SettingsDialog, PomodoroSettings } from './SettingsDialog';
import { Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { EditableText } from '@/components/ui/EditableText';
import useLocalStorage from '@/hooks/useLocalStorage';
import { TaskListManager } from './TaskListManager';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { showError } from '@/utils/toast';
import { Link } from 'react-router-dom';

type Mode = 'pomodoro' | 'shortBreak' | 'longBreak';

const NOTIFICATION_SOUND_URL = 'https://cdn.freesound.org/previews/220/220170_4100837-lq.mp3';

export function PomodoroApp() {
  const { user } = useAuth();
  const [settings, setSettings] = useLocalStorage<PomodoroSettings>('pomodoro-settings', {
    pomodoro: 25,
    shortBreak: 5,
    longBreak: 15,
    autoStart: false,
    soundEnabled: true,
  });
  
  const [lists, setLists] = useLocalStorage<TaskList[]>('pomodoro-lists', []);
  const [activeListId, setActiveListId] = useLocalStorage<string | null>('pomodoro-active-list', null);

  const [mode, setMode] = useState<Mode>('pomodoro');
  const [time, setTime] = useState(settings.pomodoro * 60);
  const [isActive, setIsActive] = useState(false);
  const [pomodoros, setPomodoros] = useState(0);
  const [sessionTitle, setSessionTitle] = useState('Sessão');

  const activeList = lists.find(l => l.id === activeListId);

  const fetchLists = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase.rpc('get_my_lists_and_tasks');
    
    if (error) {
      showError(`Erro ao carregar listas: ${error.message}`);
      console.error(error);
      setLists([]);
    } else {
      const listsData = data as unknown as TaskList[];
      if (listsData && listsData.length > 0) {
        setLists(listsData);
        if (!activeListId || !listsData.some(list => list.id === activeListId)) {
          setActiveListId(listsData[0].id);
        }
      } else {
        // User has no lists, create the first one.
        const { data: newListData, error: createError } = await supabase
          .from('task_lists')
          .insert({ name: 'Minha Primeira Lista', owner_id: user.id })
          .select()
          .single();
        
        if (createError) {
          showError(`Erro ao criar lista padrão: ${createError.message}`);
          setLists([]);
        } else if (newListData) {
          // Set the state with the newly created list, which has no tasks yet.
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
      // Logic for logged-out user
      if (lists.length === 0 || !activeListId) {
        const localListId = crypto.randomUUID();
        const defaultLocalList: TaskList = {
          id: localListId,
          name: 'Minha Lista de Tarefas',
          owner_id: 'local',
          tasks: [],
        };
        setLists([defaultLocalList]);
        setActiveListId(localListId);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel('realtime-all')
      .on('postgres_changes', { event: '*', schema: 'public' }, 
        (payload) => {
          if ((payload.table === 'task_lists' || payload.table === 'tasks' || payload.table === 'list_members')) {
            fetchLists();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchLists]);

  const getDuration = useCallback((currentMode: Mode) => {
    switch (currentMode) {
      case 'pomodoro': return settings.pomodoro * 60;
      case 'shortBreak': return settings.shortBreak * 60;
      case 'longBreak': return settings.longBreak * 60;
      default: return settings.pomodoro * 60;
    }
  }, [settings]);

  const switchMode = useCallback((newMode: Mode, autoStartNext = false) => {
    setMode(newMode);
    setTime(getDuration(newMode));
    setIsActive(autoStartNext);
  }, [getDuration]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && time > 0) {
      interval = setInterval(() => setTime((prevTime) => prevTime - 1), 1000);
    } else if (time === 0 && isActive) {
      if (settings.soundEnabled) {
        const audio = new Audio(NOTIFICATION_SOUND_URL);
        audio.play().catch(e => console.error("Error playing sound:", e));
      }
      if (mode === 'pomodoro') {
        const newPomodoroCount = pomodoros + 1;
        setPomodoros(newPomodoroCount);
        const nextMode = newPomodoroCount % 4 === 0 ? 'longBreak' : 'shortBreak';
        switchMode(nextMode, settings.autoStart);
      } else {
        switchMode('pomodoro', settings.autoStart);
      }
    }
    return () => { if (interval) clearInterval(interval); };
  }, [isActive, time, mode, pomodoros, settings.autoStart, settings.soundEnabled, switchMode]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  useEffect(() => {
    document.title = `${formatTime(time)} - ${mode === 'pomodoro' ? 'Foco' : 'Pausa'}`;
  }, [time, mode]);

  const toggleTimer = () => setIsActive(!isActive);

  const handleSaveSettings = (newSettings: PomodoroSettings) => {
    setSettings(newSettings);
    if (!isActive) {
      setTime(getDuration(mode));
    }
  };

  const handleCreateList = async (listName: string) => {
    if (user) {
      const { data, error } = await supabase.from('task_lists').insert({ name: listName, owner_id: user.id }).select().single();
      if (error) showError(error.message);
      else if (data) {
        await fetchLists();
        setActiveListId(data.id);
      }
    } else {
      const newList: TaskList = { id: crypto.randomUUID(), name: listName, owner_id: 'local', tasks: [] };
      setLists([...lists, newList]);
      setActiveListId(newList.id);
    }
  };

  const handleDeleteList = async (listId: string) => {
    const originalLists = [...lists];
    const originalActiveListId = activeListId;

    const newLists = lists.filter(l => l.id !== listId);
    setLists(newLists);

    if (activeListId === listId) {
      const newActiveListId = newLists.length > 0 ? newLists[0].id : null;
      setActiveListId(newActiveListId);
    }

    if (user) {
      const { error } = await supabase.from('task_lists').delete().eq('id', listId);
      if (error) {
        showError(`Erro ao excluir lista: ${error.message}`);
        setLists(originalLists);
        setActiveListId(originalActiveListId);
      } else if (newLists.length === 0) {
        fetchLists();
      }
    } else if (newLists.length === 0) {
      const localListId = crypto.randomUUID();
      const defaultLocalList: TaskList = { id: localListId, name: 'Minha Lista de Tarefas', owner_id: 'local', tasks: [] };
      setLists([defaultLocalList]);
      setActiveListId(localListId);
    }
  };

  const handleAddTask = async (taskText: string) => {
    if (!activeListId) return;
    if (user) {
      const { data, error } = await supabase.from('tasks').insert({ list_id: activeListId, text: taskText }).select().single();
      if (error) {
        showError(`Erro ao adicionar tarefa: ${error.message}`);
      } else {
        const newTask = data as Task;
        const updatedLists = lists.map(list =>
          list.id === activeListId ? { ...list, tasks: [...(list.tasks || []), newTask] } : list
        );
        setLists(updatedLists);
      }
    } else {
      const newTask: Task = { id: crypto.randomUUID(), text: taskText, completed: false };
      const updatedLists = lists.map(list => 
        list.id === activeListId ? { ...list, tasks: [...list.tasks, newTask] } : list
      );
      setLists(updatedLists);
    }
  };

  const handleToggleTask = async (taskId: string) => {
    const originalLists = [...lists];
    const task = activeList?.tasks.find(t => t.id === taskId);
    if (!task) return;

    const updatedLists = lists.map(list => 
      list.id === activeListId 
        ? { ...list, tasks: list.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t) } 
        : list
    );
    setLists(updatedLists);

    if (user) {
      const { error } = await supabase.from('tasks').update({ completed: !task.completed }).eq('id', taskId);
      if (error) {
        showError(`Erro ao atualizar tarefa: ${error.message}`);
        setLists(originalLists);
      }
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    const originalLists = [...lists];
    const updatedLists = lists.map(list => 
      list.id === activeListId 
        ? { ...list, tasks: list.tasks.filter(t => t.id !== taskId) } 
        : list
    );
    setLists(updatedLists);

    if (user) {
      const { error } = await supabase.from('tasks').delete().eq('id', taskId);
      if (error) {
        showError(`Erro ao deletar tarefa: ${error.message}`);
        setLists(originalLists);
      }
    }
  };

  const handleUpdateTask = async (taskId: string, updates: Partial<Task>) => {
    const originalLists = [...lists];
    const updatedLists = lists.map(list => 
      list.id === activeListId 
        ? { ...list, tasks: list.tasks.map(t => t.id === taskId ? { ...t, ...updates } : t) } 
        : list
    );
    setLists(updatedLists);

    if (user) {
      const { error } = await supabase.from('tasks').update(updates).eq('id', taskId);
      if (error) {
        showError(`Erro ao atualizar tarefa: ${error.message}`);
        setLists(originalLists);
      }
    }
  };

  const handleRenameList = async (newName: string) => {
    if (!activeListId) return;
    const originalLists = [...lists];
    const updatedLists = lists.map(list => 
      list.id === activeListId ? { ...list, name: newName } : list
    );
    setLists(updatedLists);

    if (user) {
      const { error } = await supabase.from('task_lists').update({ name: newName }).eq('id', activeListId);
      if (error) {
        showError(`Erro ao renomear lista: ${error.message}`);
        setLists(originalLists);
      }
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-4 z-0">
      <Card className="bg-background/50 border-border/50 backdrop-blur-lg shadow-2xl">
        <CardContent className="flex flex-col items-center gap-6 p-6">
          <div className="w-full flex justify-end">
            <SettingsDialog settings={settings} onSave={handleSaveSettings}>
              <Button variant="ghost" size="icon">
                <Settings className="h-5 w-5 text-muted-foreground hover:text-foreground transition-colors" />
              </Button>
            </SettingsDialog>
          </div>
          
          <Tabs value={mode} onValueChange={(value) => switchMode(value as Mode)} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="pomodoro">Pomodoro</TabsTrigger>
              <TabsTrigger value="shortBreak">Pausa Curta</TabsTrigger>
              <TabsTrigger value="longBreak">Pausa Longa</TabsTrigger>
            </TabsList>
          </Tabs>
          
          <div className="relative w-64 h-64 md:w-72 md:h-72 flex items-center justify-center">
            <motion.div 
              key={mode}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.1, scale: 1 }}
              className={`absolute w-full h-full rounded-full bg-primary ${mode === 'shortBreak' ? 'bg-secondary' : ''} ${mode === 'longBreak' ? 'bg-accent' : ''}`}
            />
            <div className="absolute w-full h-full flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={time}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.3 }}
                  className="text-7xl md:text-8xl font-bold tracking-tighter text-foreground"
                >
                  {formatTime(time)}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="w-full">
            <Button 
              onClick={toggleTimer} 
              className={`w-full text-2xl font-bold py-8 rounded-lg transition-all duration-300 ${isActive ? 'bg-muted text-muted-foreground hover:bg-muted/80' : 'bg-primary text-primary-foreground hover:bg-primary/90'}`}
            >
              {isActive ? 'PAUSAR' : 'INICIAR'}
            </Button>
          </motion.div>

          <div className="text-lg text-muted-foreground flex items-center gap-2">
            <EditableText 
              initialValue={sessionTitle}
              onSave={setSessionTitle}
              className="text-lg text-muted-foreground"
              inputClassName="text-lg"
            />
            <span>#{pomodoros + 1}</span>
          </div>
          
          <div className="w-full space-y-4">
            <TaskListManager 
              lists={lists}
              activeListId={activeListId}
              onSelectList={setActiveListId}
              onCreateList={handleCreateList}
              onDeleteList={handleDeleteList}
            />
            {activeList ? (
              <TodoList 
                list={activeList}
                onAddTask={handleAddTask}
                onToggleTask={handleToggleTask}
                onDeleteTask={handleDeleteTask}
                onUpdateTask={handleUpdateTask}
                onRenameList={handleRenameList}
              />
            ) : (
              <p className="text-center text-muted-foreground text-sm pt-4">
                  {user ? 'Carregando listas...' : 'Crie uma lista ou selecione uma existente.'}
              </p>
            )}
            {!user && (
               <div className="text-center text-muted-foreground text-sm pt-6 border-t mt-4">
                <p className="mb-2">Gostando do app? <Link to="/login" className="underline text-primary">Faça login</Link> ou <Link to="/signup" className="underline text-primary">crie uma conta</Link> para salvar suas tarefas e acessá-las de qualquer lugar.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}