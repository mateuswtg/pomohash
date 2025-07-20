import { createContext, useContext, useState, ReactNode, useMemo } from 'react';
import { Task } from '@/components/pomodoro/TaskItem';
import { TaskDetailsModal } from '@/components/pomodoro/TaskDetailsModal';
import { TaskList } from '@/components/pomodoro/TodoList';

interface TaskModalContextType {
  openModal: (task: Task) => void;
}

const TaskModalContext = createContext<TaskModalContextType | undefined>(undefined);

export const useTaskModal = () => {
  const context = useContext(TaskModalContext);
  if (!context) {
    throw new Error('useTaskModal must be used within a TaskModalProvider');
  }
  return context;
};

interface TaskModalProviderProps {
  children: ReactNode;
  onSaveTask: (taskId: string, updates: Partial<Task> & { assignee_ids?: string[] }) => void;
  onTagsUpdate: () => void;
  activeList: TaskList | null;
}

export const TaskModalProvider = ({ children, onSaveTask, onTagsUpdate, activeList }: TaskModalProviderProps) => {
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const openModal = (task: Task) => {
    setEditingTask(task);
  };

  const closeModal = () => {
    setEditingTask(null);
  };

  const allCategories = useMemo(() => {
    if (!activeList) return [];
    const categories = new Set<string>();
    activeList.tasks.forEach(task => {
      if (task.category) {
        categories.add(task.category);
      }
    });
    return Array.from(categories).sort();
  }, [activeList]);

  const value = { openModal };

  return (
    <TaskModalContext.Provider value={value}>
      {children}
      {editingTask && (
        <TaskDetailsModal
          isOpen={!!editingTask}
          onOpenChange={(isOpen) => !isOpen && closeModal()}
          task={editingTask}
          onSave={onSaveTask}
          onTagsUpdate={onTagsUpdate}
          allCategories={allCategories}
        >
          <></>
        </TaskDetailsModal>
      )}
    </TaskModalContext.Provider>
  );
};