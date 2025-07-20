import { useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { TodoList, type TaskList } from './TodoList';
import { type Task } from './TaskItem';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { Link } from 'react-router-dom';
import { NextActionDialog } from './NextActionDialog';
import { ActiveListHeader } from './ActiveListHeader';
import { useTranslation, Trans } from 'react-i18next';
import { usePomodoro } from '@/context/PomodoroContext';
import { useSettings } from '@/context/SettingsContext';

interface PomodoroAppProps {
  activeList: TaskList | null;
  onAddTask: (taskData: Partial<Task> & { text: string; }) => void;
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onArchiveTask: (taskId: string) => void;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  onRenameList: (newName: string) => void;
  onListSettingsChange: () => void;
  onArchiveCompleted: () => void;
  onTasksUpdate: () => void;
}

export function PomodoroApp({
  activeList,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onArchiveTask,
  onUpdateTask,
  onRenameList,
  onListSettingsChange,
  onArchiveCompleted,
  onTasksUpdate,
}: PomodoroAppProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { settings } = useSettings();
  const {
    mode,
    isNextActionDialogOpen,
    handleSelectNextAction,
    setIsNextActionDialogOpen,
  } = usePomodoro();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'n' && e.target === document.body) {
        e.preventDefault();
        const input = document.getElementById('add-task-input');
        input?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!activeList) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">{t('pomodoroApp.noListSelected')}</p>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <Card className="bg-background/50 border-border/50 backdrop-blur-lg shadow-2xl">
        <CardContent className="flex flex-col items-center gap-6 p-4 sm:p-6">
          <div className="w-full space-y-4">
            <ActiveListHeader 
              activeList={activeList}
              pomodoroSettings={settings}
              onRenameList={onRenameList}
              onListSettingsChange={onListSettingsChange}
              onArchiveCompleted={onArchiveCompleted}
              onTasksUpdate={onTasksUpdate}
            />
            <TodoList 
              list={activeList} 
              onAddTask={onAddTask} 
              onToggleTask={onToggleTask} 
              onDeleteTask={onDeleteTask} 
              onArchiveTask={onArchiveTask}
              onUpdateTask={onUpdateTask} 
            />
            {!user && (
               <div className="text-center text-muted-foreground text-sm pt-6 border-t mt-4">
                <p className="mb-2">
                  <Trans i18nKey="pomodoro.loginPrompt">
                    Gostando do app? <a href="/login" className="underline text-primary" data-gtm-id="click-guest-login-prompt">Faça login</a> ou <a href="/signup" className="underline text-primary" data-gtm-id="click-guest-signup-prompt">crie uma conta</a> para salvar suas tarefas e acessá-las de qualquer lugar.
                  </Trans>
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <NextActionDialog 
        isOpen={isNextActionDialogOpen}
        onOpenChange={setIsNextActionDialogOpen}
        currentMode={mode}
        onSelectAction={handleSelectNextAction}
      />
    </motion.div>
  );
}