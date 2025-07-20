import { createContext, useContext, useState, useEffect, useCallback, ReactNode, useMemo } from 'react';
import useLocalStorage from '@/hooks/useLocalStorage';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './AuthContext';
import { showError, showSuccess } from '@/utils/toast';
import type { TaskList } from '@/components/pomodoro/TodoList';
import type { Task } from '@/components/pomodoro/TaskItem';
import { generateUUID } from '@/lib/utils';

interface TaskListContextType {
  lists: TaskList[];
  setLists: React.Dispatch<React.SetStateAction<TaskList[]>>;
  activeList: TaskList | null;
  activeListId: string | null;
  loading: boolean;
  setActiveListId: React.Dispatch<React.SetStateAction<string | null>>;
  fetchLists: () => Promise<void>;
  handleCreateList: (listName: string, listType: 'standard' | 'project') => Promise<void>;
  handleDeleteList: (listId: string) => Promise<void>;
  handleAddTask: (taskData: Partial<Task> & { text: string }) => Promise<void>;
  handleToggleTask: (taskId: string) => Promise<void>;
  handleDeleteTask: (taskId: string) => Promise<void>;
  handleUpdateTask: (taskId: string, updates: Partial<Task>) => Promise<void>;
  handleRenameList: (newName: string) => Promise<void>;
  handleArchiveCompleted: () => Promise<void>;
}

const TaskListContext = createContext<TaskListContextType | undefined>(undefined);

// Debounce utility
function useDebounce<T extends (...args: any[]) => any>(callback: T, delay: number): T {
  const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout>();

  const debouncedCallback = useCallback((...args: Parameters<T>) => {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }
    
    const newTimer = setTimeout(() => {
      callback(...args);
    }, delay);
    
    setDebounceTimer(newTimer);
  }, [callback, delay, debounceTimer]) as T;

  useEffect(() => {
    return () => {
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }
    };
  }, [debounceTimer]);

  return debouncedCallback;
}

export const TaskListProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [lists, setLists] = useLocalStorage<TaskList[]>('pomodoro-lists', []);
  const [activeListId, setActiveListId] = useLocalStorage<string | null>('pomodoro-active-list', null);
  const [loading, setLoading] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);

  // Memoização da lista ativa para evitar recálculos desnecessários
  const activeList = useMemo(() => 
    lists.find(l => l.id === activeListId) || null, 
    [lists, activeListId]
  );

  const fetchLists = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    
    // Só mostra loading se não há listas carregadas ainda
    if (lists.length === 0) {
      setLoading(true);
    }
    
    try {
      const { data, error } = await supabase.rpc('get_my_lists_and_tasks');
      
      if (error) {
        throw error;
      }
      
      const listsData = (data as unknown as TaskList[]) || [];
      setLists(listsData);
      
      if (listsData.length > 0 && !listsData.some(l => l.id === activeListId)) {
        setActiveListId(listsData[0].id);
      } else if (listsData.length === 0) {
        setActiveListId(null);
      }
    } catch (error: any) {
      console.error('Error fetching lists:', error);
      if (!hasInitialized) {
        showError(`Erro ao carregar listas: ${error.message}`);
      }
    } finally {
      setLoading(false);
      setHasInitialized(true);
    }
  }, [user, setLists, activeListId, setActiveListId, lists.length, hasInitialized]);

  // Debounced version para operações frequentes
  const debouncedFetchLists = useDebounce(fetchLists, 300);

  const handleCreateList = useCallback(async (listName: string, listType: 'standard' | 'project' = 'standard') => {
    if (user) {
      try {
        const { data, error } = await supabase
          .from('task_lists')
          .insert({ name: listName, owner_id: user.id, list_type: listType })
          .select()
          .single();
          
        if (error) throw error;
        
        if (data) {
          await fetchLists();
          setActiveListId(data.id);
          showSuccess(`Lista "${listName}" criada com sucesso!`);
        }
      } catch (error: any) {
        showError(error.message);
      }
    } else {
      const newList: TaskList = { 
        id: generateUUID(), 
        name: listName, 
        owner_id: 'local', 
        tasks: [], 
        list_type: listType, 
        stages: [] 
      };
      setLists(prev => [...prev, newList]);
      setActiveListId(newList.id);
      showSuccess(`Lista "${listName}" criada!`);
    }
  }, [user, fetchLists, setActiveListId, setLists]);

  // Otimização para operações locais
  const optimisticUpdate = useCallback((updater: (lists: TaskList[]) => TaskList[]) => {
    setLists(updater);
    if (user) {
      debouncedFetchLists();
    }
  }, [setLists, user, debouncedFetchLists]);

  const handleToggleTask = useCallback(async (taskId: string) => {
    if (!activeList) return;
    
    const task = activeList.tasks.find(t => t.id === taskId);
    if (!task) return;

    const newCompletedState = !task.completed;
    const updates: Partial<Task> = { completed: newCompletedState };

    // Atualização otimista
    optimisticUpdate(lists => 
      lists.map(list => 
        list.id === activeListId 
          ? { ...list, tasks: list.tasks.map(t => t.id === taskId ? { ...t, ...updates } : t) } 
          : list
      )
    );

    if (user) {
      try {
        const { error } = await supabase.from('tasks').update(updates).eq('id', taskId);
        if (error) throw error;
      } catch (error: any) {
        showError(`Erro ao atualizar tarefa: ${error.message}`);
        // Reverte a atualização otimista em caso de erro
        fetchLists();
      }
    }
  }, [activeList, activeListId, optimisticUpdate, user, fetchLists]);

  // Inicialização otimizada
  useEffect(() => {
    if (user && !hasInitialized) {
      fetchLists();
    } else if (!user) {
      if (lists.length === 0 || !activeListId) {
        const localListId = generateUUID();
        const defaultLocalList: TaskList = { 
          id: localListId, 
          name: 'Minha Lista de Tarefas', 
          owner_id: 'local', 
          tasks: [], 
          list_type: 'standard' 
        };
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
          const newActiveId = remainingLists.length > 0 ? remainingLists[0].id : null;
          setActiveListId(newActiveId);
        }
      } catch (error: any) {
        showError(`Erro ao excluir lista: ${error.message}`);
      }
    } else {
      const newLists = lists.filter(l => l.id !== listId);
      setLists(newLists);
      
      if (wasActive) {
        const newActiveId = newLists.length > 0 ? newLists[0].id : null;
        setActiveListId(newActiveId);
      }
      showSuccess(`Lista "${listToDelete.name}" excluída.`);
    }
  }, [lists, activeListId, user, fetchLists, setLists, setActiveListId]);

  const handleAddTask = useCallback(async (taskData: Partial<Task> & { text: string }) => {
    if (!activeListId) return;
    
    const newTask: Task = { 
      id: generateUUID(), 
      list_id: activeListId, 
      completed: false, 
      created_at: new Date().toISOString(), 
      ...taskData 
    };

    // Atualização otimista
    optimisticUpdate(lists => 
      lists.map(list => 
        list.id === activeListId ? { ...list, tasks: [...list.tasks, newTask] } : list
      )
    );

    if (user) {
      try {
        const { error } = await supabase.from('tasks').insert({ list_id: activeListId, ...taskData });
        if (error) throw error;
      } catch (error: any) {
        showError(`Erro ao adicionar tarefa: ${error.message}`);
        fetchLists(); // Reverte em caso de erro
      }
    }
  }, [activeListId, optimisticUpdate, user, fetchLists]);

  const handleDeleteTask = useCallback(async (taskId: string) => {
    // Atualização otimista
    optimisticUpdate(lists => 
      lists.map(list => 
        list.id === activeListId 
          ? { ...list, tasks: list.tasks.filter(t => t.id !== taskId) } 
          : list
      )
    );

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

  const handleUpdateTask = useCallback(async (taskId: string, updates: Partial<Task>) => {
    // Atualização otimista
    optimisticUpdate(lists => 
      lists.map(list => 
        list.id === activeListId 
          ? { ...list, tasks: list.tasks.map(t => t.id === taskId ? { ...t, ...updates } : t) } 
          : list
      )
    );

    if (user) {
      try {
        const { error } = await supabase.from('tasks').update(updates).eq('id', taskId);
        if (error) throw error;
      } catch (error: any) {
        showError(`Erro ao atualizar tarefa: ${error.message}`);
        fetchLists();
      }
    }
  }, [activeListId, optimisticUpdate, user, fetchLists]);

  const handleRenameList = useCallback(async (newName: string) => {
    if (!activeListId) return;
    
    // Atualização otimista
    optimisticUpdate(lists => 
      lists.map(list => 
        list.id === activeListId ? { ...list, name: newName } : list
      )
    );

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
      optimisticUpdate(lists => 
        lists.map(list => 
          list.id === activeListId 
            ? { ...list, tasks: list.tasks.filter(t => !t.completed) } 
            : list
        )
      );
      showSuccess('Tarefas concluídas foram removidas.');
    }
  }, [activeListId, user, optimisticUpdate, fetchLists]);

  // Listener para mudanças em tempo real - otimizado
  useEffect(() => {
    if (user && hasInitialized) {
      const channel = supabase.channel('public-db-changes')
        .on('postgres_changes', { event: '*', schema: 'public' }, () => {
          debouncedFetchLists();
        })
        .on('broadcast', { event: 'refetch-lists' }, () => fetchLists())
        .on('broadcast', { event: 'list-joined' }, (message) => {
          fetchLists();
          if (message.payload?.listId) {
            setActiveListId(message.payload.listId);
          }
        })
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user, hasInitialized, debouncedFetchLists, fetchLists, setActiveListId]);

  const value = useMemo(() => ({
    lists,
    setLists,
    activeList,
    activeListId,
    loading,
    setActiveListId,
    fetchLists,
    handleCreateList,
    handleDeleteList,
    handleAddTask,
    handleToggleTask,
    handleDeleteTask,
    handleUpdateTask,
    handleRenameList,
    handleArchiveCompleted,
  }), [
    lists,
    setLists,
    activeList,
    activeListId,
    loading,
    setActiveListId,
    fetchLists,
    handleCreateList,
    handleDeleteList,
    handleAddTask,
    handleToggleTask,
    handleDeleteTask,
    handleUpdateTask,
    handleRenameList,
    handleArchiveCompleted,
  ]);

  return (
    <TaskListContext.Provider value={value}>
      {children}
    </TaskListContext.Provider>
  );
};

export const useTaskList = () => {
  const context = useContext(TaskListContext);
  if (context === undefined) {
    throw new Error('useTaskList must be used within a TaskListProvider');
  }
  return context;
};