import { usePomodoro } from '@/context/PomodoroContext';
import { Button } from '../ui/button';
import { Play, Pause, RotateCcw, BarChart3 } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '../ui/tabs';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';

export function MiniPomodoro() {
  const { t } = useTranslation();
  const {
    time,
    mode,
    isActive,
    pomodoros,
    stats,
    switchMode,
    toggleTimer,
    resetSession,
    formatTime,
  } = usePomodoro();

  const timeString = formatTime(time);
  const progress = mode === 'pomodoro' ? 
    ((25 * 60 - time) / (25 * 60)) * 100 : 
    ((5 * 60 - time) / (5 * 60)) * 100;

  return (
    <motion.div 
      className="flex items-center gap-4 p-3 border rounded-xl bg-background/95 backdrop-blur-sm shadow-lg"
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
    >
      {/* Indicador de progresso circular */}
      <div className="relative w-16 h-16">
        <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 64 64">
          <circle
            cx="32"
            cy="32"
            r="28"
            stroke="currentColor"
            strokeWidth="4"
            fill="none"
            className="text-muted-foreground/20"
          />
          <circle
            cx="32"
            cy="32"
            r="28"
            stroke="currentColor"
            strokeWidth="4"
            fill="none"
            strokeDasharray={`${2 * Math.PI * 28}`}
            strokeDashoffset={`${2 * Math.PI * 28 * (1 - progress / 100)}`}
            className={`transition-all duration-1000 ${
              mode === 'pomodoro' ? 'text-primary' : 'text-green-500'
            }`}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-mono font-bold">{timeString}</span>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Tabs value={mode} onValueChange={(value) => switchMode(value as any)} className="w-full">
          <TabsList className="grid w-full grid-cols-3 h-7">
            <TabsTrigger value="pomodoro" className="text-xs px-1 h-6">
              {t('pomodoro.tabs.pomodoro')}
            </TabsTrigger>
            <TabsTrigger value="shortBreak" className="text-xs px-1 h-6">
              {t('pomodoro.tabs.shortBreak')}
            </TabsTrigger>
            <TabsTrigger value="longBreak" className="text-xs px-1 h-6">
              {t('pomodoro.tabs.longBreak')}
            </TabsTrigger>
          </TabsList>
        </Tabs>
        
        <div className="flex items-center gap-1">
          <Button size="icon" variant="ghost" onClick={toggleTimer} className="h-8 w-8">
            {isActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
          <Button size="icon" variant="ghost" onClick={resetSession} className="h-8 w-8">
            <RotateCcw className="h-4 w-4" />
          </Button>
          
          {/* Estatísticas */}
          <Popover>
            <PopoverTrigger asChild>
              <Button size="icon" variant="ghost" className="h-8 w-8">
                <BarChart3 className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64" align="end">
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">Estatísticas</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="text-center p-2 bg-muted/50 rounded">
                    <div className="font-bold text-lg text-primary">{pomodoros}</div>
                    <div className="text-xs text-muted-foreground">Hoje</div>
                  </div>
                  <div className="text-center p-2 bg-muted/50 rounded">
                    <div className="font-bold text-lg text-green-600">{stats.streak}</div>
                    <div className="text-xs text-muted-foreground">Sequência</div>
                  </div>
                  <div className="text-center p-2 bg-muted/50 rounded">
                    <div className="font-bold text-lg text-blue-600">{stats.totalPomodoros}</div>
                    <div className="text-xs text-muted-foreground">Total</div>
                  </div>
                  <div className="text-center p-2 bg-muted/50 rounded">
                    <div className="font-bold text-lg text-purple-600">{Math.round(stats.totalFocusTime / 60)}h</div>
                    <div className="text-xs text-muted-foreground">Foco</div>
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </motion.div>
  );
}