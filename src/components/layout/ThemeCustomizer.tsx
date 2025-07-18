import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { themes } from '@/lib/themes';
import { useTheme } from '@/context/ThemeProvider';
import { hexToHSL, generateSecondaryColor } from '@/lib/utils';
import { Palette } from 'lucide-react';
import { ModernModal, ModalHeader, ModalTitle, ModalDescription, ModalBody } from '@/components/ui/ModernModal';
import { cn } from '@/lib/utils';

export function ThemeCustomizer() {
  const { theme: currentTheme, setTheme, mode, setMode } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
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

  return (
    <>
      <Button variant="ghost" size="icon" onClick={() => setIsOpen(true)}>
        <Palette className="h-5 w-5" />
      </Button>
      <ModernModal isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <ModalHeader>
          <ModalTitle>Personalizar Aparência</ModalTitle>
          <ModalDescription>Escolha um tema, mude as cores e alterne entre modo claro e escuro.</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <div className="space-y-6">
            <div className="flex items-center justify-between rounded-lg border p-4">
              <Label htmlFor="dark-mode" className="font-semibold">Modo Escuro</Label>
              <Switch
                id="dark-mode"
                checked={mode === 'dark'}
                onCheckedChange={(checked) => setMode(checked ? 'dark' : 'light')}
              />
            </div>
            <div>
              <h4 className="font-semibold text-sm text-muted-foreground mb-3">TEMAS PRÉ-DEFINIDOS</h4>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                {themes.map((theme) => (
                  <div key={theme.name} className="flex flex-col items-center gap-2 cursor-pointer" onClick={() => setTheme(theme)}>
                    <div className={cn("h-12 w-12 rounded-full flex items-center justify-center border-2", currentTheme.name === theme.name ? "border-foreground" : "border-transparent")}>
                      <div className="h-10 w-10 rounded-full flex overflow-hidden">
                        <div style={{ background: `hsl(${theme.primary})` }} className="w-1/2 h-full" />
                        <div style={{ background: `hsl(${theme.secondary})` }} className="w-1/2 h-full" />
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">{theme.name}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="border-t pt-6">
              <h4 className="font-semibold text-sm text-muted-foreground mb-3">COR PERSONALIZADA</h4>
              <div className="space-y-2">
                <Label htmlFor="primary-color">Cor Primária</Label>
                <Input id="primary-color" type="color" value={customPrimaryHex} onChange={(e) => handleColorChange(e.target.value)} className="h-12 p-1 w-full" />
              </div>
            </div>
          </div>
        </ModalBody>
      </ModernModal>
    </>
  );
}