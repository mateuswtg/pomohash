import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TodoList } from './TodoList';
import { SettingsDialog, PomodoroSettings } from './SettingsDialog';
import { Settings } from 'lucide-react';

type Mode = 'pomodoro' | 'shortBreak' | 'longBreak';

export function PomodoroApp() {
  const [settings, setSettings] = useState<PomodoroSettings>({
    pomodoro: 25,
    shortBreak: 5,
    longBreak: 15,
    autoStart: false,
  });

  const [mode, setMode] = useState<Mode>('pomodoro');
  const [time, setTime] = useState(settings.pomodoro * 60);
  const [isActive, setIsActive] = useState(false);
  const [pomodoros, setPomodoros] = useState(0);

  const getDuration = useCallback((currentMode: Mode) => {
    switch (currentMode) {
      case 'pomodoro':
        return settings.pomodoro * 60;
      case 'shortBreak':
        return settings.shortBreak * 60;
      case 'longBreak':
        return settings.longBreak * 60;
      default:
        return settings.pomodoro * 60;
    }
  }, [settings]);

  const switchMode = useCallback((newMode: Mode, autoStartNext = false) => {
    setMode(newMode);
    setTime(getDuration(newMode));
    setIsActive(autoStartNext);
  }, [getDuration]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isActive && time > 0) {
      interval = setInterval(() => {
        setTime((prevTime) => prevTime - 1);
      }, 1000);
    } else if (time === 0 && isActive) {
      if (mode === 'pomodoro') {
        const newPomodoroCount = pomodoros + 1;
        setPomodoros(newPomodoroCount);
        const nextMode = newPomodoroCount % 4 === 0 ? 'longBreak' : 'shortBreak';
        switchMode(nextMode, settings.autoStart);
      } else {
        switchMode('pomodoro', settings.autoStart);
      }
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isActive, time, mode, pomodoros, settings.autoStart, switchMode]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  useEffect(() => {
    document.title = `${formatTime(time)} - ${mode === 'pomodoro' ? 'Foco' : 'Pausa'}`;
  }, [time, mode]);

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const handleSaveSettings = (newSettings: PomodoroSettings) => {
    setSettings(newSettings);
    if (!isActive) {
      if (mode === 'pomodoro') {
        setTime(newSettings.pomodoro * 60);
      } else if (mode === 'shortBreak') {
        setTime(newSettings.shortBreak * 60);
      } else if (mode === 'longBreak') {
        setTime(newSettings.longBreak * 60);
      }
    }
  };

  const modeClasses = {
    pomodoro: {
      background: 'bg-red-500/10',
      button: 'bg-red-500 hover:bg-red-600 text-white',
    },
    shortBreak: {
      background: 'bg-sky-500/10',
      button: 'bg-sky-500 hover:bg-sky-600 text-white',
    },
    longBreak: {
      background: 'bg-emerald-500/10',
      button: 'bg-emerald-500 hover:bg-emerald-600 text-white',
    },
  };

  return (
    <div className={`min-h-screen w-full flex flex-col items-center justify-center transition-colors duration-500 ${modeClasses[mode].background}`}>
      <div className="w-full max-w-md mx-auto p-4">
        <Card className="border-none shadow-2xl bg-card/80 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center p-6">
            <div className="flex-1"></div>
            <CardTitle className="text-3xl font-bold text-primary">Pomodoro</CardTitle>
            <div className="flex-1 flex justify-end">
              <SettingsDialog settings={settings} onSave={handleSaveSettings}>
                  <Button variant="ghost" size="icon">
                      <Settings className="h-5 w-5" />
                  </Button>
              </SettingsDialog>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-8 pt-2">
            <Tabs value={mode} onValueChange={(value) => switchMode(value as Mode)} className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="pomodoro">Pomodoro</TabsTrigger>
                <TabsTrigger value="shortBreak">Pausa Curta</TabsTrigger>
                <TabsTrigger value="longBreak">Pausa Longa</TabsTrigger>
              </TabsList>
            </Tabs>
            
            <div className="text-8xl md:text-9xl font-bold tracking-tighter text-primary">
              {formatTime(time)}
            </div>

            <Button 
              onClick={toggleTimer} 
              className={`w-full text-3xl font-bold py-8 rounded-lg shadow-lg transform hover:scale-105 transition-transform ${modeClasses[mode].button}`}
            >
              {isActive ? 'PAUSAR' : 'INICIAR'}
            </Button>

            <div className="text-center">
                <p className="text-lg text-muted-foreground">#{pomodoros + 1}</p>
            </div>
            <TodoList />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}