import { usePomodoro } from '@/context/PomodoroContext';
import { Button } from '../ui/button';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '../ui/tabs';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { AnimatedDigit } from './AnimatedDigit';

export function PomodoroTimer() {
  const { t } = useTranslation();
  const { time, mode, isActive, switchMode, toggleTimer, formatTime } = usePomodoro();

  const timeString = formatTime(time);
  const [minutes, seconds] = timeString.split(':');

  const handleReset = () => {
    switchMode(mode);
  };

  return (
    <motion.div 
      className="flex flex-col items-center gap-4"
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
      <div className="text-8xl font-bold font-mono text-foreground tabular-nums tracking-tighter">
        {minutes.split('').map((digit, index) => <AnimatedDigit key={index} digit={digit} />)}
        :
        {seconds.split('').map((digit, index) => <AnimatedDigit key={index} digit={digit} />)}
      </div>
      <div className="flex items-center gap-4">
        <Button 
          size="lg" 
          onClick={toggleTimer} 
          className="w-40 rounded-full text-lg shadow-lg shadow-primary/30"
        >
          {isActive ? <Pause className="mr-2 h-5 w-5" /> : <Play className="mr-2 h-5 w-5" />}
          {isActive ? t('pomodoro.pauseButton') : t('pomodoro.startButton')}
        </Button>
        <Button size="icon" variant="ghost" onClick={handleReset} className="h-12 w-12">
          <RotateCcw className="h-6 w-6" />
        </Button>
      </div>
    </motion.div>
  );
}