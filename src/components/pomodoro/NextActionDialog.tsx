import { Button } from "@/components/ui/button";
import { ModernModal, ModalHeader, ModalTitle, ModalDescription, ModalBody } from "@/components/ui/ModernModal";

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
    <ModernModal isOpen={isOpen} onClose={() => onOpenChange(false)}>
        <ModalHeader>
          <ModalTitle>
            {isBreak ? 'Pausa Concluída!' : 'Sessão de Foco Concluída!'}
          </ModalTitle>
          <ModalDescription>
            Ótimo trabalho! O que você gostaria de fazer agora?
          </ModalDescription>
        </ModalHeader>
        <ModalBody>
          <div className="flex flex-col gap-3">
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
        </ModalBody>
    </ModernModal>
  );
}