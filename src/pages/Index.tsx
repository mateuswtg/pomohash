import { PomodoroApp } from "@/components/pomodoro/PomodoroApp";
import { ProjectView } from '@/components/project/ProjectView';
import { useSettings } from "@/context/SettingsContext";
import { cn } from "@/lib/utils";
import { useTaskList } from "@/context/TaskListContext";

const Index = () => {
  const {
    lists,
    setLists,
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

  const content = activeList?.list_type === 'project' ? (
    <ProjectView
      key={activeListId}
      lists={lists}
      setLists={setLists}
      activeList={activeList}
      settings={settings}
      fetchLists={fetchLists}
      handleAddTask={handleAddTask}
      handleToggleTask={handleToggleTask}
      handleDeleteTask={handleDeleteTask}
      handleUpdateTask={handleUpdateTask}
      handleRenameList={handleRenameList}
      handleArchiveCompleted={handleArchiveCompleted}
    />
  ) : (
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
  );

  return (
    <div className="flex items-start justify-center px-4 sm:px-6 lg:px-8">
      <div className={cn(
        "w-full",
        activeList?.list_type !== 'project' && "max-w-2xl"
      )}>
        {content}
      </div>
    </div>
  );
}

export default Index;