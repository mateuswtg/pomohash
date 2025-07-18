import { useState } from 'react';
import { PomodoroApp } from "@/components/pomodoro/PomodoroApp";
import { GridBackground } from "@/components/layout/GridBackground";
import { AppLayout } from '@/components/layout/AppLayout';
import { useTaskLists } from '@/hooks/useTaskLists';
import useLocalStorage from '@/hooks/useLocalStorage';
import { PomodoroSettings } from '@/components/pomodoro/SettingsDialog';
import { PomodoroInfoDialog } from '@/components/pomodoro/PomodoroInfoDialog';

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

  const [settings, setSettings] = useLocalStorage<PomodoroSettings>('pomodoro-settings', {
    pomodoro: 25,
    shortBreak: 5,
    longBreak: 15,
    cycleMode: 'auto',
    soundEnabled: true,
  });
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  const handleSaveSettings = (newSettings: PomodoroSettings) => {
    setSettings(newSettings);
  };

  const handleApplyRecommended = (recommended: Partial<PomodoroSettings>) => {
    setSettings(prev => ({ ...prev, ...recommended }));
  };

  return (
    <GridBackground>
      <AppLayout
        lists={lists}
        activeListId={activeListId}
        onSelectList={setActiveListId}
        onCreateList={handleCreateList}
        onDeleteList={handleDeleteList}
        onInfoClick={() => setIsInfoOpen(true)}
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
          settings={settings}
          onSaveSettings={handleSaveSettings}
        />
      </AppLayout>
      <PomodoroInfoDialog 
        isOpen={isInfoOpen}
        onOpenChange={setIsInfoOpen}
        onApplyRecommended={handleApplyRecommended}
      />
    </GridBackground>
  );
};

export default Index;