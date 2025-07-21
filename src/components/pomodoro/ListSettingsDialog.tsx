import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { TaskList } from './TodoList';
import { supabase } from '@/integrations/supabase/client';
import { showError, showSuccess } from '@/utils/toast';
import { PomodoroSettings } from '@/context/SettingsContext';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { useTranslation } from 'react-i18next';

interface ListSettingsDialogProps {
  list: TaskList;
  children: React.ReactNode;
  onSettingsChange: () => void;
  pomodoroSettings: PomodoroSettings;
}

export function ListSettingsDialog({ list, children, onSettingsChange, pomodoroSettings }: ListSettingsDialogProps) {
  const { t } = useTranslation();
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
      const { error: stateError } = await supabase.from('shared_timer_states').insert({ list_id: list.id, time_remaining: pomodoroSettings.pomodoro * 60 });
      if (stateError && stateError.code !== '23505') {
        showError(t('listSettingsDialog.errorInitSharedTimer', { message: stateError.message }));
        setIsSaving(false);
        return;
      }
    }
    const { error } = await supabase.from('task_lists').update({ shared_timer_enabled: sharedTimerEnabled, members_can_control_timer: sharedTimerEnabled ? membersCanControl : false }).eq('id', list.id);
    setIsSaving(false);
    if (error) {
      showError(t('listSettingsDialog.errorSaveSettings', { message: error.message }));
    } else {
      showSuccess(t('listSettingsDialog.successSaveSettings'));
      onSettingsChange();
      setIsOpen(false);
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">{t('listSettingsDialog.title')}</h4>
            <p className="text-sm text-muted-foreground">{t('listSettingsDialog.description')}</p>
          </div>
          <div className="grid gap-4 pt-2">
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <Label htmlFor="shared-timer" className="font-semibold text-sm">{t('listSettingsDialog.sharedTimerLabel')}</Label>
                <p className="text-xs text-muted-foreground">{t('listSettingsDialog.sharedTimerDescription')}</p>
              </div>
              <Switch id="shared-timer" checked={sharedTimerEnabled} onCheckedChange={setSharedTimerEnabled} />
            </div>
            <div className={`flex items-center justify-between rounded-lg border p-3 transition-opacity ${!sharedTimerEnabled ? 'opacity-50' : ''}`}>
              <div>
                <Label htmlFor="members-control" className="font-semibold text-sm">{t('listSettingsDialog.membersControlLabel')}</Label>
                <p className="text-xs text-muted-foreground">{t('listSettingsDialog.membersControlDescription')}</p>
              </div>
              <Switch id="members-control" checked={membersCanControl} onCheckedChange={setMembersCanControl} disabled={!sharedTimerEnabled} />
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <Button onClick={handleSave} disabled={isSaving} data-gtm-id="submit-save-list-settings">{isSaving ? t('listSettingsDialog.savingButton') : t('listSettingsDialog.saveButton')}</Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}