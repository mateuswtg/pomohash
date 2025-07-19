import { Button } from "@/components/ui/button";
import { ModernModal, ModalHeader, ModalTitle, ModalDescription, ModalBody } from "@/components/ui/ModernModal";
import { useTranslation } from 'react-i18next';

type Mode = 'pomodoro' | 'shortBreak' | 'longBreak';

interface NextActionDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  currentMode: Mode;
  onSelectAction: (mode: Mode) => void;
}

export function NextActionDialog({ isOpen, onOpenChange, currentMode, onSelectAction }: NextActionDialogProps) {
  const { t } = useTranslation();
  const isBreak = currentMode === 'shortBreak' || currentMode === 'longBreak';

  return (
    <ModernModal isOpen={isOpen} onClose={() => onOpenChange(false)}>
        <ModalHeader>
          <ModalTitle>
            {isBreak ? t('nextActionDialog.breakTitle') : t('nextActionDialog.focusTitle')}
          </ModalTitle>
          <ModalDescription>
            {t('nextActionDialog.description')}
          </ModalDescription>
        </ModalHeader>
        <ModalBody>
          <div className="flex flex-col gap-3">
            {isBreak ? (
              <Button size="lg" onClick={() => onSelectAction('pomodoro')}>
                {t('nextActionDialog.startFocus')}
              </Button>
            ) : (
              <>
                <Button size="lg" onClick={() => onSelectAction('shortBreak')}>
                  {t('nextActionDialog.startShortBreak')}
                </Button>
                <Button size="lg" variant="secondary" onClick={() => onSelectAction('longBreak')}>
                  {t('nextActionDialog.startLongBreak')}
                </Button>
                <Button size="lg" variant="outline" onClick={() => onSelectAction('pomodoro')}>
                  {t('nextActionDialog.continueFocus')}
                </Button>
              </>
            )}
          </div>
        </ModalBody>
    </ModernModal>
  );
}