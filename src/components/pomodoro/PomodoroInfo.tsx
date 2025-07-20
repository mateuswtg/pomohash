import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { HelpCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useSettings } from "@/context/SettingsContext";
import { showSuccess } from "@/utils/toast";

export function PomodoroInfo() {
  const { t } = useTranslation();
  const { applyRecommendedSettings } = useSettings();

  const handleApplySettings = () => {
    applyRecommendedSettings();
    showSuccess(t('pomodoroInfo.recommendedApplied'));
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon">
          <HelpCircle className="h-5 w-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96" align="end">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">{t('pomodoroInfo.title')}</h4>
            <p className="text-sm text-muted-foreground break-words">
              {t('pomodoroInfo.description')}
            </p>
          </div>
          <div className="text-sm text-muted-foreground space-y-2 break-words">
            <p>{t('pomodoroInfo.explanation')}</p>
            <ul className="list-disc list-inside space-y-1">
              <li>{t('pomodoroInfo.step1')}</li>
              <li>{t('pomodoroInfo.step2')}</li>
              <li>{t('pomodoroInfo.step3')}</li>
              <li>{t('pomodoroInfo.step4')}</li>
            </ul>
          </div>
          <div className="p-3 bg-muted/50 rounded-lg">
            <h5 className="font-semibold text-sm mb-2">{t('pomodoroInfo.recommendedTitle')}</h5>
            <p className="text-sm text-muted-foreground mb-3 break-words">
              {t('pomodoroInfo.recommendedText')}
            </p>
            <Button onClick={handleApplySettings} className="w-full">{t('pomodoroInfo.applyButton')}</Button>
          </div>
          <div className="grid gap-2">
            <h5 className="font-medium">{t('pomodoroInfo.shortcuts.title')}</h5>
            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
              <li><span className="font-semibold">{t('pomodoroInfo.shortcuts.spacebar.key')}</span> - {t('pomodoroInfo.shortcuts.spacebar.action')}</li>
              <li><span className="font-semibold">{t('pomodoroInfo.shortcuts.n.key')}</span> - {t('pomodoroInfo.shortcuts.n.action')}</li>
            </ul>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}