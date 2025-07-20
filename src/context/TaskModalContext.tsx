import { createContext, useContext, useState, ReactNode } from 'react';
import { Task } from '@/components/pomodoro/TaskItem';
import { TaskDetailsModal } from '@/components/pomodoro/TaskDetailsModal';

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
  onSaveTask: (taskId: string, updates: Partial<Task>) => void;
  onTagsUpdate: () => void;
}

export const TaskModalProvider = ({ children, onSaveTask, onTagsUpdate }: TaskModalProviderProps) => {
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const openModal = (task: Task) => {
    setEditingTask(task);
  };

  const closeModal = () => {
    setEditingTask(null);
  };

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
        >
          <></>
        </TaskDetailsModal>
      )}
    </TaskModalContext.Provider>
  );
};