import { usePomodoro } from '@/context/PomodoroContext';
import { Button } from '../ui/button';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '../ui/tabs';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { AnimatedDigit } from './AnimatedDigit';

export function PomodoroTimer() {
  const { t } = useTranslation();
  const {
    time,
    mode,
    isActive,
    switchMode,
    toggleTimer,
    resetSession,
    formatTime,
  } = usePomodoro();

  const timeString = formatTime(time);
  const [minutes, seconds] = timeString.split(':');

  return (
    <motion.div 
      className="flex flex-col items-center gap-6 p-6 border rounded-xl bg-background/80 backdrop-blur-sm shadow-lg w-full"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Tabs value={mode} onValueChange={(value) => switchMode(value as any)} className="w-full max-w-xs">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pomodoro">{t('pomodoro.tabs.pomodoro')}</TabsTrigger>
          <TabsTrigger value="shortBreak">{t('pomodoro.tabs.shortBreak')}</TabsTrigger>
          <TabsTrigger value="longBreak">{t('pomodoro.tabs.longBreak')}</TabsTrigger>
        </TabsList>
      </Tabs>
      
      <div className="font-mono text-8xl font-bold tracking-tighter text-foreground">
        <AnimatedDigit digit={minutes[0]} />
        <AnimatedDigit digit={minutes[1]} />
        :
        <AnimatedDigit digit={seconds[0]} />
        <AnimatedDigit digit={seconds[1]} />
      </div>
      
      <div className="flex items-center gap-4">
        <Button size="lg" variant="secondary" onClick={resetSession} className="w-28">
          <RotateCcw className="mr-2 h-4 w-4" />
          {t('pomodoro.resetButton')}
        </Button>
        <Button size="lg" onClick={toggleTimer} className="w-48 text-lg font-bold">
          {isActive ? (
            <>
              <Pause className="mr-2 h-5 w-5" /> {t('pomodoro.pauseButton')}
            </>
          ) : (
            <>
              <Play className="mr-2 h-5 w-5" /> {t('pomodoro.startButton')}
            </>
          )}
        </Button>
      </div>
    </motion.div>
  );
}