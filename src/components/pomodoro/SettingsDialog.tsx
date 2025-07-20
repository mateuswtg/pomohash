import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useState, useEffect } from 'react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { useTranslation } from 'react-i18next';

export interface PomodoroSettings {
  pomodoro: number;
  shortBreak: number;
  longBreak: number;
  cycleMode: 'auto' | 'confirm' | 'single';
  soundEnabled: boolean;
  browserNotificationsEnabled: boolean;
}

interface SettingsDialogProps {
  settings: PomodoroSettings;
  onSave: (newSettings: PomodoroSettings) => void;
  children: React.ReactNode;
}

export function SettingsDialog({ settings, onSave, children }: SettingsDialogProps) {
  const { t } = useTranslation();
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
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <div className="cursor-pointer h-10 w-10 flex items-center justify-center">
          {children}
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">{t('settingsDialog.title')}</h4>
          </div>
          <div className="grid gap-6 pt-4">
            <div>
              <h4 className="font-semibold text-sm text-muted-foreground mb-2">{t('settingsDialog.durationLabel')}</h4>
              <div className="grid grid-cols-3 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="pomodoro">{t('settingsDialog.pomodoroLabel')}</Label>
                  <Input id="pomodoro" type="number" value={currentSettings.pomodoro} onChange={(e) => setCurrentSettings({ ...currentSettings, pomodoro: Number(e.target.value) })} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="shortBreak">{t('settingsDialog.shortBreakLabel')}</Label>
                  <Input id="shortBreak" type="number" value={currentSettings.shortBreak} onChange={(e) => setCurrentSettings({ ...currentSettings, shortBreak: Number(e.target.value) })} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="longBreak">{t('settingsDialog.longBreakLabel')}</Label>
                  <Input id="longBreak" type="number" value={currentSettings.longBreak} onChange={(e) => setCurrentSettings({ ...currentSettings, longBreak: Number(e.target.value) })} />
                </div>
              </div>
            </div>
            <div className="border-t pt-6">
              <h4 className="font-semibold text-sm text-muted-foreground mb-2">{t('settingsDialog.cycleModeLabel')}</h4>
              <RadioGroup value={currentSettings.cycleMode} onValueChange={(value: 'auto' | 'confirm' | 'single') => setCurrentSettings({ ...currentSettings, cycleMode: value })} className="gap-4">
                <div className="flex items-center space-x-2"><RadioGroupItem value="auto" id="auto" /><Label htmlFor="auto" className="font-normal">{t('settingsDialog.cycleModeAuto')}</Label></div>
                <div className="flex items-center space-x-2"><RadioGroupItem value="confirm" id="confirm" /><Label htmlFor="confirm" className="font-normal">{t('settingsDialog.cycleModeConfirm')}</Label></div>
                <div className="flex items-center space-x-2"><RadioGroupItem value="single" id="single" /><Label htmlFor="single" className="font-normal">{t('settingsDialog.cycleModeSingle')}</Label></div>
              </RadioGroup>
            </div>
            <div className="flex items-center justify-between pt-6 border-t">
              <Label htmlFor="soundEnabled" className="font-semibold">{t('settingsDialog.soundLabel')}</Label>
              <Switch id="soundEnabled" checked={currentSettings.soundEnabled} onCheckedChange={(checked) => setCurrentSettings({ ...currentSettings, soundEnabled: checked })} />
            </div>
            <div className="flex items-center justify-between pt-6 border-t">
              <Label htmlFor="browserNotificationsEnabled" className="font-semibold">{t('settingsDialog.browserNotificationLabel')}</Label>
              <Switch id="browserNotificationsEnabled" checked={currentSettings.browserNotificationsEnabled} onCheckedChange={(checked) => {
                if (checked && Notification.permission !== 'granted') {
                  Notification.requestPermission();
                }
                setCurrentSettings({ ...currentSettings, browserNotificationsEnabled: checked })
              }} />
            </div>
            <div className="flex justify-end pt-4">
              <Button type="button" onClick={handleSave}>{t('settingsDialog.saveButton')}</Button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}