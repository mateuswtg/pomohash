import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogClose,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check } from 'lucide-react';
import { PomodoroSettings } from './SettingsDialog';

interface PomodoroInfoDialogProps {
  onApplyRecommended: (recommendedSettings: Partial<PomodoroSettings>) => void;
  children: React.ReactNode;
}

const recommendedSettings = {
  pomodoro: 25,
  shortBreak: 5,
  longBreak: 15,
};

export function PomodoroInfoDialog({ onApplyRecommended, children }: PomodoroInfoDialogProps) {
  const [isApplied, setIsApplied] = useState(false);

  const handleApply = () => {
    onApplyRecommended(recommendedSettings);
    setIsApplied(true);
  };

  return (
    <Dialog onOpenChange={(open) => !open && setIsApplied(false)}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>O que é a Técnica Pomodoro?</DialogTitle>
          <DialogDescription>
            Uma técnica de gerenciamento de tempo para melhorar o foco e a produtividade.
          </DialogDescription>
        </DialogHeader>
        <div className="prose prose-invert text-sm text-foreground/80 max-w-none py-4">
          <p>
            A técnica consiste em dividir o trabalho em intervalos focados, tradicionalmente de 25 minutos, separados por pausas curtas.
          </p>
          <ul>
            <li><strong>Foco (Pomodoro):</strong> Trabalhe em uma única tarefa sem interrupções.</li>
            <li><strong>Pausa Curta:</strong> Após um Pomodoro, faça uma pausa de 5 minutos.</li>
            <li><strong>Pausa Longa:</strong> Após quatro Pomodoros, faça uma pausa mais longa, de 15 a 30 minutos.</li>
          </ul>
          <p>
            Isso ajuda a combater a procrastinação e a manter a mente fresca.
          </p>
        </div>
        <DialogFooter className="sm:justify-between gap-2 flex-col sm:flex-row">
          <Button 
            onClick={handleApply} 
            variant={isApplied ? "default" : "outline"}
            className={`transition-colors ${isApplied ? 'bg-green-600 hover:bg-green-700' : ''}`}
          >
            {isApplied && <Check className="mr-2 h-4 w-4" />}
            {isApplied ? 'Configuração Aplicada!' : 'Usar Tempo Recomendado (25/5/15)'}
          </Button>
          <DialogClose asChild>
            <Button>Estou pronto para ser produtivo!</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}