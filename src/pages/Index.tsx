import { PomodoroApp } from "@/components/pomodoro/PomodoroApp";
import { AppLayout } from '@/components/layout/AppLayout';
import { useTaskLists } from '@/hooks/useTaskLists';
import { SettingsProvider, useSettings } from '@/context/SettingsContext';
import { PomodoroSettings } from '@/components/pomodoro/SettingsDialog';
import { ProjectView } from '@/components/project/ProjectView';
import { MusicProvider, useMusic } from '@/context/MusicContext';
import { MusicPlayer } from '@/components/layout/MusicPlayer';
import { TaskModalProvider } from '@/context/TaskModalContext';

const MainContent = () => {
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

  const { settings, setSettings } = useSettings();
  const { isPlayerVisible } = useMusic();

  const handleSaveSettings = (newSettings: PomodoroSettings) => {
    setSettings(newSettings);
  };

  return (
    <TaskModalProvider onSaveTask={handleUpdateTask} onTagsUpdate={fetchLists}>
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
                settings={settings}
                onSaveSettings={handleSaveSettings}
                onArchiveCompleted={handleArchiveCompleted}
              />
            )}
          </div>
          {isPlayerVisible && <MusicPlayer />}
        </div>
      </AppLayout>
    </TaskModalProvider>
  );
}

const IndexContent = () => (
  <MusicProvider>
    <MainContent />
  </MusicProvider>
);

const Index = () => {
  return (
    <SettingsProvider>
      <IndexContent />
    </SettingsProvider>
  );
};

export default Index;