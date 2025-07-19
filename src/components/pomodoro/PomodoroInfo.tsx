import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Check, HelpCircle } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useSettings } from '@/context/SettingsContext';
import { useTranslation } from 'react-i18next';

export function PomodoroInfo() {
  const { t } = useTranslation();
  const { applyRecommendedSettings } = useSettings();
  const [isApplied, setIsApplied] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleApply = () => {
    applyRecommendedSettings();
    setIsApplied(true);
  };

  const handleClose = () => {
    setIsOpen(false);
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
                <h4 className="font-medium leading-none">{t('pomodoroInfo.title')}</h4>
                <p className="text-sm text-muted-foreground">
                  {t('pomodoroInfo.description')}
                </p>
            </div>
            <div className="prose prose-sm sm:prose-base prose-invert text-foreground/80 max-w-none mb-4">
                <p>
                  {t('pomodoroInfo.body')}
                </p>
                <ul>
                  <li><strong>{t('pomodoroInfo.focusItem').split(':')[0]}:</strong>{t('pomodoroInfo.focusItem').split(':')[1]}</li>
                  <li><strong>{t('pomodoroInfo.shortBreakItem').split(':')[0]}:</strong>{t('pomodoroInfo.shortBreakItem').split(':')[1]}</li>
                  <li><strong>{t('pomodoroInfo.longBreakItem').split(':')[0]}:</strong>{t('pomodoroInfo.longBreakItem').split(':')[1]}</li>
                </ul>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between gap-2 pt-4 border-t">
                <Button 
                onClick={handleApply} 
                variant={isApplied ? "default" : "outline"}
                className={`transition-colors ${isApplied ? 'bg-green-600 hover:bg-green-700' : ''}`}
                >
                {isApplied && <Check className="mr-2 h-4 w-4" />}
                {isApplied ? t('pomodoroInfo.appliedButton') : t('pomodoroInfo.applyButton')}
                </Button>
                <Button onClick={handleClose}>{t('pomodoroInfo.closeButton')}</Button>
            </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}