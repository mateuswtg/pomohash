import { useState } from "react";
import { PomodoroApp } from "@/components/pomodoro/PomodoroApp";
import { Header } from "@/components/layout/Header";
import { GridBackground } from "@/components/layout/GridBackground";
import { PomodoroSettings } from "@/components/pomodoro/SettingsDialog";
import useLocalStorage from "@/hooks/useLocalStorage";

const Index = () => {
  const [isInfoDialogOpen, setIsInfoDialogOpen] = useState(false);
  const [settings, setSettings] = useLocalStorage<PomodoroSettings>('pomodoro-settings', {
    pomodoro: 25,
    shortBreak: 5,
    longBreak: 15,
    cycleMode: 'auto',
    soundEnabled: true,
  });

  const handleApplyRecommendedSettings = (recommended: Partial<PomodoroSettings>) => {
    setSettings(prev => ({ ...prev, ...recommended }));
  };

  return (
    <GridBackground>
      <Header onInfoClick={() => setIsInfoDialogOpen(true)} />
      <PomodoroApp 
        isInfoDialogOpen={isInfoDialogOpen}
        onInfoDialogOpenChange={setIsInfoDialogOpen}
        onApplyRecommendedSettings={handleApplyRecommendedSettings}
        settings={settings}
        setSettings={setSettings}
      />
    </GridBackground>
  );
};

export default Index;