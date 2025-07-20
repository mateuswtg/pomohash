import { createContext, useContext, useState, useEffect, useCallback, ReactNode, useMemo } from 'react';
import useLocalStorage from '@/hooks/useLocalStorage';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './AuthContext';
import { showError, showSuccess } from '@/utils/toast';
import type { TaskList } from '@/components/pomodoro/TodoList';
import type { Task } from '@/components/pomodoro/TaskItem';
import { generateUUID } from '@/lib/utils';
import { listTemplates } from '@/lib/templates';

interface TaskListContextType {
  lists: TaskList[];
  setLists: React.Dispatch<React.SetStateAction<TaskList[]>>;
  activeList: TaskList | null;
  activeListId: string | null;
  loading: boolean;
  setActiveListId: React.Dispatch<React.SetStateAction<string | null>>;
  fetchLists: () => Promise<void>;
  handleCreateList: (listName: string, templateId?: string) => Promise<void>;
  handleDeleteList: (listId: string) => Promise<void>;
  handleAddTask: (taskData: Partial<Task> & { text: string }) => Promise<void>;
  handleToggleTask: (taskId: string) => Promise<void>;
  handleDeleteTask: (taskId: string) => Promise<void>;
  handleArchiveTask: (taskId: string) => Promise<void>;
  handleUpdateTask: (taskId: string, updates: Partial<Task> & { assignee_ids?: string[] }) => Promise<void>;
  handleRenameList: (newName: string) => Promise<void>;
  handleArchiveCompleted: () => Promise<void>;
}

const TaskListContext = createContext<TaskListContextType | undefined>(undefined);

function useDebounce<T extends (...args: any[]) => any>(callback: T, delay: number): T {
  const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout>();
  const debouncedCallback = useCallback((...args: Parameters<T>) => {
    if (debounceTimer) clearTimeout(debounceTimer);
    const newTimer = setTimeout(() => callback(...args), delay);
    setDebounceTimer(newTimer);
  }, [callback, delay, debounceTimer]) as T;
  useEffect(() => () => { if (debounceTimer) clearTimeout(debounceTimer); }, [debounceTimer]);
  return debouncedCallback;
}

export const TaskListProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [lists, setLists] = useLocalStorage<TaskList[]>('pomodoro-lists', []);
  const [activeListId, setActiveListId] = useLocalStorage<string | null>('pomodoro-active-list', null);
  const [loading, setLoading] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);

  const activeList = useMemo(() => lists.find(l => l.id === activeListId) || null, [lists, activeListId]);

  const fetchLists = useCallback(async () => {
    if (!user) { setLoading(false); return; }
    if (lists.length === 0) setLoading(true);
    try {
      const { data, error } = await supabase.rpc('get_my_lists_and_tasks');
      if (error) throw error;
      const listsData = (data as unknown as TaskList[]) || [];
      setLists(listsData);
      if (listsData.length > 0 && !listsData.some(l => l.id === activeListId)) {
        setActiveListId(listsData[0].id);
      } else if (listsData.length === 0) {
        setActiveListId(null);
      }
    } catch (error: any) {
      if (!hasInitialized) showError(`Erro ao carregar listas: ${error.message}`);
    } finally {
      setLoading(false);
      setHasInitialized(true);
    }
  }, [user, setLists, activeListId, setActiveListId, lists.length, hasInitialized]);

  const debouncedFetchLists = useDebounce(fetchLists, 300);

  const handleCreateList = useCallback(async (listName: string, templateId?: string) => {
    const template = listTemplates.find(t => t.id === templateId);
    const initialTasks = template ? template.tasks.map(text => ({ text })) : [];

    if (user) {
      try {
        const { data: listData, error: listError } = await supabase
          .from('task_lists')
          .insert({ name: listName, owner_id: user.id, list_type: 'standard' })
          .select()
          .single();
        if (listError) throw listError;

        if (listData && initialTasks.length > 0) {
          const tasksToInsert = initialTasks.map(task => ({ ...task, list_id: listData.id }));
          const { error: tasksError } = await supabase.from('tasks').insert(tasksToInsert);
          if (tasksError) throw tasksError;
        }
        
        await fetchLists();
        setActiveListId(listData.id);
        showSuccess(`Lista "${listName}" criada com sucesso!`);
      } catch (error: any) {
        showError(error.message);
      }
    } else {
      const newListId = generateUUID();
      const newTasks = initialTasks.map(task => ({
        id: generateUUID(),
        list_id: newListId,
        text: task.text,
        completed: false,
      }));
      const newList: TaskList = { id: newListId, name: listName, owner_id: 'local', tasks: newTasks, list_type: 'standard' };
      setLists(prev => [...prev, newList]);
      setActiveListId(newList.id);
      showSuccess(`Lista "${listName}" criada!`);
    }
  }, [user, fetchLists, setActiveListId, setLists]);

  const optimisticUpdate = useCallback((updater: (lists: TaskList[]) => TaskList[]) => {
    setLists(updater);
    if (user) debouncedFetchLists();
  }, [setLists, user, debouncedFetchLists]);

  const handleToggleTask = useCallback(async (taskId: string) => {
    if (!activeList) return;
    const task = activeList.tasks.find(t => t.id === taskId);
    if (!task) return;
    const newCompletedState = !task.completed;
    const updates: Partial<Task> = { completed: newCompletedState };
    optimisticUpdate(lists => lists.map(list => list.id === activeListId ? { ...list, tasks: list.tasks.map(t => t.id === taskId ? { ...t, ...updates } : t) } : list));
    if (user) {
      try {
        const { error } = await supabase.from('tasks').update(updates).eq('id', taskId);
        if (error) throw error;
      } catch (error: any) {
        showError(`Erro ao atualizar tarefa: ${error.message}`);
        fetchLists();
      }
    }
  }, [activeList, activeListId, optimisticUpdate, user, fetchLists]);

  useEffect(() => {
    if (user && !hasInitialized) {
      fetchLists();
    } else if (!user) {
      if (lists.length === 0 || !activeListId) {
        const localListId = generateUUID();
        const defaultLocalList: TaskList = { id: localListId, name: 'Minha Lista de Tarefas', owner_id: 'local', tasks: [], list_type: 'standard' };
        setLists([defaultLocalList]);
        setActiveListId(localListId);
      }
      setHasInitialized(true);
      setLoading(false);
    }
  }, [user, hasInitialized, lists.length, activeListId, fetchLists, setLists, setActiveListId]);

  const handleDeleteList = useCallback(async (listId: string) => {
    const listToDelete = lists.find(l => l.id === listId);
    if (!listToDelete) return;
    const wasActive = activeListId === listId;
    if (user) {
      try {
        const { error } = await supabase.from('task_lists').delete().eq('id', listId);
        if (error) throw error;
        showSuccess(`Lista "${listToDelete.name}" excluída.`);
        await fetchLists();
        if (wasActive) {
          const remainingLists = lists.filter(l => l.id !== listId);
          setActiveListId(remainingLists.length > 0 ? remainingLists[0].id : null);
        }
      } catch (error: any) {
        showError(`Erro ao excluir lista: ${error.message}`);
      }
    } else {
      const newLists = lists.filter(l => l.id !== listId);
      setLists(newLists);
      if (wasActive) setActiveListId(newLists.length > 0 ? newLists[0].id : null);
      showSuccess(`Lista "${listToDelete.name}" excluída.`);
    }
  }, [lists, activeListId, user, fetchLists, setLists, setActiveListId]);

  const handleAddTask = useCallback(async (taskData: Partial<Task> & { text: string }) => {
    if (!activeListId) return;
    const newTask: Task = { id: generateUUID(), list_id: activeListId, completed: false, created_at: new Date().toISOString(), ...taskData };
    optimisticUpdate(lists => lists.map(list => list.id === activeListId ? { ...list, tasks: [...list.tasks, newTask] } : list));
    if (user) {
      try {
        const { error } = await supabase.from('tasks').insert({ list_id: activeListId, ...taskData });
        if (error) throw error;
      } catch (error: any) {
        showError(`Erro ao adicionar tarefa: ${error.message}`);
        fetchLists();
      }
    }
  }, [activeListId, optimisticUpdate, user, fetchLists]);

  const handleDeleteTask = useCallback(async (taskId: string) => {
    optimisticUpdate(lists => lists.map(list => list.id === activeListId ? { ...list, tasks: list.tasks.filter(t => t.id !== taskId) } : list));
    if (user) {
      try {
        const { error } = await supabase.from('tasks').delete().eq('id', taskId);
        if (error) throw error;
      } catch (error: any) {
        showError(`Erro ao deletar tarefa: ${error.message}`);
        fetchLists();
      }
    }
  }, [activeListId, optimisticUpdate, user, fetchLists]);

  const handleArchiveTask = useCallback(async (taskId: string) => {
    optimisticUpdate(lists => lists.map(list => list.id === activeListId ? { ...list, tasks: list.tasks.filter(t => t.id !== taskId) } : list));
    if (user) {
      try {
        const { error } = await supabase.from('tasks').update({ archived: true }).eq('id', taskId);
        if (error) throw error;
        showSuccess('Tarefa arquivada.');
      } catch (error: any) {
        showError(`Erro ao arquivar tarefa: ${error.message}`);
        fetchLists();
      }
    }
  }, [activeListId, optimisticUpdate, user, fetchLists]);

  const handleUpdateTask = useCallback(async (taskId: string, updates: Partial<Task> & { assignee_ids?: string[] }) => {
    const { assignee_ids, ...taskUpdatesFromForm } = updates;

    if (Object.keys(taskUpdatesFromForm).length > 0) {
      optimisticUpdate(lists =>
        lists.map(list =>
          list.id === activeListId
            ? {
                ...list,
                tasks: list.tasks.map(t =>
                  t.id === taskId ? { ...t, ...taskUpdatesFromForm } : t
                ),
              }
            : list
        )
      );
    }

    if (user) {
      const dbUpdates = { ...taskUpdatesFromForm };
      if (dbUpdates.priority === 'none') {
        dbUpdates.priority = null;
      }

      try {
        if (Object.keys(dbUpdates).length > 0) {
          const { error } = await supabase.from('tasks').update(dbUpdates).eq('id', taskId);
          if (error) throw error;
        }
        if (assignee_ids !== undefined) {
          const { error: deleteError } = await supabase.from('task_assignees').delete().eq('task_id', taskId);
          if (deleteError) throw deleteError;

          if (assignee_ids.length > 0) {
            const newAssignees = assignee_ids.map(userId => ({ task_id: taskId, user_id: userId }));
            const { error: insertError } = await supabase.from('task_assignees').insert(newAssignees);
            if (insertError) throw insertError;
          }
          fetchLists();
        }
      } catch (error: any) {
        showError(`Erro ao atualizar tarefa: ${error.message}`);
        fetchLists();
      }
    }
  }, [activeListId, optimisticUpdate, user, fetchLists]);

  const handleRenameList = useCallback(async (newName: string) => {
    if (!activeListId) return;
    optimisticUpdate(lists => lists.map(list => list.id === activeListId ? { ...list, name: newName } : list));
    if (user) {
      try {
        const { error } = await supabase.from('task_lists').update({ name: newName }).eq('id', activeListId);
        if (error) throw error;
      } catch (error: any) {
        showError(`Erro ao renomear lista: ${error.message}`);
        fetchLists();
      }
    }
  }, [activeListId, optimisticUpdate, user, fetchLists]);

  const handleArchiveCompleted = useCallback(async () => {
    if (!activeListId) return;
    if (user) {
      try {
        const { error } = await supabase.rpc('archive_completed_tasks', { p_list_id: activeListId });
        if (error) throw error;
        showSuccess('Tarefas concluídas foram arquivadas.');
        fetchLists();
      } catch (error: any) {
        showError(`Erro ao arquivar tarefas: ${error.message}`);
      }
    } else {
      optimisticUpdate(lists => lists.map(list => list.id === activeListId ? { ...list, tasks: list.tasks.filter(t => !t.completed) } : list));
      showSuccess('Tarefas concluídas foram removidas.');
    }
  }, [activeListId, user, optimisticUpdate, fetchLists]);

  useEffect(() => {
    if (user && hasInitialized) {
      const channel = supabase.channel('realtime-changes')
        .on('postgres_changes', { 
          event: '*', 
          schema: 'public', 
          table: 'tasks' 
        }, () => {
          console.log('Task change detected, refreshing...');
          fetchLists();
        })
        .on('postgres_changes', { 
          event: '*', 
          schema: 'public', 
          table: 'task_lists' 
        }, () => {
          console.log('List change detected, refreshing...');
          fetchLists();
        })
        .on('postgres_changes', { 
          event: '*', 
          schema: 'public', 
          table: 'list_members' 
        }, () => {
          console.log('Member change detected, refreshing...');
          fetchLists();
        })
        .on('postgres_changes', { 
          event: '*', 
          schema: 'public', 
          table: 'list_invitations' 
        }, () => {
          console.log('Invitation change detected, refreshing...');
          fetchLists();
        })
        .on('broadcast', { event: 'refetch-lists' }, () => {
          console.log('Broadcast refetch received, refreshing...');
          fetchLists();
        })
        .on('broadcast', { event: 'list-joined' }, (message) => {
          console.log('List joined broadcast received, refreshing...');
          fetchLists();
          if (message.payload?.listId) setActiveListId(message.payload.listId);
        })
        .subscribe();
      
      return () => { 
        console.log('Cleaning up realtime subscription');
        supabase.removeChannel(channel); 
      };
    }
  }, [user, hasInitialized, fetchLists, setActiveListId]);

  const value = useMemo(() => ({
    lists, setLists, activeList, activeListId, loading, setActiveListId, fetchLists,
    handleCreateList, handleDeleteList, handleAddTask, handleToggleTask, handleDeleteTask,
    handleArchiveTask, handleUpdateTask, handleRenameList, handleArchiveCompleted,
  }), [
    lists, setLists, activeList, activeListId, loading, setActiveListId, fetchLists,
    handleCreateList, handleDeleteList, handleAddTask, handleToggleTask, handleDeleteTask,
    handleArchiveTask, handleUpdateTask, handleRenameList, handleArchiveCompleted,
  ]);

  return (
    <TaskListContext.Provider value={value}>
      {children}
    </TaskListContext.Provider>
  );
};

export const useTaskList = () => {
  const context = useContext(TaskListContext);
  if (context === undefined) throw new Error('useTaskList must be used within a TaskListProvider');
  return context;
};