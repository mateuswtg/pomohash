import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSettings, PomodoroSettings } from '@/context/SettingsContext';
import { showSuccess } from '@/utils/toast';
import { timerSounds } from '@/lib/sounds';

export function PomodoroSettingsComponent() {
  const { t } = useTranslation();
  const { settings, setSettings } = useSettings();
  const [currentSettings, setCurrentSettings] = useState<PomodoroSettings>(settings);

  useEffect(() => {
    setCurrentSettings(settings);
  }, [settings]);

  const handleSave = () => {
    setSettings(currentSettings);
    showSuccess(t('settingsDialog.saveSuccess'));
  };

  return (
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
      <div className="grid grid-cols-2 gap-6 pt-6 border-t">
        <div className="flex items-center justify-between">
          <Label htmlFor="soundEnabled" className="font-semibold">{t('settingsDialog.soundLabel')}</Label>
          <Switch id="soundEnabled" checked={currentSettings.soundEnabled} onCheckedChange={(checked) => setCurrentSettings({ ...currentSettings, soundEnabled: checked })} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="timerSound">Som do Alarme</Label>
          <Select
            value={currentSettings.timerSound}
            onValueChange={(value) => setCurrentSettings({ ...currentSettings, timerSound: value })}
            disabled={!currentSettings.soundEnabled}
          >
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {timerSounds.map(sound => (
                <SelectItem key={sound.id} value={sound.url}>{sound.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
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
  );
}