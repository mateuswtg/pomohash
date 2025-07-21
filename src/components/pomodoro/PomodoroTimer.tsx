import { usePomodoro } from '@/context/PomodoroContext';
import { Button } from '@/components/ui/button';
import { Play, Pause, RotateCcw, BarChart3, Maximize, Minimize, Settings } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { AnimatedDigit } from '@/components/pomodoro/AnimatedDigit';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useView } from '@/context/ViewContext';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useNavigate } from 'react-router-dom';

export function PomodoroTimer() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {
    time,
    mode,
    isActive,
    pomodoros,
    stats,
    switchMode,
    toggleTimer,
    resetSession,
    resetStats,
    formatTime,
  } = usePomodoro();
  const { viewMode, setViewMode } = useView();

  const timeString = formatTime(time);
  const [minutes, seconds] = timeString.split(':');

  const formatFocusTime = (totalSeconds: number) => {
    const totalMinutes = totalSeconds / 60;
    if (totalMinutes < 60) {
      return `${Math.floor(totalMinutes)}m`;
    }
    const hours = totalMinutes / 60;
    if (hours < 10) {
      return `${hours.toFixed(1)}h`;
    }
    return `${Math.round(hours)}h`;
  };

  const getModeColor = (currentMode: string) => {
    switch (currentMode) {
      case 'pomodoro': return 'text-red-500';
      case 'shortBreak': return 'text-green-500';
      case 'longBreak': return 'text-blue-500';
      default: return 'text-foreground';
    }
  };

  const handleGoToSettings = () => {
    navigate('/settings', { state: { defaultTab: 'pomodoro' } });
  };

  return (
    <motion.div 
      className="flex flex-col items-center gap-6 p-6 border rounded-xl bg-background/80 backdrop-blur-sm shadow-lg w-full"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="w-full flex items-center gap-2">
        <Tabs value={mode} onValueChange={(value) => switchMode(value as any)} className="flex-grow">
          <TabsList>
            <TabsTrigger value="pomodoro" className="data-[state=active]:text-red-500" data-gtm-id="select-mode-pomodoro">
              {t('pomodoro.tabs.pomodoro')}
            </TabsTrigger>
            <TabsTrigger value="shortBreak" className="data-[state=active]:text-green-500" data-gtm-id="select-mode-shortBreak">
              {t('pomodoro.tabs.shortBreak')}
            </TabsTrigger>
            <TabsTrigger value="longBreak" className="data-[state=active]:text-blue-500" data-gtm-id="select-mode-longBreak">
              {t('pomodoro.tabs.longBreak')}
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <Button variant="ghost" size="icon" onClick={handleGoToSettings} data-gtm-id="click-timer-settings">
          <Settings className="h-5 w-5" />
        </Button>
      </div>
      
      <div className={`font-sans text-7xl sm:text-8xl font-bold tracking-tight transition-colors ${getModeColor(mode)}`}>
        <AnimatedDigit digit={minutes[0]} />
        <AnimatedDigit digit={minutes[1]} />
        <span className="animate-pulse">:</span>
        <AnimatedDigit digit={seconds[0]} />
        <AnimatedDigit digit={seconds[1]} />
      </div>
      
      <div className="flex items-center justify-center gap-4 w-full">
        <Button 
          size="lg" 
          variant="secondary" 
          onClick={resetSession} 
          className="w-24 sm:w-28"
          disabled={isActive}
          data-gtm-id="click-timer-reset"
        >
          <RotateCcw className="mr-2 h-4 w-4" />
          {t('pomodoro.resetButton')}
        </Button>
        <Button 
          size="lg" 
          onClick={toggleTimer} 
          className="w-40 sm:w-48 text-lg font-bold shadow-lg hover:shadow-xl transition-shadow"
          data-gtm-id="click-timer-toggle"
        >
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
        <div className="flex items-center">
          <Popover>
            <PopoverTrigger asChild>
              <Button size="icon" variant="ghost" className="h-12 w-12" data-gtm-id="open-stats-popover">
                <BarChart3 className="h-6 w-6" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64" align="end">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="font-semibold text-sm">{t('stats.title')}</h4>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-6 w-6" data-gtm-id="open-resetstats-dialog">
                        <RotateCcw className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>{t('stats.resetTitle')}</AlertDialogTitle>
                        <AlertDialogDescription>{t('stats.resetDescription')}</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>{t('sidebar.deleteListDialog.cancel')}</AlertDialogCancel>
                        <AlertDialogAction onClick={resetStats} className="bg-destructive text-destructive-foreground hover:bg-destructive/90" data-gtm-id="submit-resetstats">
                          {t('stats.resetConfirm')}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="text-center p-2 bg-muted/50 rounded">
                    <div className="font-bold text-lg text-primary">{pomodoros}</div>
                    <div className="text-xs text-muted-foreground">{t('stats.today')}</div>
                  </div>
                  <div className="text-center p-2 bg-muted/50 rounded">
                    <div className="font-bold text-lg text-green-600">{stats.streak}</div>
                    <div className="text-xs text-muted-foreground">{t('stats.streak')}</div>
                  </div>
                  <div className="text-center p-2 bg-muted/50 rounded">
                    <div className="font-bold text-lg text-blue-600">{stats.totalPomodoros}</div>
                    <div className="text-xs text-muted-foreground">{t('stats.total')}</div>
                  </div>
                  <div className="text-center p-2 bg-muted/50 rounded">
                    <div className="font-bold text-lg text-purple-600">{formatFocusTime(stats.totalFocusTime)}</div>
                    <div className="text-xs text-muted-foreground">{t('stats.focus')}</div>
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>
          {viewMode === 'default' ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="icon" variant="ghost" className="h-12 w-12" data-gtm-id="open-viewmode-menu">
                  <Maximize className="h-6 w-6" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => setViewMode('timerOnly')} data-gtm-id="select-viewmode-timerOnly">
                  {t('viewModes.timerOnly', 'Timer em Foco')}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setViewMode('focus')} data-gtm-id="select-viewmode-focus">
                  {t('viewModes.focus', 'Modo Foco')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button size="icon" variant="ghost" className="h-12 w-12" onClick={() => setViewMode('default')} data-gtm-id="select-viewmode-default">
              <Minimize className="h-6 w-6" />
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}