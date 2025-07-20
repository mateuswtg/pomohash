import { GridBackground } from "@/components/layout/GridBackground";
import { PomodoroApp } from "@/components/pomodoro/PomodoroApp";
import { TaskList } from "@/components/pomodoro/TodoList";
import { Task } from "@/components/pomodoro/TaskItem";
import { PomodoroSettings } from "@/components/pomodoro/SettingsDialog";

interface PomodoroViewProps {
  activeList: TaskList | null;
  onAddTask: (taskData: Partial<Task> & { text: string; }) => void;
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onUpdateTask: (taskId: string, updates: Partial<any>) => void;
  onRenameList: (newName: string) => void;
  onListSettingsChange: () => void;
  settings: PomodoroSettings;
  onSaveSettings: (newSettings: PomodoroSettings) => void;
  onArchiveCompleted: () => void;
}

export function PomodoroView({
  activeList,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onUpdateTask,
  onRenameList,
  onListSettingsChange,
  settings,
  onSaveSettings,
  onArchiveCompleted,
}: PomodoroViewProps) {
  return (
    <GridBackground>
      <PomodoroApp 
        activeList={activeList}
        onAddTask={onAddTask}
        onToggleTask={onToggleTask}
        onDeleteTask={onDeleteTask}
        onUpdateTask={onUpdateTask}
        onRenameList={onRenameList}
        onListSettingsChange={onListSettingsChange}
        settings={settings}
        onSaveSettings={onSaveSettings}
        onArchiveCompleted={onArchiveCompleted}
      />
    </GridBackground>
  );
}