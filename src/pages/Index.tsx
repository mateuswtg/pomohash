import { PomodoroApp } from "@/components/pomodoro/PomodoroApp";
import { GridBackground } from "@/components/layout/GridBackground";
import { AppLayout } from '@/components/layout/AppLayout';
import { useTaskLists } from '@/hooks/useTaskLists';

const Index = () => {
  const {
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
  } = useTaskLists();

  return (
    <GridBackground>
      <AppLayout
        lists={lists}
        activeListId={activeListId}
        onSelectList={setActiveListId}
        onCreateList={handleCreateList}
        onDeleteList={handleDeleteList}
      >
        <PomodoroApp 
          key={activeListId} // Re-mount component when list changes
          activeList={activeList}
          onAddTask={handleAddTask}
          onToggleTask={handleToggleTask}
          onDeleteTask={handleDeleteTask}
          onUpdateTask={handleUpdateTask}
          onRenameList={handleRenameList}
          onListSettingsChange={fetchLists}
        />
      </AppLayout>
    </GridBackground>
  );
};

export default Index;