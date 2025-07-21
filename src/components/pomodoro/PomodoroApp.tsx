import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTaskList } from '@/context/TaskListContext';
import { TodoList } from '@/components/pomodoro/TodoList';
import { Skeleton } from '@/components/ui/skeleton';

const POMODORO_DURATION = 25 * 60;
const SHORT_BREAK_DURATION = 5 * 60;
const LONG_BREAK_DURATION = 15 * 60;

type Mode = 'pomodoro' | 'shortBreak' | 'longBreak';

export function PomodoroApp() {
  const { 
    activeList, 
    handleAddTask, 
    handleToggleTask, 
    handleDeleteTask, 
    handleArchiveTask,
    handleArchiveCompleted,
    handleUpdateTask,
    handleRenameList,
    loading 
  } = useTaskList();

  const [mode, setMode] = useState<Mode>('pomodoro');
  const [time, setTime] = useState(POMODORO_DURATION);
  const [isActive, setIsActive] = useState(false);
  const [pomodoros, setPomodoros] = useState(0);

  const getDuration = useCallback((currentMode: Mode) => {
    switch (currentMode) {
      case 'pomodoro': return POMODORO_DURATION;
      case 'shortBreak': return SHORT_BREAK_DURATION;
      case 'longBreak': return LONG_BREAK_DURATION;
      default: return POMODORO_DURATION;
    }
  }, []);

  const switchMode = useCallback((newMode: Mode) => {
    setMode(newMode);
    setIsActive(false);
    setTime(getDuration(newMode));
  }, [getDuration]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && time > 0) {
      interval = setInterval(() => setTime((prevTime) => prevTime - 1), 1000);
    } else if (time === 0 && isActive) {
      setIsActive(false);
      if (mode === 'pomodoro') {
        const newPomodoroCount = pomodoros + 1;
        setPomodoros(newPomodoroCount);
        const nextMode = newPomodoroCount % 4 === 0 ? 'longBreak' : 'shortBreak';
        switchMode(nextMode);
      } else {
        switchMode('pomodoro');
      }
    }
    return () => { if (interval) clearInterval(interval); };
  }, [isActive, time, mode, pomodoros, getDuration, switchMode]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  useEffect(() => {
    const taskText = activeList?.tasks.find(t => !t.completed)?.text || "Pomodoro";
    document.title = `${formatTime(time)} - ${isActive ? taskText : (mode === 'pomodoro' ? 'Foco' : 'Pausa')}`;
  }, [time, mode, isActive, activeList]);

  const toggleTimer = () => setIsActive(!isActive);

  const modeClasses = {
    pomodoro: { background: 'bg-red-500/10', button: 'bg-red-500 hover:bg-red-600 text-white' },
    shortBreak: { background: 'bg-sky-500/10', button: 'bg-sky-500 hover:bg-sky-600 text-white' },
    longBreak: { background: 'bg-emerald-500/10', button: 'bg-emerald-500 hover:bg-emerald-600 text-white' },
  };

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row items-start justify-center p-4 gap-8 bg-background">
      <div className="w-full md:w-1/2 lg:w-1/3">
        <div className={`transition-colors duration-500 rounded-lg`}>
          <div className="w-full max-w-md mx-auto">
            <Card className="border-none shadow-2xl bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-center text-3xl font-bold text-primary">Pomodoro</CardTitle>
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
                <Button onClick={toggleTimer} className={`w-full text-3xl font-bold py-8 rounded-lg shadow-lg transform hover:scale-105 transition-transform ${modeClasses[mode].button}`}>
                  {isActive ? 'PAUSAR' : 'INICIAR'}
                </Button>
                <div className="text-center">
                  <p className="text-lg text-muted-foreground">#{pomodoros + 1}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <div className="w-full md:w-1/2 lg:w-2/3">
        {loading && !activeList ? (
          <div className="space-y-4 p-4 bg-card rounded-lg">
            <Skeleton className="h-10 w-1/2" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        ) : (
          <TodoList
            activeList={activeList}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onArchiveTask={handleArchiveTask}
            onArchiveCompleted={handleArchiveCompleted}
            onUpdateTask={handleUpdateTask}
            onRenameList={handleRenameList}
          />
        )}
      </div>
    </div>
  );
}