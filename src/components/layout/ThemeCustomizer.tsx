import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { themes } from '@/lib/themes';
import { useTheme } from '@/context/ThemeProvider';
import { hexToHSL, generateSecondaryColor } from '@/lib/utils';
import { Palette } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

export function ThemeCustomizer() {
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
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon">
          <Palette className="h-5 w-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">{t('themeCustomizer.title')}</h4>
            <p className="text-sm text-muted-foreground">
              {t('themeCustomizer.description')}
            </p>
          </div>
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
        </div>
      </PopoverContent>
    </Popover>
  );
}