import { useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TodoList, type TaskList } from './TodoList';
import { type Task } from './TaskItem';
import { SettingsDialog } from './SettingsDialog';
import { Settings } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { Link } from 'react-router-dom';
import { AnimatedDigit } from './AnimatedDigit';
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
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  onRenameList: (newName: string) => void;
  onListSettingsChange: () => void;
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
  onArchiveCompleted,
}: PomodoroAppProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { settings, setSettings } = useSettings();
  const {
    time,
    mode,
    isActive,
    pomodoros,
    isNextActionDialogOpen,
    toggleTimer,
    switchMode,
    handleSelectNextAction,
    setIsNextActionDialogOpen,
    formatTime,
  } = usePomodoro();

  useEffect(() => {
    document.title = `${formatTime(time)} - ${mode === 'pomodoro' ? 'Foco' : 'Pausa'}`;
  }, [time, mode, formatTime]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        toggleTimer();
      }
      if (e.key.toLowerCase() === 'n' && e.target === document.body) {
        e.preventDefault();
        const input = document.getElementById('add-task-input');
        input?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleTimer]);

  const timeString = formatTime(time);
  const totalDuration = (settings[mode] || 25) * 60;
  const progress = (totalDuration - time) / totalDuration;
  const circumference = 2 * Math.PI * 140;
  const strokeDashoffset = circumference * (1 - progress);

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
          <div className="w-full flex justify-end items-center gap-2">
            <SettingsDialog settings={settings} onSave={setSettings}>
              <Button variant="ghost" size="icon"><Settings className="h-5 w-5 text-muted-foreground hover:text-foreground transition-colors" /></Button>
            </SettingsDialog>
          </div>
          
          <Tabs value={mode} onValueChange={(value) => switchMode(value as 'pomodoro' | 'shortBreak' | 'longBreak')} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="pomodoro">{t('pomodoro.tabs.pomodoro')}</TabsTrigger>
              <TabsTrigger value="shortBreak">{t('pomodoro.tabs.shortBreak')}</TabsTrigger>
              <TabsTrigger value="longBreak">{t('pomodoro.tabs.longBreak')}</TabsTrigger>
            </TabsList>
          </Tabs>
          
          <div className="relative w-64 h-64 md:w-72 md:h-72 flex items-center justify-center">
            <svg className="absolute w-full h-full" viewBox="0 0 300 300">
              <circle cx="150" cy="150" r="140" stroke="hsl(var(--muted))" strokeWidth="10" fill="transparent" />
              <motion.circle
                cx="150"
                cy="150"
                r="140"
                stroke="hsl(var(--primary))"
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
            <div className="absolute w-full h-full flex items-center justify-center text-6xl md:text-7xl font-bold tracking-tighter text-foreground tabular-nums">
              {timeString.split('').map((char, index) => char === ':' ? <span key={index}>:</span> : <AnimatedDigit key={index} digit={char} />)}
            </div>
          </div>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="w-full">
            <Button onClick={toggleTimer} className={`w-full text-xl sm:text-2xl font-bold py-6 sm:py-8 rounded-lg transition-all duration-300 ${isActive ? 'bg-muted text-muted-foreground hover:bg-muted/80' : 'bg-primary text-primary-foreground hover:bg-primary/90'}`}>
              {isActive ? t('pomodoro.pauseButton') : t('pomodoro.startButton')}
            </Button>
          </motion.div>

          <div className="text-center text-lg font-medium text-muted-foreground tracking-wider">
            SESSION #{pomodoros + 1}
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
        currentMode={mode}
        onSelectAction={handleSelectNextAction}
      />
    </motion.div>
  );
}