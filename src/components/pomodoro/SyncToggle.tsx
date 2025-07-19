import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

interface SyncToggleProps {
  isSynced: boolean;
  onToggle: (synced: boolean) => void;
  disabled?: boolean;
}

export function SyncToggle({ isSynced, onToggle, disabled }: SyncToggleProps) {
  return (
    <div className={cn(
      "flex items-center justify-between rounded-lg border p-3 transition-all",
      // Feature is temporarily disabled per user request.
      "opacity-50 cursor-not-allowed"
    )}>
      <div>
        <Label htmlFor="sync-timer" className="font-semibold text-sm">Sincronizar Timer</Label>
        <p className="text-xs text-muted-foreground">
          {isSynced ? "Seu timer está sincronizado com a lista." : "Você está usando seu timer local."}
        </p>
      </div>
      <Switch
        id="sync-timer"
        checked={isSynced}
        onCheckedChange={onToggle}
        // Feature is temporarily disabled per user request.
        disabled={true}
      />
    </div>
  );
}