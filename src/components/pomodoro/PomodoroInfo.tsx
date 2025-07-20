import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { HelpCircle } from "lucide-react";
import { useTranslation } from "react-i18next";

export function PomodoroInfo() {
  const { t } = useTranslation();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon">
          <HelpCircle className="h-5 w-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">{t('pomodoroInfo.title')}</h4>
            <p className="text-sm text-muted-foreground">
              {t('pomodoroInfo.description')}
            </p>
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