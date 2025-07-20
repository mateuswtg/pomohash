import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useState, useEffect } from 'react';
import { useSettings, PomodoroSettings } from '@/context/SettingsContext';
import { showSuccess } from '@/utils/toast';
import { themes } from '@/lib/themes';
import { useTheme } from '@/context/ThemeProvider';
import { hexToHSL, generateSecondaryColor } from '@/lib/utils';
import { cn } from '@/lib/utils';

function PomodoroSettingsComponent() {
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
  );
}

function ThemeSettings() {
  const { t } = useTranslation();
  const { theme: currentTheme, setTheme, mode, setMode } = useTheme();
  const [customPrimaryHex, setCustomPrimaryHex] = useState('#E53E3E');

  const handleColorChange = (hex: string) => {
    setCustomPrimaryHex(hex);
    const primaryHsl = hexToHSL(hex);
    if (primaryHsl) {
      const secondaryHsl = generateSecondaryColor(primaryHsl);
      setTheme({
        name: 'Custom',
        primary: primaryHsl,
        secondary: secondaryHsl,
      });
    }
  };

  const themeTranslations: { [key: string]: string } = {
    'Padrão': t('themeCustomizer.themeDefault'),
    'Oceano': t('themeCustomizer.themeOcean'),
    'Floresta': t('themeCustomizer.themeForest'),
    'Pôr do Sol': t('themeCustomizer.themeSunset'),
    'Lavanda': t('themeCustomizer.themeLavender'),
    'Monocromático': t('themeCustomizer.themeMono'),
    'Rosa': t('themeCustomizer.themePink'),
  };

  return (
    <div className="grid gap-6 pt-4">
      <div className="flex items-center justify-between rounded-lg border p-3">
        <Label htmlFor="dark-mode" className="font-semibold text-sm">{t('themeCustomizer.darkModeLabel')}</Label>
        <Switch
          id="dark-mode"
          checked={mode === 'dark'}
          onCheckedChange={(checked) => setMode(checked ? 'dark' : 'light')}
        />
      </div>
      <div>
        <h4 className="font-semibold text-xs text-muted-foreground mb-3 uppercase tracking-wider">{t('themeCustomizer.themesLabel')}</h4>
        <div className="grid grid-cols-4 gap-2">
          {themes.map((theme) => (
            <div key={theme.name} className="flex flex-col items-center gap-2 cursor-pointer" onClick={() => setTheme(theme)}>
              <div className={cn("h-10 w-10 rounded-full flex items-center justify-center border-2", currentTheme.name === theme.name ? "border-primary" : "border-transparent")}>
                <div className="h-8 w-8 rounded-full flex overflow-hidden">
                  <div style={{ background: `hsl(${theme.primary})` }} className="w-1/2 h-full" />
                  <div style={{ background: `hsl(${theme.secondary})` }} className="w-1/2 h-full" />
                </div>
              </div>
              <span className="text-xs text-muted-foreground">{themeTranslations[theme.name] || theme.name}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t pt-4">
        <h4 className="font-semibold text-xs text-muted-foreground mb-3 uppercase tracking-wider">{t('themeCustomizer.customColorLabel')}</h4>
        <div className="space-y-2">
          <Label htmlFor="primary-color" className="text-sm">{t('themeCustomizer.primaryColorLabel')}</Label>
          <Input id="primary-color" type="color" value={customPrimaryHex} onChange={(e) => handleColorChange(e.target.value)} className="h-10 p-1 w-full" />
        </div>
      </div>
    </div>
  );
}

export function SettingsPage() {
  const { t } = useTranslation();
  const location = useLocation();
  const defaultTab = location.state?.defaultTab || 'pomodoro';

  return (
    <div className="container mx-auto max-w-3xl py-10 px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{t('settings.title', 'Configurações')}</h1>
        <Link to="/" className="text-sm text-primary hover:underline">
          {t('settings.backToApp', 'Voltar ao app')}
        </Link>
      </div>
      <Tabs defaultValue={defaultTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="pomodoro">{t('settings.pomodoro.title', 'Pomodoro')}</TabsTrigger>
          <TabsTrigger value="appearance">{t('settings.appearance.title', 'Aparência')}</TabsTrigger>
        </TabsList>
        <TabsContent value="pomodoro" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('settings.pomodoro.title', 'Pomodoro')}</CardTitle>
              <CardDescription>{t('settings.pomodoro.description', 'Ajuste os tempos de foco e pausa.')}</CardDescription>
            </CardHeader>
            <CardContent>
              <PomodoroSettingsComponent />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="appearance" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('settings.appearance.title', 'Aparência')}</CardTitle>
              <CardDescription>{t('settings.appearance.description', 'Personalize as cores e o tema do aplicativo.')}</CardDescription>
            </CardHeader>
            <CardContent>
              <ThemeSettings />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default SettingsPage;