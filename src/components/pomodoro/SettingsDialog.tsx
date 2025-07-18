import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useState, useEffect } from 'react';
import { ModernModal, ModalHeader, ModalTitle, ModalBody, ModalFooter } from '@/components/ui/ModernModal';

export interface PomodoroSettings {
  pomodoro: number;
  shortBreak: number;
  longBreak: number;
  cycleMode: 'auto' | 'confirm' | 'single';
  soundEnabled: boolean;
}

interface SettingsDialogProps {
  settings: PomodoroSettings;
  onSave: (newSettings: PomodoroSettings) => void;
  children: React.ReactNode;
}

export function SettingsDialog({ settings, onSave, children }: SettingsDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentSettings, setCurrentSettings] = useState(settings);

  useEffect(() => {
    setCurrentSettings(settings);
  }, [settings]);

  const handleSave = () => {
    onSave(currentSettings);
    setIsOpen(false);
  };

  return (
    <>
      <div onClick={() => setIsOpen(true)} className="cursor-pointer h-10 w-10 flex items-center justify-center">
        {children}
      </div>
      <ModernModal isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <ModalHeader>
          <ModalTitle>Configurações do Timer</ModalTitle>
        </ModalHeader>
        <ModalBody>
          <div className="grid gap-6">
            <div>
              <h4 className="font-semibold text-sm text-muted-foreground mb-2">DURAÇÃO (MINUTOS)</h4>
              <div className="grid grid-cols-3 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="pomodoro">Pomodoro</Label>
                  <Input
                    id="pomodoro"
                    type="number"
                    value={currentSettings.pomodoro}
                    onChange={(e) => setCurrentSettings({ ...currentSettings, pomodoro: Number(e.target.value) })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="shortBreak">Pausa Curta</Label>
                  <Input
                    id="shortBreak"
                    type="number"
                    value={currentSettings.shortBreak}
                    onChange={(e) => setCurrentSettings({ ...currentSettings, shortBreak: Number(e.target.value) })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="longBreak">Pausa Longa</Label>
                  <Input
                    id="longBreak"
                    type="number"
                    value={currentSettings.longBreak}
                    onChange={(e) => setCurrentSettings({ ...currentSettings, longBreak: Number(e.target.value) })}
                  />
                </div>
              </div>
            </div>

            <div className="border-t pt-6">
              <h4 className="font-semibold text-sm text-muted-foreground mb-2">MODO DE CICLO</h4>
              <RadioGroup 
                  value={currentSettings.cycleMode} 
                  onValueChange={(value: 'auto' | 'confirm' | 'single') => setCurrentSettings({ ...currentSettings, cycleMode: value })}
                  className="gap-4"
                >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="auto" id="auto" />
                  <Label htmlFor="auto" className="font-normal">Automático</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="confirm" id="confirm" />
                  <Label htmlFor="confirm" className="font-normal">Com Confirmação</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="single" id="single" />
                  <Label htmlFor="single" className="font-normal">Único</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="flex items-center justify-between pt-6 border-t">
              <Label htmlFor="soundEnabled" className="font-semibold">Ativar som de notificação?</Label>
              <Switch
                id="soundEnabled"
                checked={currentSettings.soundEnabled}
                onCheckedChange={(checked) => setCurrentSettings({ ...currentSettings, soundEnabled: checked })}
              />
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button type="button" onClick={handleSave}>Salvar</Button>
        </ModalFooter>
      </ModernModal>
    </>
  );
}