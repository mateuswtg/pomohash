import { useState, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TodoList, TaskList } from './TodoList';
import { SettingsDialog, PomodoroSettings } from './SettingsDialog';
import { Settings, HelpCircle, Share2, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import { EditableText } from '@/components/ui/EditableText';
import useLocalStorage from '@/hooks/useLocalStorage';
import { useAuth } from '@/context/AuthContext';
import { Link } from 'react-router-dom';
import { AnimatedDigit } from './AnimatedDigit';
import { PomodoroInfoDialog } from './PomodoroInfoDialog';
import { NextActionDialog } from './NextActionDialog';
import { usePomodoroTimer } from '@/hooks/usePomodoroTimer';
import { ShareListDialog } from './ShareListDialog';
import { ListSettingsDialog } from './ListSettingsDialog';
import { ListMembersManager } from './ListMembersManager';
import { ModernModal, ModalHeader, ModalTitle } from '../ui/ModernModal';

interface PomodoroAppProps {
  activeList: TaskList | null;
  onAddTask: (taskText: string) => void;
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onUpdateTask: (taskId: string, updates: Partial<any>) => void;
  onRenameList: (newName: string) => void;
  onListSettingsChange: () => void;
}

export function PomodoroApp({
  activeList,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onUpdateTask,
  onRenameList,
  onListSettingsChange,
}: PomodoroAppProps) {
  const { user } = useAuth();
  const [settings, setSettings] = useLocalStorage<PomodoroSettings>('pomodoro-settings', {
    pomodoro: 25,
    shortBreak: 5,
    longBreak: 15,
    cycleMode: 'auto',
    soundEnabled: true,
  });
  const [sessionTitle, setSessionTitle] = useState('Sessão');
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [isMembersOpen, setIsMembersOpen] = useState(false);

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
  } = usePomodoroTimer(settings, activeList);

  useEffect(() => {
    document.title = `${formatTime(currentTime)} - ${currentMode === 'pomodoro' ? 'Foco' : 'Pausa'}`;
  }, [currentTime, currentMode, formatTime]);

  const handleSaveSettings = (newSettings: PomodoroSettings) => setSettings(newSettings);
  const handleApplyRecommended = (recommended: Partial<PomodoroSettings>) => {
    setSettings(prev => ({ ...prev, ...recommended }));
  };

  const timeString = formatTime(currentTime);

  if (!activeList) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Selecione uma lista para começar ou crie uma nova.</p>
      </div>
    );
  }

  return (
    <div className="relative z-20 w-full max-w-md mx-auto p-4">
      <Card className="bg-background/50 border-border/50 backdrop-blur-lg shadow-2xl">
        <CardContent className="flex flex-col items-center gap-6 p-6">
          <div className="w-full flex justify-end items-center gap-2">
             {user && (
              <>
                <Button variant="ghost" size="icon" onClick={() => setIsMembersOpen(true)}>
                  <Users className="h-5 w-5 text-muted-foreground" />
                </Button>
                {activeList.owner_id === user.id && (
                  <>
                    <ListSettingsDialog list={activeList} pomodoroSettings={settings} onSettingsChange={onListSettingsChange}>
                      <Button variant="ghost" size="icon">
                        <Settings className="h-5 w-5 text-muted-foreground" />
                      </Button>
                    </ListSettingsDialog>
                    <ShareListDialog list={activeList}>
                      <Button variant="ghost" size="icon">
                        <Share2 className="h-5 w-5 text-muted-foreground" />
                      </Button>
                    </ShareListDialog>
                  </>
                )}
              </>
            )}
            <Button variant="ghost" size="icon" onClick={() => setIsInfoOpen(true)}>
              <HelpCircle className="h-5 w-5 text-muted-foreground" />
            </Button>
            <SettingsDialog settings={settings} onSave={handleSaveSettings}>
              <Button variant="ghost" size="icon"><Settings className="h-5 w-5 text-muted-foreground hover:text-foreground transition-colors" /></Button>
            </SettingsDialog>
          </div>
          
          <Tabs value={currentMode} onValueChange={(value) => switchMode(value as 'pomodoro' | 'shortBreak' | 'longBreak')} className="w-full">
            <TabsList className="grid w-full grid-cols-3" style={{ pointerEvents: controlsDisabled ? 'none' : 'auto', opacity: controlsDisabled ? 0.7 : 1 }}>
              <TabsTrigger value="pomodoro">Pomodoro</TabsTrigger>
              <TabsTrigger value="shortBreak">Pausa Curta</TabsTrigger>
              <TabsTrigger value="longBreak">Pausa Longa</TabsTrigger>
            </TabsList>
          </Tabs>
          
          <div className="relative w-64 h-64 md:w-72 md:h-72 flex items-center justify-center">
            <motion.div key={currentMode} initial={{ opacity: 0 }} animate={{ opacity: 0.1, scale: 1 }} className={`absolute w-full h-full rounded-full bg-primary ${currentMode === 'shortBreak' ? 'bg-secondary' : ''} ${currentMode === 'longBreak' ? 'bg-accent' : ''}`} />
            <div className="absolute w-full h-full flex items-center justify-center text-7xl md:text-8xl font-bold tracking-tighter text-foreground tabular-nums">
              {timeString.split('').map((char, index) => char === ':' ? <span key={index}>:</span> : <AnimatedDigit key={index} digit={char} />)}
            </div>
          </div>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="w-full">
            <Button onClick={toggleTimer} disabled={controlsDisabled} className={`w-full text-2xl font-bold py-8 rounded-lg transition-all duration-300 ${currentIsActive ? 'bg-muted text-muted-foreground hover:bg-muted/80' : 'bg-primary text-primary-foreground hover:bg-primary/90'}`}>
              {currentIsActive ? 'PAUSAR' : 'INICIAR'}
            </Button>
          </motion.div>

          <div className="text-lg text-muted-foreground flex items-center gap-2">
            <EditableText initialValue={sessionTitle} onSave={setSessionTitle} className="text-lg text-muted-foreground" inputClassName="text-lg" />
            <span>#{currentPomodoros + 1}</span>
          </div>
          
          <div className="w-full space-y-4">
            <TodoList list={activeList} onAddTask={onAddTask} onToggleTask={onToggleTask} onDeleteTask={onDeleteTask} onUpdateTask={onUpdateTask} onRenameList={onRenameList} />
            {!user && (
               <div className="text-center text-muted-foreground text-sm pt-6 border-t mt-4">
                <p className="mb-2">Gostando do app? <Link to="/login" className="underline text-primary">Faça login</Link> ou <Link to="/signup" className="underline text-primary">crie uma conta</Link> para salvar suas tarefas e acessá-las de qualquer lugar.</p>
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
      <PomodoroInfoDialog 
        isOpen={isInfoOpen}
        onOpenChange={setIsInfoOpen}
        onApplyRecommended={handleApplyRecommended}
      />
      <ModernModal isOpen={isMembersOpen} onClose={() => setIsMembersOpen(false)}>
        <ModalHeader>
          <ModalTitle>Membros da Lista</ModalTitle>
        </ModalHeader>
        <ListMembersManager list={activeList} onClose={() => setIsMembersOpen(false)} />
      </ModernModal>
    </div>
  );
}