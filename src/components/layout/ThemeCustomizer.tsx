import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { themes, Theme } from '@/lib/themes';
import { useTheme } from '@/context/ThemeProvider';
import { hexToHSL } from '@/lib/utils';
import { Check, Palette } from 'lucide-react';
import { ModernModal, ModalHeader, ModalTitle, ModalDescription, ModalBody, ModalFooter } from '@/components/ui/ModernModal';
import { cn } from '@/lib/utils';

export function ThemeCustomizer() {
  const { theme: currentTheme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [customPrimary, setCustomPrimary] = useState('#E53E3E'); // Default to a red similar to the original
  const [customSecondary, setCustomSecondary] = useState('#805AD5'); // Default to a purple similar to the original

  const handleApplyCustom = () => {
    const primaryHsl = hexToHSL(customPrimary);
    const secondaryHsl = hexToHSL(customSecondary);
    if (primaryHsl && secondaryHsl) {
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
          <ModalTitle>Personalizar Tema</ModalTitle>
          <ModalDescription>Escolha um tema ou defina suas próprias cores.</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <div className="space-y-6">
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
              <h4 className="font-semibold text-sm text-muted-foreground mb-3">CORES PERSONALIZADAS</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="primary-color">Cor Primária</Label>
                  <Input id="primary-color" type="color" value={customPrimary} onChange={(e) => setCustomPrimary(e.target.value)} className="h-12 p-1" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="secondary-color">Cor Secundária</Label>
                  <Input id="secondary-color" type="color" value={customSecondary} onChange={(e) => setCustomSecondary(e.target.value)} className="h-12 p-1" />
                </div>
              </div>
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button onClick={handleApplyCustom}>
            <Check className="mr-2 h-4 w-4" />
            Aplicar Cores Personalizadas
          </Button>
        </ModalFooter>
      </ModernModal>
    </>
  );
}