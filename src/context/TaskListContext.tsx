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

export const TaskListProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [lists, setLists] = useLocalStorage<TaskList[]>('pomodoro-lists', []);
  const [activeListId, setActiveListId] = useLocalStorage<string | null>('pomodoro-active-list', null);
  const [loading, setLoading] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);

  const activeList = useMemo(() => lists.find(l => l.id === activeListId) || null, [lists, activeListId]);

  const fetchLists = useCallback(async () => {
    if (!user) { setLoading(false); return; }
    setLoading(true);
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
      if (!hasInitialized) setHasInitialized(true);
    }
  }, [user, setLists, activeListId, setActiveListId, hasInitialized]);

  const broadcastUpdate = useCallback((listId: string) => {
    const channel = supabase.channel('realtime-app');
    channel.send({
      type: 'broadcast',
      event: `update-list-${listId}`,
      payload: { message: 'list has been updated' },
    });
  }, []);

  const handleCreateList = useCallback(async (listName: string, templateId?: string) => {
    const template = listTemplates.find(t => t.id === templateId);
    const initialTasks = template ? template.tasks : [];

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
        category: task.category,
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
  }, [setLists]);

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
        if (error) {
          showError(`Erro ao atualizar tarefa: ${error.message}`);
          fetchLists();
        } else {
          broadcastUpdate(activeList.id);
        }
      } catch (error: any) {
        showError(`Erro ao atualizar tarefa: ${error.message}`);
        fetchLists();
      }
    }
  }, [activeList, activeListId, optimisticUpdate, user, fetchLists, broadcastUpdate]);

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
    const oldLists = lists;

    const newLists = lists.filter(l => l.id !== listId);
    optimisticUpdate(() => newLists);
    if (wasActive) {
      setActiveListId(newLists.length > 0 ? newLists[0].id : null);
    }

    if (user) {
      try {
        const { error } = await supabase.from('task_lists').delete().eq('id', listId);
        if (error) throw error;
        showSuccess(`Lista "${listToDelete.name}" excluída.`);
        broadcastUpdate(listId);
      } catch (error: any) {
        showError(`Erro ao excluir lista: ${error.message}`);
        optimisticUpdate(() => oldLists);
        if (wasActive) setActiveListId(listId);
      }
    } else {
      showSuccess(`Lista "${listToDelete.name}" excluída.`);
    }
  }, [lists, activeListId, user, optimisticUpdate, setActiveListId, broadcastUpdate]);

  const handleAddTask = useCallback(async (taskData: Partial<Task> & { text: string }) => {
    if (!activeListId) return;
    const newTask: Task = { id: generateUUID(), list_id: activeListId, completed: false, created_at: new Date().toISOString(), ...taskData };
    optimisticUpdate(lists => lists.map(list => list.id === activeListId ? { ...list, tasks: [...list.tasks, newTask] } : list));
    if (user) {
      try {
        const { error } = await supabase.from('tasks').insert({ list_id: activeListId, ...taskData });
        if (error) {
          showError(`Erro ao adicionar tarefa: ${error.message}`);
          fetchLists();
        } else {
          broadcastUpdate(activeListId);
        }
      } catch (error: any) {
        showError(`Erro ao adicionar tarefa: ${error.message}`);
        fetchLists();
      }
    }
  }, [activeListId, optimisticUpdate, user, fetchLists, broadcastUpdate]);

  const handleDeleteTask = useCallback(async (taskId: string) => {
    if (!activeListId) return;
    optimisticUpdate(lists => lists.map(list => list.id === activeListId ? { ...list, tasks: list.tasks.filter(t => t.id !== taskId) } : list));
    if (user) {
      try {
        const { error } = await supabase.from('tasks').delete().eq('id', taskId);
        if (error) {
          showError(`Erro ao deletar tarefa: ${error.message}`);
          fetchLists();
        } else {
          broadcastUpdate(activeListId);
        }
      } catch (error: any) {
        showError(`Erro ao deletar tarefa: ${error.message}`);
        fetchLists();
      }
    }
  }, [activeListId, optimisticUpdate, user, fetchLists, broadcastUpdate]);

  const handleArchiveTask = useCallback(async (taskId: string) => {
    if (!activeListId) return;
    optimisticUpdate(lists => lists.map(list => list.id === activeListId ? { ...list, tasks: list.tasks.filter(t => t.id !== taskId) } : list));
    if (user) {
      try {
        const { error } = await supabase.from('tasks').update({ archived: true }).eq('id', taskId);
        if (error) {
          showError(`Erro ao arquivar tarefa: ${error.message}`);
          fetchLists();
        } else {
          showSuccess('Tarefa arquivada.');
          broadcastUpdate(activeListId);
        }
      } catch (error: any) {
        showError(`Erro ao arquivar tarefa: ${error.message}`);
        fetchLists();
      }
    }
  }, [activeListId, optimisticUpdate, user, fetchLists, broadcastUpdate]);

  const handleUpdateTask = useCallback(async (taskId: string, updates: Partial<Task> & { assignee_ids?: string[] }) => {
    if (!activeListId) return;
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
        }
        broadcastUpdate(activeListId);
      } catch (error: any) {
        showError(`Erro ao atualizar tarefa: ${error.message}`);
        fetchLists();
      }
    }
  }, [activeListId, optimisticUpdate, user, fetchLists, broadcastUpdate]);

  const handleRenameList = useCallback(async (newName: string) => {
    if (!activeListId) return;
    optimisticUpdate(lists => lists.map(list => list.id === activeListId ? { ...list, name: newName } : list));
    if (user) {
      try {
        const { error } = await supabase.from('task_lists').update({ name: newName }).eq('id', activeListId);
        if (error) {
          showError(`Erro ao renomear lista: ${error.message}`);
          fetchLists();
        } else {
          broadcastUpdate(activeListId);
        }
      } catch (error: any) {
        showError(`Erro ao renomear lista: ${error.message}`);
        fetchLists();
      }
    }
  }, [activeListId, optimisticUpdate, user, fetchLists, broadcastUpdate]);

  const handleArchiveCompleted = useCallback(async () => {
    if (!activeListId) return;
    if (user) {
      try {
        const { error } = await supabase.rpc('archive_completed_tasks', { p_list_id: activeListId });
        if (error) throw error;
        showSuccess('Tarefas concluídas foram arquivadas.');
        broadcastUpdate(activeListId);
      } catch (error: any) {
        showError(`Erro ao arquivar tarefas: ${error.message}`);
      }
    } else {
      optimisticUpdate(lists => lists.map(list => list.id === activeListId ? { ...list, tasks: list.tasks.filter(t => !t.completed) } : list));
      showSuccess('Tarefas concluídas foram removidas.');
    }
  }, [activeListId, user, optimisticUpdate, fetchLists, broadcastUpdate]);

  useEffect(() => {
    if (user && hasInitialized) {
      const channel = supabase.channel('realtime-app');
      
      lists.forEach(list => {
        channel.on('broadcast', { event: `update-list-${list.id}` }, (payload) => {
          console.log(`Broadcast update received for list ${list.id}!`, payload);
          fetchLists();
        });
      });

      channel.on('broadcast', { event: 'refetch-all' }, () => {
        console.log('Broadcast refetch-all received!');
        fetchLists();
      });

      channel.subscribe(status => {
        if (status === 'SUBSCRIBED') {
          console.log('Realtime channel subscribed!');
        }
      });

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user, hasInitialized, lists, fetchLists]);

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