import { useState, useEffect, useCallback } from 'react';
import useLocalStorage from '@/hooks/useLocalStorage';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { showError } from '@/utils/toast';
import type { TaskList } from '@/components/pomodoro/TodoList';
import type { Task } from '@/components/pomodoro/TaskItem';

export function useTaskLists() {
  const { user } = useAuth();
  const [lists, setLists] = useLocalStorage<TaskList[]>('pomodoro-lists', []);
  const [activeListId, setActiveListId] = useLocalStorage<string | null>('pomodoro-active-list', null);
  const [loading, setLoading] = useState(true);

  const activeList = lists.find(l => l.id === activeListId) || null;

  const handleCreateList = async (listName: string, listType: 'standard' | 'project' = 'standard') => {
    if (user) {
      const { data, error } = await supabase.from('task_lists').insert({ name: listName, owner_id: user.id, list_type: listType }).select().single();
      if (error) {
        showError(error.message);
      } else if (data) {
        setActiveListId(data.id);
      }
    } else {
      const newList: TaskList = { id: crypto.randomUUID(), name: listName, owner_id: 'local', tasks: [], list_type: listType };
      setLists([...lists, newList]);
      setActiveListId(newList.id);
    }
  };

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
      if (listsData.length === 0) {
        await handleCreateList('Minha Primeira Lista', 'standard');
      } else {
        setLists(listsData);
      }
    }
    setLoading(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, setLists]);

  useEffect(() => {
    if (user) {
      fetchLists();
    } else {
      if (lists.length === 0 || !activeListId) {
        const localListId = crypto.randomUUID();
        const defaultLocalList: TaskList = { id: localListId, name: 'Minha Lista de Tarefas', owner_id: 'local', tasks: [], list_type: 'standard' };
        setLists([defaultLocalList]);
        setActiveListId(localListId);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, fetchLists]);

  useEffect(() => {
    if (lists.length > 0 && (!activeListId || !lists.some(l => l.id === activeListId))) {
      setActiveListId(lists[0].id);
    }
  }, [lists, activeListId, setActiveListId]);

  useEffect(() => {
    if (!user) return;

    const channel = supabase.channel('public-db-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'task_lists' }, () => fetchLists())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => fetchLists())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'list_members' }, () => fetchLists())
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
  }, [user, fetchLists, setActiveListId]);

  const handleDeleteList = async (listId: string) => {
    if (user) {
      const { error } = await supabase.from('task_lists').delete().eq('id', listId);
      if (error) showError(`Erro ao excluir lista: ${error.message}`);
    } else {
      const newLists = lists.filter(l => l.id !== listId);
      setLists(newLists);
      if (activeListId === listId) {
        setActiveListId(newLists.length > 0 ? newLists[0].id : null);
      }
    }
  };

  const handleAddTask = async (taskData: Partial<Task> & { text: string }) => {
    if (!activeListId) return;
    if (user) {
      const { error } = await supabase.from('tasks').insert({ 
        list_id: activeListId, 
        text: taskData.text,
        notes: taskData.notes,
        start_date: taskData.start_date,
        end_date: taskData.end_date,
        status: taskData.status || 'todo',
      });
      if (error) showError(`Erro ao adicionar tarefa: ${error.message}`);
    } else {
      const newTask: Task = { 
        id: crypto.randomUUID(), 
        list_id: activeListId, 
        text: taskData.text, 
        completed: false, 
        status: taskData.status || 'todo',
        notes: taskData.notes,
        start_date: taskData.start_date,
        end_date: taskData.end_date,
      };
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

    if (user) {
      const { error } = await supabase.from('tasks').update({ completed: !task.completed }).eq('id', taskId);
      if (error) showError(`Erro ao atualizar tarefa: ${error.message}`);
    } else {
      const updatedLists = lists.map(list => 
        list.id === activeListId 
          ? { ...list, tasks: list.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t) } 
          : list
      );
      setLists(updatedLists);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (user) {
      const { error } = await supabase.from('tasks').delete().eq('id', taskId);
      if (error) showError(`Erro ao deletar tarefa: ${error.message}`);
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
    } else {
      const updatedLists = lists.map(list => 
        list.id === activeListId ? { ...list, name: newName } : list
      );
      setLists(updatedLists);
    }
  };

  return {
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
  };
}