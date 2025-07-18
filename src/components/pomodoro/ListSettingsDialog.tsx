import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { TaskList } from './TodoList';
import { supabase } from '@/integrations/supabase/client';
import { showError, showSuccess } from '@/utils/toast';
import { PomodoroSettings } from './SettingsDialog';
import { ModernModal, ModalHeader, ModalTitle, ModalDescription, ModalBody, ModalFooter } from '@/components/ui/ModernModal';

interface ListSettingsDialogProps {
  list: TaskList;
  children: React.ReactNode;
  onSettingsChange: () => void;
  pomodoroSettings: PomodoroSettings;
}

export function ListSettingsDialog({ list, children, onSettingsChange, pomodoroSettings }: ListSettingsDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [sharedTimerEnabled, setSharedTimerEnabled] = useState(list.shared_timer_enabled || false);
  const [membersCanControl, setMembersCanControl] = useState(list.members_can_control_timer || false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSharedTimerEnabled(list.shared_timer_enabled || false);
      setMembersCanControl(list.members_can_control_timer || false);
    }
  }, [list, isOpen]);

  const handleSave = async () => {
    setIsSaving(true);

    if (sharedTimerEnabled && !list.shared_timer_enabled) {
      const { error: stateError } = await supabase
        .from('shared_timer_states')
        .insert({
          list_id: list.id,
          time_remaining: pomodoroSettings.pomodoro * 60,
        });
      if (stateError && stateError.code !== '23505') {
        showError(`Erro ao iniciar timer compartilhado: ${stateError.message}`);
        setIsSaving(false);
        return;
      }
    }

    const { error } = await supabase
      .from('task_lists')
      .update({
        shared_timer_enabled: sharedTimerEnabled,
        members_can_control_timer: sharedTimerEnabled ? membersCanControl : false,
      })
      .eq('id', list.id);

    setIsSaving(false);
    if (error) {
      showError(`Erro ao salvar configurações: ${error.message}`);
    } else {
      showSuccess('Configurações salvas!');
      onSettingsChange();
      setIsOpen(false);
    }
  };

  return (
    <>
      <div onClick={() => setIsOpen(true)}>{children}</div>
      <ModernModal isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <ModalHeader>
          <ModalTitle>Configurações da Lista "{list.name}"</ModalTitle>
          <ModalDescription>
            Gerencie as opções de colaboração para esta lista.
          </ModalDescription>
        </ModalHeader>
        <ModalBody>
          <div className="space-y-6">
            <div className="flex items-center justify-between rounded-lg border border-border p-4">
              <div>
                <Label htmlFor="shared-timer" className="font-semibold">Timer Compartilhado</Label>
                <p className="text-sm text-muted-foreground">
                  Sincronizar o timer para todos os membros.
                </p>
              </div>
              <Switch
                id="shared-timer"
                checked={sharedTimerEnabled}
                onCheckedChange={setSharedTimerEnabled}
              />
            </div>
            <div className={`flex items-center justify-between rounded-lg border border-border p-4 transition-opacity ${!sharedTimerEnabled ? 'opacity-50' : ''}`}>
              <div>
                <Label htmlFor="members-control" className="font-semibold">Membros podem controlar</Label>
                <p className="text-sm text-muted-foreground">
                  Permitir que membros iniciem, pausem e mudem os modos.
                </p>
              </div>
              <Switch
                id="members-control"
                checked={membersCanControl}
                onCheckedChange={setMembersCanControl}
                disabled={!sharedTimerEnabled}
              />
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>Cancelar</Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Salvando...' : 'Salvar'}
          </Button>
        </ModalFooter>
      </ModernModal>
    </>
  );
}