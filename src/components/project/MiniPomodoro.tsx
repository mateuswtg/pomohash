import { usePomodoroTimer } from '@/hooks/usePomodoroTimer';
import { PomodoroSettings } from '../pomodoro/SettingsDialog';
import { TaskList } from '../pomodoro/TodoList';
import { Button } from '../ui/button';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '../ui/tabs';
import { useTranslation } from 'react-i18next';

interface MiniPomodoroProps {
  settings: PomodoroSettings;
  activeList: TaskList | null;
}

export function MiniPomodoro({ settings, activeList }: MiniPomodoroProps) {
  const { t } = useTranslation();
  const {
    currentTime,
    currentMode,
    currentIsActive,
    controlsDisabled,
    switchMode,
    toggleTimer,
    formatTime,
  } = usePomodoroTimer(settings, activeList, 'local'); // Always use local timer for projects

  const timeString = formatTime(currentTime);

  const handleReset = () => {
    // A simple way to reset is to switch to the current mode again
    switchMode(currentMode);
  };

  return (
    <div className="flex items-center gap-4 p-2 border rounded-lg bg-background/50">
      <div className="text-2xl font-bold font-mono text-foreground tabular-nums">
        {timeString}
      </div>
      <div className="flex flex-col gap-2">
        <Tabs value={currentMode} onValueChange={(value) => switchMode(value as any)} className="w-full">
          <TabsList className="grid w-full grid-cols-3 h-7">
            <TabsTrigger value="pomodoro" className="text-xs px-1 h-6">{t('pomodoro.tabs.pomodoro')}</TabsTrigger>
            <TabsTrigger value="shortBreak" className="text-xs px-1 h-6">{t('pomodoro.tabs.shortBreak')}</TabsTrigger>
            <TabsTrigger value="longBreak" className="text-xs px-1 h-6">{t('pomodoro.tabs.longBreak')}</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex items-center gap-1">
          <Button size="icon" variant="ghost" onClick={toggleTimer} disabled={controlsDisabled} className="h-8 w-8">
            {currentIsActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
          <Button size="icon" variant="ghost" onClick={handleReset} disabled={controlsDisabled} className="h-8 w-8">
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}