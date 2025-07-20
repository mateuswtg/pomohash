import { useState, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TodoList, type TaskList } from './TodoList';
import { type Task } from './TaskItem';
import { SettingsDialog, PomodoroSettings } from './SettingsDialog';
import { Settings } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { Link } from 'react-router-dom';
import { AnimatedDigit } from './AnimatedDigit';
import { NextActionDialog } from './NextActionDialog';
import { usePomodoroTimer } from '@/hooks/usePomodoroTimer';
import { ActiveListHeader } from './ActiveListHeader';
import useLocalStorage from '@/hooks/useLocalStorage';
import { SyncToggle } from './SyncToggle';
import { useTranslation, Trans } from 'react-i18next';
import { cn } from '@/lib/utils';

type SyncPreference = 'synced' | 'local';

interface PomodoroAppProps {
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

export function PomodoroApp({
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
}: PomodoroAppProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [syncPrefs, setSyncPrefs] = useLocalStorage<Record<string, SyncPreference>>('list-sync-preferences', {});

  const isOwner = user && activeList && user.id === activeList.owner_id;
  const currentSyncPref = activeList ? syncPrefs[activeList.id] ?? 'synced' : 'synced';

  const {
    currentTime,
    currentMode,
    currentIsActive,
    currentPomodoros,
    controlsDisabled,
    isNextActionDialogOpen,
    setIsNextActionDialogOpen,
    switchMode,
    toggleTimer,
    handleSelectNextAction,
    formatTime,
  } = usePomodoroTimer(settings, activeList, currentSyncPref);

  useEffect(() => {
    document.title = `${formatTime(currentTime)} - ${currentMode === 'pomodoro' ? 'Foco' : 'Pausa'}`;
  }, [currentTime, currentMode, formatTime]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        toggleTimer();
      }
      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        const input = document.getElementById('add-task-input');
        input?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleTimer]);

  const handleSyncToggle = (isSynced: boolean) => {
    if (!activeList) return;
    setSyncPrefs(prev => ({
      ...prev,
      [activeList.id]: isSynced ? 'synced' : 'local',
    }));
  };

  const timeString = formatTime(currentTime);
  const totalDuration = settings[currentMode] * 60;
  const progress = (totalDuration - currentTime) / totalDuration;
  const circumference = 2 * Math.PI * 140;
  const strokeDashoffset = circumference * (1 - progress);

  const timerColorClass = {
    pomodoro: 'stroke-primary',
    shortBreak: 'stroke-blue-500',
    longBreak: 'stroke-purple-500',
  }[currentMode];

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
        <CardContent className="flex flex-col items-center gap-6 p-6">
          <div className="w-full flex justify-end items-center gap-2">
            <SettingsDialog settings={settings} onSave={onSaveSettings}>
              <Button variant="ghost" size="icon"><Settings className="h-5 w-5 text-muted-foreground hover:text-foreground transition-colors" /></Button>
            </SettingsDialog>
          </div>
          
          <Tabs value={currentMode} onValueChange={(value) => switchMode(value as 'pomodoro' | 'shortBreak' | 'longBreak')} className="w-full">
            <TabsList className="grid w-full grid-cols-3" style={{ pointerEvents: controlsDisabled ? 'none' : 'auto', opacity: controlsDisabled ? 0.7 : 1 }}>
              <TabsTrigger value="pomodoro">{t('pomodoro.tabs.pomodoro')}</TabsTrigger>
              <TabsTrigger value="shortBreak">{t('pomodoro.tabs.shortBreak')}</TabsTrigger>
              <TabsTrigger value="longBreak">{t('pomodoro.tabs.longBreak')}</TabsTrigger>
            </TabsList>
          </Tabs>

          {user && !isOwner && activeList.shared_timer_enabled && (
            <div className="w-full">
              <SyncToggle isSynced={currentSyncPref === 'synced'} onToggle={handleSyncToggle} />
            </div>
          )}
          
          <div className="relative w-72 h-72 flex items-center justify-center">
            <svg className="absolute w-full h-full" viewBox="0 0 300 300">
              <circle cx="150" cy="150" r="140" stroke="hsl(var(--muted))" strokeWidth="10" fill="transparent" />
              <motion.circle
                cx="150"
                cy="150"
                r="140"
                className={cn("transition-colors duration-500", timerColorClass)}
                strokeWidth="10"
                fill="transparent"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                transform="rotate(-90 150 150)"
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 1, ease: "linear" }}
              />
            </svg>
            <div className="absolute w-full h-full flex items-center justify-center text-7xl md:text-8xl font-bold tracking-tighter text-foreground tabular-nums">
              {timeString.split('').map((char, index) => char === ':' ? <span key={index}>:</span> : <AnimatedDigit key={index} digit={char} />)}
            </div>
          </div>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="w-full">
            <Button onClick={toggleTimer} disabled={controlsDisabled} className={`w-full text-2xl font-bold py-8 rounded-lg transition-all duration-300 ${currentIsActive ? 'bg-muted text-muted-foreground hover:bg-muted/80' : 'bg-primary text-primary-foreground hover:bg-primary/90'}`}>
              {currentIsActive ? t('pomodoro.pauseButton') : t('pomodoro.startButton')}
            </Button>
          </motion.div>

          <div className="text-center text-lg font-medium text-muted-foreground tracking-wider">
            SESSION #{currentPomodoros + 1}
          </div>
          
          <div className="w-full space-y-4">
            <ActiveListHeader 
              activeList={activeList}
              pomodoroSettings={settings}
              onRenameList={onRenameList}
              onListSettingsChange={onListSettingsChange}
              onArchiveCompleted={onArchiveCompleted}
            />
            <TodoList list={activeList} onAddTask={onAddTask} onToggleTask={onToggleTask} onDeleteTask={onDeleteTask} onUpdateTask={onUpdateTask} />
            {!user && (
               <div className="text-center text-muted-foreground text-sm pt-6 border-t mt-4">
                <p className="mb-2">
                  <Trans i18nKey="pomodoro.loginPrompt">
                    Gostando do app? <Link to="/login" className="underline text-primary">Faça login</Link> ou <Link to="/signup" className="underline text-primary">crie uma conta</Link> para salvar suas tarefas e acessá-las de qualquer lugar.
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
        currentMode={currentMode}
        onSelectAction={handleSelectNextAction}
      />
    </motion.div>
  );
}