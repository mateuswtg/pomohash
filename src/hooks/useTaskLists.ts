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

  useEffect(() => {
    if (!user) return;

    const handleDatabaseChange = () => {
      fetchLists();
    };

    const channels = [
      supabase.channel('public:task_lists').on('postgres_changes', { event: '*', schema: 'public', table: 'task_lists' }, handleDatabaseChange),
      supabase.channel('public:tasks').on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, handleDatabaseChange),
      supabase.channel('public:list_members').on('postgres_changes', { event: '*', schema: 'public', table: 'list_members' }, handleDatabaseChange)
    ];

    channels.forEach(channel => channel.subscribe());

    return () => {
      channels.forEach(channel => supabase.removeChannel(channel));
    };
  }, [user, fetchLists]);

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
    if (!activeList) return;
    const originalLists = [...lists];
    const task = activeList.tasks.find(t => t.id === taskId);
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
    if (!activeList) return;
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
    if (!activeList) return;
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