import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type Mode = 'pomodoro' | 'shortBreak' | 'longBreak';

interface NextActionDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  currentMode: Mode;
  onSelectAction: (mode: Mode) => void;
}

export function NextActionDialog({ isOpen, onOpenChange, currentMode, onSelectAction }: NextActionDialogProps) {
  const isBreak = currentMode === 'shortBreak' || currentMode === 'longBreak';

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent onInteractOutside={(e) => e.preventDefault()} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isBreak ? 'Pausa Concluída!' : 'Sessão de Foco Concluída!'}
          </DialogTitle>
          <DialogDescription>
            Ótimo trabalho! O que você gostaria de fazer agora?
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-3 pt-4">
          {isBreak ? (
            <Button size="lg" onClick={() => onSelectAction('pomodoro')}>
              Iniciar Sessão de Foco
            </Button>
          ) : (
            <>
              <Button size="lg" onClick={() => onSelectAction('shortBreak')}>
                Iniciar Pausa Curta
              </Button>
              <Button size="lg" variant="secondary" onClick={() => onSelectAction('longBreak')}>
                Iniciar Pausa Longa
              </Button>
               <Button size="lg" variant="outline" onClick={() => onSelectAction('pomodoro')}>
                Continuar Focado (outro Pomodoro)
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}