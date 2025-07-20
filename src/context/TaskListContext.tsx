import { createContext, useContext, useState, useEffect, useCallback, ReactNode, useMemo } from 'react';
import useLocalStorage from '@/hooks/useLocalStorage';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './AuthContext';
import { showError, showSuccess } from '@/utils/toast';
import type { TaskList } from '@/components/pomodoro/TodoList';
import type { Task } from '@/components/pomodoro/TaskItem';
import { generateUUID } from '@/lib/utils';
import { listTemplates } from '@/lib/templates';
import { Invitation } from '@/components/layout/Notifications';

interface TaskListContextType {
  lists: TaskList[];
  invitations: Invitation[];
  setLists: React.Dispatch<React.SetStateAction<TaskList[]>>;
  activeList: TaskList | null;
  activeListId: string | null;
  loading: boolean;
  setActiveListId: React.Dispatch<React.SetStateAction<string | null>>;
  fetchData: () => Promise<void>;
  handleCreateList: (listName: string, templateId?: string) => Promise<void>;
  handleDeleteList: (listId: string) => Promise<void>;
  handleAddTask: (taskData: Partial<Task> & { text: string }) => Promise<void>;
  handleToggleTask: (taskId: string) => Promise<void>;
  handleDeleteTask: (taskId: string) => Promise<void>;
  handleArchiveTask: (taskId: string) => Promise<void>;
  handleUpdateTask: (taskId: string, updates: Partial<Task> & { assignee_ids?: string[] }) => Promise<void>;
  handleRenameList: (newName: string) => Promise<void>;
  handleArchiveCompleted: () => Promise<void>;
  handleInvitationResponse: (invitation: Invitation, accept: boolean) => Promise<void>;
}

const TaskListContext = createContext<TaskListContextType | undefined>(undefined);

const broadcastUpdate = () => {
  const channel = supabase.channel('realtime-app');
  channel.send({
    type: 'broadcast',
    event: 'update',
    payload: { message: `Update triggered by user at ${new Date().toISOString()}` },
  });
};

export const TaskListProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [lists, setLists] = useLocalStorage<TaskList[]>('pomodoro-lists', []);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [activeListId, setActiveListId] = useLocalStorage<string | null>('pomodoro-active-list', null);
  const [loading, setLoading] = useState(true);
  const [hasInitialized, setHasInitialized] = useState(false);

  const activeList = useMemo(() => lists.find(l => l.id === activeListId) || null, [lists, activeListId]);

  const fetchData = useCallback(async () => {
    if (!user) { setLoading(false); return; }
    setLoading(true);
    try {
      const [listsRes, invitesRes] = await Promise.all([
        supabase.rpc('get_my_lists_and_tasks'),
        supabase.rpc('get_my_invitations')
      ]);

      if (listsRes.error) throw listsRes.error;
      if (invitesRes.error) throw invitesRes.error;

      const listsData = (listsRes.data as unknown as TaskList[]) || [];
      setLists(listsData);
      setInvitations(invitesRes.data || []);

      if (listsData.length > 0 && !listsData.some(l => l.id === activeListId)) {
        setActiveListId(listsData[0].id);
      } else if (listsData.length === 0) {
        setActiveListId(null);
      }
    } catch (error: any) {
      if (!hasInitialized) showError(`Erro ao carregar dados: ${error.message}`);
    } finally {
      setLoading(false);
      if (!hasInitialized) setHasInitialized(true);
    }
  }, [user, setLists, activeListId, setActiveListId, hasInitialized]);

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
        
        await fetchData();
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
  }, [user, fetchData, setActiveListId, setLists]);

  const handleToggleTask = useCallback(async (taskId: string) => {
    if (!activeList) return;
    if (user) {
      const task = activeList.tasks.find(t => t.id === taskId);
      if (!task) return;
      const { error } = await supabase.from('tasks').update({ completed: !task.completed }).eq('id', taskId);
      if (error) {
        showError(`Erro ao atualizar tarefa: ${error.message}`);
      } else {
        await fetchData();
        broadcastUpdate();
      }
    } else {
      setLists(lists => lists.map(list => list.id === activeListId ? { ...list, tasks: list.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t) } : list));
    }
  }, [activeList, activeListId, user, fetchData, setLists]);

  useEffect(() => {
    if (user && !hasInitialized) {
      fetchData();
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
  }, [user, hasInitialized, lists.length, activeListId, fetchData, setLists, setActiveListId]);

  const handleDeleteList = useCallback(async (listId: string) => {
    const listToDelete = lists.find(l => l.id === listId);
    if (!listToDelete) return;
    const wasActive = activeListId === listId;
    const oldLists = lists;

    const newLists = lists.filter(l => l.id !== listId);
    setLists(newLists);
    if (wasActive) {
      setActiveListId(newLists.length > 0 ? newLists[0].id : null);
    }

    if (user) {
      try {
        const { error } = await supabase.from('task_lists').delete().eq('id', listId);
        if (error) throw error;
        showSuccess(`Lista "${listToDelete.name}" excluída.`);
        broadcastUpdate();
      } catch (error: any) {
        showError(`Erro ao excluir lista: ${error.message}`);
        setLists(oldLists);
        if (wasActive) setActiveListId(listId);
      }
    } else {
      showSuccess(`Lista "${listToDelete.name}" excluída.`);
    }
  }, [lists, activeListId, user, setLists, setActiveListId]);

  const handleAddTask = useCallback(async (taskData: Partial<Task> & { text: string }) => {
    if (!activeListId) return;
    if (user) {
      try {
        const { error } = await supabase.from('tasks').insert({ list_id: activeListId, ...taskData });
        if (error) {
          showError(`Erro ao adicionar tarefa: ${error.message}`);
        } else {
          await fetchData();
          broadcastUpdate();
        }
      } catch (error: any) {
        showError(`Erro ao adicionar tarefa: ${error.message}`);
      }
    } else {
      const newTask: Task = { id: generateUUID(), list_id: activeListId, completed: false, created_at: new Date().toISOString(), ...taskData };
      setLists(lists => lists.map(list => list.id === activeListId ? { ...list, tasks: [...list.tasks, newTask] } : list));
    }
  }, [activeListId, user, fetchData, setLists]);

  const handleDeleteTask = useCallback(async (taskId: string) => {
    if (!activeListId) return;
    if (user) {
      try {
        const { error } = await supabase.from('tasks').delete().eq('id', taskId);
        if (error) {
          showError(`Erro ao deletar tarefa: ${error.message}`);
        } else {
          await fetchData();
          broadcastUpdate();
        }
      } catch (error: any) {
        showError(`Erro ao deletar tarefa: ${error.message}`);
      }
    } else {
      setLists(lists => lists.map(list => list.id === activeListId ? { ...list, tasks: list.tasks.filter(t => t.id !== taskId) } : list));
    }
  }, [activeListId, user, fetchData, setLists]);

  const handleArchiveTask = useCallback(async (taskId: string) => {
    if (!activeListId) return;
    if (user) {
      try {
        const { error } = await supabase.from('tasks').update({ archived: true }).eq('id', taskId);
        if (error) {
          showError(`Erro ao arquivar tarefa: ${error.message}`);
        } else {
          showSuccess('Tarefa arquivada.');
          await fetchData();
          broadcastUpdate();
        }
      } catch (error: any) {
        showError(`Erro ao arquivar tarefa: ${error.message}`);
      }
    } else {
      setLists(lists => lists.map(list => list.id === activeListId ? { ...list, tasks: list.tasks.filter(t => t.id !== taskId) } : list));
    }
  }, [activeListId, user, fetchData, setLists]);

  const handleUpdateTask = useCallback(async (taskId: string, updates: Partial<Task> & { assignee_ids?: string[] }) => {
    if (!activeListId) return;
    const { assignee_ids, ...taskUpdatesFromForm } = updates;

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
        await fetchData();
        broadcastUpdate();
      } catch (error: any) {
        showError(`Erro ao atualizar tarefa: ${error.message}`);
      }
    } else {
      setLists(lists =>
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
  }, [activeListId, user, fetchData, setLists]);

  const handleRenameList = useCallback(async (newName: string) => {
    if (!activeListId) return;
    if (user) {
      try {
        const { error } = await supabase.from('task_lists').update({ name: newName }).eq('id', activeListId);
        if (error) {
          showError(`Erro ao renomear lista: ${error.message}`);
        } else {
          await fetchData();
          broadcastUpdate();
        }
      } catch (error: any) {
        showError(`Erro ao renomear lista: ${error.message}`);
      }
    } else {
      setLists(lists => lists.map(list => list.id === activeListId ? { ...list, name: newName } : list));
    }
  }, [activeListId, user, fetchData, setLists]);

  const handleArchiveCompleted = useCallback(async () => {
    if (!activeListId) return;
    if (user) {
      try {
        const { error } = await supabase.rpc('archive_completed_tasks', { p_list_id: activeListId });
        if (error) throw error;
        showSuccess('Tarefas concluídas foram arquivadas.');
        await fetchData();
        broadcastUpdate();
      } catch (error: any) {
        showError(`Erro ao arquivar tarefas: ${error.message}`);
      }
    } else {
      setLists(lists => lists.map(list => list.id === activeListId ? { ...list, tasks: list.tasks.filter(t => !t.completed) } : list));
      showSuccess('Tarefas concluídas foram removidas.');
    }
  }, [activeListId, user, fetchData, setLists]);

  const handleInvitationResponse = useCallback(async (invitation: Invitation, accept: boolean) => {
    if (!user) return;

    if (accept) {
      const { error: memberError } = await supabase
        .from('list_members')
        .insert({ list_id: invitation.list_id, user_id: user.id });

      if (memberError) {
        showError(`Erro ao aceitar convite: ${memberError.message}`);
        return;
      }
    }

    const { error: updateError } = await supabase
      .from('list_invitations')
      .update({ status: accept ? 'accepted' : 'declined' })
      .eq('id', invitation.id);
    
    if (updateError) {
      showError(`Erro ao responder convite: ${updateError.message}`);
    } else {
      showSuccess(accept ? 'Convite aceito!' : 'Convite recusado.');
      await fetchData();
      broadcastUpdate();
    }
  }, [user, fetchData]);

  useEffect(() => {
    if (user && hasInitialized) {
      const channel = supabase.channel('realtime-app');
      
      channel
        .on('broadcast', { event: 'update' }, (payload) => {
          console.log('Broadcast update received!', payload);
          fetchData();
        })
        .subscribe(status => {
          if (status === 'SUBSCRIBED') {
            console.log('Subscribed to realtime-app channel!');
          }
        });

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user, hasInitialized, fetchData]);

  const value = useMemo(() => ({
    lists, invitations, setLists, activeList, activeListId, loading, setActiveListId, fetchData,
    handleCreateList, handleDeleteList, handleAddTask, handleToggleTask, handleDeleteTask,
    handleArchiveTask, handleUpdateTask, handleRenameList, handleArchiveCompleted, handleInvitationResponse,
  }), [
    lists, invitations, setLists, activeList, activeListId, loading, setActiveListId, fetchData,
    handleCreateList, handleDeleteList, handleAddTask, handleToggleTask, handleDeleteTask,
    handleArchiveTask, handleUpdateTask, handleRenameList, handleArchiveCompleted, handleInvitationResponse,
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