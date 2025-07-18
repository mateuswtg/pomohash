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

  const activeList = lists.find(l => l.id === activeListId) || null;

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
        // If user has no lists, create one
        await handleCreateList('Minha Primeira Lista', true);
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

  useEffect(() => {
    if (!user) return;

    const handleDatabaseChange = () => {
      fetchLists();
    };

    const channel = supabase.channel('app-db-changes');
    
    channel
      .on('postgres_changes', { event: '*', schema: 'public', table: 'task_lists' }, handleDatabaseChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, handleDatabaseChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'list_members' }, handleDatabaseChange)
      .on('broadcast', { event: 'refetch-lists' }, handleDatabaseChange)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchLists]);

  const handleCreateList = async (listName: string, setActive = false) => {
    if (user) {
      const { data, error } = await supabase.from('task_lists').insert({ name: listName, owner_id: user.id }).select().single();
      if (error) {
        showError(error.message);
      } else if (data) {
        await fetchLists();
        if (setActive) {
          setActiveListId(data.id);
        }
      }
    } else {
      const newList: TaskList = { id: crypto.randomUUID(), name: listName, owner_id: 'local', tasks: [] };
      setLists([...lists, newList]);
      if (setActive) {
        setActiveListId(newList.id);
      }
    }
  };

  const handleDeleteList = async (listId: string) => {
    if (user) {
      const { error } = await supabase.from('task_lists').delete().eq('id', listId);
      if (error) {
        showError(`Erro ao excluir lista: ${error.message}`);
      } else {
        await fetchLists();
      }
    } else {
      const newLists = lists.filter(l => l.id !== listId);
      setLists(newLists);
      if (activeListId === listId) {
        const newActiveListId = newLists.length > 0 ? newLists[0].id : null;
        setActiveListId(newActiveListId);
      }
    }
  };

  const handleAddTask = async (taskText: string) => {
    if (!activeListId) return;
    if (user) {
      const { error } = await supabase.from('tasks').insert({ list_id: activeListId, text: taskText });
      if (error) {
        showError(`Erro ao adicionar tarefa: ${error.message}`);
      } else {
        await fetchLists();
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
    if (!activeList) return;
    const task = activeList.tasks.find(t => t.id === taskId);
    if (!task) return;

    if (user) {
      const { error } = await supabase.from('tasks').update({ completed: !task.completed }).eq('id', taskId);
      if (error) {
        showError(`Erro ao atualizar tarefa: ${error.message}`);
      } else {
        await fetchLists();
      }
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
      if (error) {
        showError(`Erro ao deletar tarefa: ${error.message}`);
      } else {
        await fetchLists();
      }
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
      if (error) {
        showError(`Erro ao atualizar tarefa: ${error.message}`);
      } else {
        await fetchLists();
      }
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
      if (error) {
        showError(`Erro ao renomear lista: ${error.message}`);
      } else {
        await fetchLists();
      }
    } else {
      const updatedLists = lists.map(list => 
        list.id === activeListId ? { ...list, name: newName } : list
      );
      setLists(updatedLists);
    }
  };

  return {
    lists,
    activeList,
    activeListId,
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