import { usePomodoro } from '@/context/PomodoroContext';
import { Button } from '../ui/button';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '../ui/tabs';
import { useTranslation } from 'react-i18next';

export function MiniPomodoro() {
  const { t } = useTranslation();
  const {
    time,
    mode,
    isActive,
    switchMode,
    toggleTimer,
    formatTime,
  } = usePomodoro();

  const timeString = formatTime(time);

  const handleReset = () => {
    switchMode(mode);
  };

  return (
    <div className="flex items-center gap-4 p-2 border rounded-lg bg-background/50">
      <div className="text-2xl font-bold font-mono text-foreground tabular-nums">
        {timeString}
      </div>
      <div className="flex flex-col gap-2">
        <Tabs value={mode} onValueChange={(value) => switchMode(value as any)} className="w-full">
          <TabsList className="grid w-full grid-cols-3 h-7">
            <TabsTrigger value="pomodoro" className="text-xs px-1 h-6">{t('pomodoro.tabs.pomodoro')}</TabsTrigger>
            <TabsTrigger value="shortBreak" className="text-xs px-1 h-6">{t('pomodoro.tabs.shortBreak')}</TabsTrigger>
            <TabsTrigger value="longBreak" className="text-xs px-1 h-6">{t('pomodoro.tabs.longBreak')}</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex items-center gap-1">
          <Button size="icon" variant="ghost" onClick={toggleTimer} className="h-8 w-8">
            {isActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
          <Button size="icon" variant="ghost" onClick={handleReset} className="h-8 w-8">
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}