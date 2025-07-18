import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Check, HelpCircle } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useSettings } from '@/context/SettingsContext';

export function PomodoroInfo() {
  const { applyRecommendedSettings } = useSettings();
  const [isApplied, setIsApplied] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleApply = () => {
    applyRecommendedSettings();
    setIsApplied(true);
  };

  const handleClose = () => {
    setIsOpen(false);
    // Reset the "Applied!" state after the popover closes
    setTimeout(() => setIsApplied(false), 300);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon">
          <HelpCircle className="h-5 w-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96" align="end">
        <div className="p-1">
            <div className="space-y-2 mb-4">
                <h4 className="font-medium leading-none">O que é a Técnica Pomodoro?</h4>
                <p className="text-sm text-muted-foreground">
                Uma técnica de gerenciamento de tempo para melhorar o foco e a produtividade.
                </p>
            </div>
            <div className="prose prose-sm sm:prose-base prose-invert text-foreground/80 max-w-none mb-4">
                <p>
                A técnica consiste em dividir o trabalho em intervalos focados, tradicionalmente de 25 minutos, separados por pausas curtas.
                </p>
                <ul>
                <li><strong>Foco (Pomodoro):</strong> Trabalhe em uma única tarefa sem interrupções.</li>
                <li><strong>Pausa Curta:</strong> Após um Pomodoro, faça uma pausa de 5 minutos.</li>
                <li><strong>Pausa Longa:</strong> Após quatro Pomodoros, faça uma pausa mais longa, de 15 a 30 minutos.</li>
                </ul>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between gap-2 pt-4 border-t">
                <Button 
                onClick={handleApply} 
                variant={isApplied ? "default" : "outline"}
                className={`transition-colors ${isApplied ? 'bg-green-600 hover:bg-green-700' : ''}`}
                >
                {isApplied && <Check className="mr-2 h-4 w-4" />}
                {isApplied ? 'Configuração Aplicada!' : 'Usar Tempo Recomendado'}
                </Button>
                <Button onClick={handleClose}>Entendi!</Button>
            </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}