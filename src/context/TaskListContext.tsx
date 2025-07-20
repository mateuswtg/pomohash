import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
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

export const TaskListProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [lists, setLists] = useLocalStorage<TaskList[]>('pomodoro-lists', []);
  const [activeListId, setActiveListId] = useLocalStorage<string | null>('pomodoro-active-list', null);
  const [loading, setLoading] = useState(true);

  const activeList = lists.find(l => l.id === activeListId) || null;

  const fetchLists = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.rpc('get_my_lists_and_tasks');
    
    if (error) {
      showError(`Erro ao carregar listas: ${error.message}`);
      setLists([]);
    } else {
      const listsData = (data as unknown as TaskList[]) || [];
      setLists(listsData);
      if (listsData.length > 0 && !listsData.some(l => l.id === activeListId)) {
        setActiveListId(listsData[0].id);
      } else if (listsData.length === 0) {
        setActiveListId(null);
      }
    }
    setLoading(false);
  }, [user, setLists, activeListId, setActiveListId]);

  const handleCreateList = async (listName: string, listType: 'standard' | 'project' = 'standard') => {
    if (user) {
      const { data, error } = await supabase.from('task_lists').insert({ name: listName, owner_id: user.id, list_type: listType }).select().single();
      if (error) {
        showError(error.message);
      } else if (data) {
        await fetchLists();
        setActiveListId(data.id);
      }
    } else {
      const newList: TaskList = { id: generateUUID(), name: listName, owner_id: 'local', tasks: [], list_type: listType, stages: [] };
      setLists([...lists, newList]);
      setActiveListId(newList.id);
    }
  };

  useEffect(() => {
    if (user) {
      fetchLists();
    } else {
      if (lists.length === 0 || !activeListId) {
        const localListId = generateUUID();
        const defaultLocalList: TaskList = { id: localListId, name: 'Minha Lista de Tarefas', owner_id: 'local', tasks: [], list_type: 'standard' };
        setLists([defaultLocalList]);
        setActiveListId(localListId);
      }
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      const channel = supabase.channel('public-db-changes')
        .on('postgres_changes', { event: '*', schema: 'public' }, () => {
          fetchLists();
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
  }, [user, fetchLists, setActiveListId]);

  const handleDeleteList = async (listId: string) => {
    const listToDelete = lists.find(l => l.id === listId);
    if (!listToDelete) return;

    const wasActive = activeListId === listId;
    const newLists = lists.filter(l => l.id !== listId);

    if (user) {
      const { error } = await supabase.from('task_lists').delete().eq('id', listId);
      if (error) {
        showError(`Erro ao excluir lista: ${error.message}`);
      } else {
        showSuccess(`Lista "${listToDelete.name}" excluída.`);
        if (wasActive) {
          const newActiveId = newLists.length > 0 ? newLists[0].id : null;
          setActiveListId(newActiveId);
        }
        fetchLists();
      }
    } else {
      setLists(newLists);
      if (wasActive) {
        const newActiveId = newLists.length > 0 ? newLists[0].id : null;
        setActiveListId(newActiveId);
      }
      showSuccess(`Lista "${listToDelete.name}" excluída.`);
    }
  };

  const handleAddTask = async (taskData: Partial<Task> & { text: string }) => {
    if (!activeListId) return;
    if (user) {
      const { error } = await supabase.from('tasks').insert({ list_id: activeListId, ...taskData });
      if (error) showError(`Erro ao adicionar tarefa: ${error.message}`);
      else fetchLists();
    } else {
      const newTask: Task = { id: generateUUID(), list_id: activeListId, completed: false, created_at: new Date().toISOString(), ...taskData };
      const updatedLists = lists.map(list => 
        list.id === activeListId ? { ...list, tasks: [...list.tasks, newTask] } : list
      );
      setLists(updatedLists);
    }
  };

  const handleToggleTask = async (taskId: string) => {
    if (!activeList) return;
    const task = activeList.tasks.find(t => t.id === taskId);
    if (!task) return;

    const newCompletedState = !task.completed;
    const updates: Partial<Task> = { completed: newCompletedState };

    if (user && activeList.list_type === 'project' && activeList.stages && activeList.stages.length > 0) {
      if (newCompletedState) {
        const completedStage = activeList.stages.find(s => s.name === 'Concluído');
        if (completedStage) {
          updates.stage_id = completedStage.id;
        }
      } else {
        const firstStage = activeList.stages.reduce((prev, curr) => (prev.position < curr.position ? prev : curr));
        if (firstStage) {
          updates.stage_id = firstStage.id;
        }
      }
    }

    if (user) {
      const { error } = await supabase.from('tasks').update(updates).eq('id', taskId);
      if (error) showError(`Erro ao atualizar tarefa: ${error.message}`);
      else fetchLists();
    } else {
      const updatedLists = lists.map(list => 
        list.id === activeListId 
          ? { ...list, tasks: list.tasks.map(t => t.id === taskId ? { ...t, ...updates } : t) } 
          : list
      );
      setLists(updatedLists);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (user) {
      const { error } = await supabase.from('tasks').delete().eq('id', taskId);
      if (error) showError(`Erro ao deletar tarefa: ${error.message}`);
      else fetchLists();
    } else {
      if (!activeListId) return;
      const updatedLists = lists.map(list => 
        list.id === activeListId 
          ? { ...list, tasks: list.tasks.filter(t => t.id !== taskId) } 
          : list
      );
      setLists(updatedLists);
    }
  };

  const handleUpdateTask = async (taskId: string, updates: Partial<Task>) => {
    if (user) {
      const { error } = await supabase.from('tasks').update(updates).eq('id', taskId);
      if (error) showError(`Erro ao atualizar tarefa: ${error.message}`);
      else fetchLists();
    } else {
      if (!activeListId) return;
      const updatedLists = lists.map(list => 
        list.id === activeListId 
          ? { ...list, tasks: list.tasks.map(t => t.id === taskId ? { ...t, ...updates } : t) } 
          : list
      );
      setLists(updatedLists);
    }
  };

  const handleRenameList = async (newName: string) => {
    if (!activeListId) return;
    if (user) {
      const { error } = await supabase.from('task_lists').update({ name: newName }).eq('id', activeListId);
      if (error) showError(`Erro ao renomear lista: ${error.message}`);
      else fetchLists();
    } else {
      const updatedLists = lists.map(list => 
        list.id === activeListId ? { ...list, name: newName } : list
      );
      setLists(updatedLists);
    }
  };

  const handleArchiveCompleted = async () => {
    if (!activeListId) return;
    if (user) {
      const { error } = await supabase.rpc('archive_completed_tasks', { p_list_id: activeListId });
      if (error) {
        showError(`Erro ao arquivar tarefas: ${error.message}`);
      } else {
        showSuccess('Tarefas concluídas foram arquivadas.');
        fetchLists();
      }
    } else {
      const updatedLists = lists.map(list => 
        list.id === activeListId 
          ? { ...list, tasks: list.tasks.filter(t => !t.completed) } 
          : list
      );
      setLists(updatedLists);
      showSuccess('Tarefas concluídas foram removidas.');
    }
  };

  const value = {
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
  };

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