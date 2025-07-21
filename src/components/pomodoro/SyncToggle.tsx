import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

interface SyncToggleProps {
  isSynced: boolean;
  onToggle: (synced: boolean) => void;
  disabled?: boolean;
}

export function SyncToggle({ isSynced, onToggle, disabled }: SyncToggleProps) {
  const { t } = useTranslation();
  
  return (
    <div className={cn(
      "flex items-center justify-between rounded-lg border p-3 transition-all",
      disabled && "opacity-50 cursor-not-allowed"
    )}>
      <div>
        <Label htmlFor="sync-timer" className="font-semibold text-sm">
          {t('syncToggle.title', 'Sincronizar Timer')}
        </Label>
        <p className="text-xs text-muted-foreground">
          {isSynced 
            ? t('syncToggle.syncedDescription', 'Seu timer está sincronizado com a lista.') 
            : t('syncToggle.localDescription', 'Você está usando seu timer local.')
          }
        </p>
      </div>
      <Switch
        id="sync-timer"
        checked={isSynced}
        onCheckedChange={onToggle}
        disabled={disabled}
      />
    </div>
  );
}