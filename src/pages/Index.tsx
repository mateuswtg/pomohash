import { PomodoroApp } from "@/components/pomodoro/PomodoroApp";
import { AppLayout } from '@/components/layout/AppLayout';
import { useTaskLists } from '@/hooks/useTaskLists';
import { ProjectView } from '@/components/project/ProjectView';
import { useMusic } from '@/context/MusicContext';
import { MusicPlayer } from '@/components/layout/MusicPlayer';
import { useSettings } from "@/context/SettingsContext";

const Index = () => {
  const {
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
    handleArchiveCompleted,
  } = useTaskLists();

  const { settings } = useSettings();
  const { isPlayerVisible } = useMusic();

  return (
    <AppLayout
      lists={lists}
      activeListId={activeListId}
      onSelectList={setActiveListId}
      onCreateList={handleCreateList}
      onDeleteList={handleDeleteList}
      isLoading={loading}
      showInfo={activeList?.list_type !== 'project'}
    >
      <div className="flex gap-6 items-start justify-center px-4 sm:px-6 lg:px-8">
        <div className="flex-grow">
          {activeList?.list_type === 'project' ? (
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
          )}
        </div>
        {isPlayerVisible && <MusicPlayer />}
      </div>
    </AppLayout>
  );
}

export default Index;