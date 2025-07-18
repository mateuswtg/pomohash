import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Check } from 'lucide-react';
import { PomodoroSettings } from './SettingsDialog';
import { ModernModal, ModalHeader, ModalTitle, ModalDescription, ModalBody, ModalFooter } from '@/components/ui/ModernModal';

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
  const [isOpen, setIsOpen] = useState(false);
  const [isApplied, setIsApplied] = useState(false);

  const handleApply = () => {
    onApplyRecommended(recommendedSettings);
    setIsApplied(true);
  };

  const handleClose = () => {
    setIsOpen(false);
    // Reset applied state after a short delay to allow the modal to close
    setTimeout(() => setIsApplied(false), 300);
  };

  return (
    <>
      <div onClick={() => setIsOpen(true)} className="cursor-pointer h-10 w-10 flex items-center justify-center">
        {children}
      </div>
      <ModernModal isOpen={isOpen} onClose={handleClose}>
        <ModalHeader>
          <ModalTitle>O que é a Técnica Pomodoro?</ModalTitle>
          <ModalDescription>
            Uma técnica de gerenciamento de tempo para melhorar o foco e a produtividade.
          </ModalDescription>
        </ModalHeader>
        <ModalBody>
          <div className="prose prose-sm sm:prose-base prose-invert text-foreground/80 max-w-none">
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
        </ModalBody>
        <ModalFooter className="sm:justify-between gap-2 flex-col sm:flex-row">
          <Button 
            onClick={handleApply} 
            variant={isApplied ? "default" : "outline"}
            className={`transition-colors ${isApplied ? 'bg-green-600 hover:bg-green-700' : ''}`}
          >
            {isApplied && <Check className="mr-2 h-4 w-4" />}
            {isApplied ? 'Configuração Aplicada!' : 'Usar Tempo Recomendado (25/5/15)'}
          </Button>
          <Button onClick={handleClose}>Estou pronto para ser produtivo!</Button>
        </ModalFooter>
      </ModernModal>
    </>
  );
}