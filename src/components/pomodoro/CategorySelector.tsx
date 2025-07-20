import { useState } from 'react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CategorySelectorProps {
  allCategories: string[];
  value: string;
  onChange: (value: string) => void;
}

export function CategorySelector({ allCategories, value, onChange }: CategorySelectorProps) {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const handleSelect = (currentValue: string) => {
    onChange(currentValue);
    setInputValue('');
    setOpen(false);
  };

  const handleCreate = () => {
    if (inputValue.trim()) {
      onChange(inputValue.trim());
      setInputValue('');
      setOpen(false);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          {value || "Selecione uma categoria..."}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
        <Command>
          <CommandInput 
            placeholder="Buscar ou criar categoria..."
            value={inputValue}
            onValueChange={setInputValue}
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
          />
          <CommandList>
            <CommandEmpty>
              {inputValue.trim() ? `Pressione Enter para criar "${inputValue.trim()}"` : "Nenhuma categoria encontrada."}
            </CommandEmpty>
            <CommandGroup>
              {allCategories.map((category) => (
                <CommandItem
                  key={category}
                  value={category}
                  onSelect={handleSelect}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === category ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {category}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}