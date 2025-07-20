import { PomodoroApp } from "@/components/pomodoro/PomodoroApp";
import { useSettings } from "@/context/SettingsContext";
import { cn } from "@/lib/utils";
import { useTaskList } from "@/context/TaskListContext";
import { PomodoroTimer } from "@/components/pomodoro/PomodoroTimer";

const Index = () => {
  const {
    lists,
    activeList,
    activeListId,
    fetchLists,
    handleAddTask,
    handleToggleTask,
    handleDeleteTask,
    handleUpdateTask,
    handleRenameList,
    handleArchiveCompleted,
  } = useTaskList();

  const { settings } = useSettings();

  return (
    <div className="flex flex-col items-center gap-8 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-2xl">
        <PomodoroTimer />
      </div>
      <div className="w-full max-w-2xl">
        <PomodoroApp 
          key={activeListId}
          activeList={activeList}
          onAddTask={handleAddTask}
          onToggleTask={handleToggleTask}
          onDeleteTask={handleDeleteTask}
          onUpdateTask={handleUpdateTask}
          onRenameList={handleRenameList}
          onListSettingsChange={fetchLists}
          onArchiveCompleted={handleArchiveCompleted}
        />
      </div>
    </div>
  );
}

export default Index;