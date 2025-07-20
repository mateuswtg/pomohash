import { useState, useEffect } from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { themes } from '@/lib/themes';
import { useTheme } from '@/context/ThemeProvider';
import { hexToHSL, generateSecondaryColor, parseHslString, hslToHex } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

export function ThemeSettings() {
  const { t } = useTranslation();
  const { theme: currentTheme, setTheme } = useTheme();
  
  const [customPrimaryHex, setCustomPrimaryHex] = useState(() => {
    const hsl = parseHslString(currentTheme.primary);
    return hsl ? hslToHex(hsl.h, hsl.s, hsl.l) : '#22c55e';
  });

  useEffect(() => {
    const hsl = parseHslString(currentTheme.primary);
    setCustomPrimaryHex(hsl ? hslToHex(hsl.h, hsl.s, hsl.l) : '#22c55e');
  }, [currentTheme]);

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
    'Padrão': t('themeSettings.themeDefault'),
    'Oceano': t('themeSettings.themeOcean'),
    'Floresta': t('themeSettings.themeForest'),
    'Pôr do Sol': t('themeSettings.themeSunset'),
    'Lavanda': t('themeSettings.themeLavender'),
    'Monocromático': t('themeSettings.themeMono'),
    'Rosa': t('themeSettings.themePink'),
    'Cyberpunk': t('themeSettings.themeCyberpunk'),
    'Halloween': t('themeSettings.themeHalloween'),
    'Terroso': t('themeSettings.themeEarthy'),
    'Matte': t('themeSettings.themeMatte'),
    'Pastel': t('themeSettings.themePastel'),
    'Vampiro': t('themeSettings.themeVampire'),
    'Synthwave': t('themeSettings.themeSynthwave'),
    'Profundezas': t('themeSettings.themeDepths'),
    'Ártico': t('themeSettings.themeArctic'),
    'Dourado': t('themeSettings.themeGolden'),
  };

  return (
    <div className="grid gap-6 pt-4">
      <div>
        <h4 className="font-semibold text-xs text-muted-foreground mb-3 uppercase tracking-wider">{t('themeSettings.themesLabel')}</h4>
        <div className="grid grid-cols-4 gap-2">
          {themes.map((theme) => (
            <div key={theme.name} className="flex flex-col items-center gap-2 cursor-pointer" onClick={() => setTheme(theme)} data-gtm-id={`select-theme-${theme.name.toLowerCase()}`}>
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
        <h4 className="font-semibold text-xs text-muted-foreground mb-3 uppercase tracking-wider">{t('themeSettings.customColorLabel')}</h4>
        <div className="space-y-2">
          <Label htmlFor="primary-color" className="text-sm">{t('themeSettings.primaryColorLabel')}</Label>
          <Input id="primary-color" type="color" value={customPrimaryHex} onChange={(e) => handleColorChange(e.target.value)} className="h-10 p-1 w-full" />
        </div>
      </div>
    </div>
  );
}