import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TaskList } from '@/components/pomodoro/TodoList';
import { useTranslation } from 'react-i18next';

interface FocusListSelectorProps {
  lists: TaskList[];
  activeListId: string | null;
  onSelectList: (listId: string) => void;
}

export function FocusListSelector({ lists, activeListId, onSelectList }: FocusListSelectorProps) {
  const { t } = useTranslation();

  return (
    <div className="w-full max-w-md mx-auto">
      <Select value={activeListId || ''} onValueChange={onSelectList}>
        <SelectTrigger className="w-full bg-background/80 backdrop-blur-sm">
          <SelectValue placeholder={t('focusListSelector.placeholder', 'Selecione uma lista para focar...')} />
        </SelectTrigger>
        <SelectContent>
          {lists.map(list => (
            <SelectItem key={list.id} value={list.id}>
              {list.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}