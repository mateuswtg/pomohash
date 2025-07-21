import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';
import { showError } from '@/utils/toast';
import { Tag } from '@/components/pomodoro/TaskItem';
import { useTranslation } from 'react-i18next';

interface TagManagerProps {
  taskId: string;
  listId: string;
  assignedTags: Tag[];
  onTagsUpdate: () => void;
}

const tagColors = [
  '#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e', '#10b981',
  '#14b8a6', '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6',
  '#a855f7', '#d946ef', '#ec4899', '#f43f5e'
];

const getRandomColor = () => tagColors[Math.floor(Math.random() * tagColors.length)];

export function TagManager({ taskId, listId, assignedTags, onTagsUpdate }: TagManagerProps) {
  const { t } = useTranslation();
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [inputValue, setInputValue] = useState('');

  const fetchAllTags = useCallback(async () => {
    const { data, error } = await supabase.from('tags').select('*').eq('list_id', listId);
    if (error) {
      showError('Erro ao buscar tags do projeto.');
    } else {
      setAllTags(data);
    }
  }, [listId]);

  useEffect(() => {
    fetchAllTags();
  }, [fetchAllTags]);

  const handleAddTag = async (tag: Tag) => {
    const { error } = await supabase.from('task_tags').insert({ task_id: taskId, tag_id: tag.id });
    if (error) {
      showError('Erro ao adicionar tag.');
    } else {
      onTagsUpdate();
    }
  };

  const handleRemoveTag = async (tagId: string) => {
    const { error } = await supabase.from('task_tags').delete().eq('task_id', taskId).eq('tag_id', tagId);
    if (error) {
      showError('Erro ao remover tag.');
    } else {
      onTagsUpdate();
    }
  };

  const handleCreateAndAddTag = async () => {
    if (!inputValue.trim()) return;
    const newTagName = inputValue.trim();
    
    const { data, error } = await supabase
      .from('tags')
      .insert({ list_id: listId, name: newTagName, color: getRandomColor() })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') { // Unique constraint violation
        const existingTag = allTags.find(t => t.name.toLowerCase() === newTagName.toLowerCase());
        if (existingTag) handleAddTag(existingTag);
      } else {
        showError('Erro ao criar tag.');
      }
    } else if (data) {
      await handleAddTag(data);
      fetchAllTags(); // Refresh the list of all tags
    }
    setInputValue('');
  };

  const unassignedTags = allTags.filter(tag => !assignedTags.some(assigned => assigned.id === tag.id));

  return (
    <div className="space-y-2">
      <Command className="border rounded-lg">
        <CommandInput 
          placeholder={t('tagManager.placeholder')}
          value={inputValue}
          onValueChange={setInputValue}
          onKeyDown={(e) => e.key === 'Enter' && handleCreateAndAddTag()}
        />
        <CommandList>
          <CommandEmpty>
            {inputValue.trim() ? t('tagManager.createPrompt', { tag: inputValue.trim() }) : t('tagManager.empty')}
          </CommandEmpty>
          <CommandGroup>
            {unassignedTags.map((tag) => (
              <CommandItem
                key={tag.id}
                onSelect={() => {
                  handleAddTag(tag);
                  setInputValue('');
                }}
                className="cursor-pointer"
              >
                <div className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: tag.color }} />
                {tag.name}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
      {assignedTags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {assignedTags.map(tag => (
            <Badge key={tag.id} style={{ backgroundColor: tag.color, color: '#fff' }} className="flex items-center gap-1">
              {tag.name}
              <button onClick={() => handleRemoveTag(tag.id)} className="rounded-full hover:bg-black/20">
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}