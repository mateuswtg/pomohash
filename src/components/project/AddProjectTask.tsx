import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarIcon, Plus } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Task } from '@/components/pomodoro/TaskItem';
import { TaskList } from '@/components/pomodoro/TodoList';
import { useTranslation } from 'react-i18next';

interface AddProjectTaskProps {
  list: TaskList;
  onAddTask: (taskData: Partial<Task> & { text: string }) => void;
}

export function AddProjectTask({ list, onAddTask }: AddProjectTaskProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const addTaskSchema = z.object({
    text: z.string().min(1, t('taskDetailsDialog.emptyTaskError')),
    notes: z.string().optional(),
    stage_id: z.string().optional(),
    start_date: z.date().optional().nullable(),
    end_date: z.date().optional().nullable(),
  });

  type AddTaskFormValues = z.infer<typeof addTaskSchema>;

  const { register, handleSubmit, control, reset, formState: { errors } } = useForm<AddTaskFormValues>({
    resolver: zodResolver(addTaskSchema),
    defaultValues: {
      text: '',
      notes: '',
      stage_id: list.stages?.[0]?.id,
      start_date: null,
      end_date: null,
    },
  });

  const onSubmit = (values: AddTaskFormValues) => {
    onAddTask({
      text: values.text,
      notes: values.notes,
      stage_id: values.stage_id,
      start_date: values.start_date ? format(values.start_date, 'yyyy-MM-dd') : null,
      end_date: values.end_date ? format(values.end_date, 'yyyy-MM-dd') : null,
    });
    reset();
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="w-full">
          <Plus className="mr-2 h-4 w-4" />
          {t('addProjectTask.triggerButton')}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t('addProjectTask.title')}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="text">{t('taskDetailsDialog.taskLabel')}</Label>
            <Input id="text" {...register('text')} />
            {errors.text && <p className="text-sm text-red-500">{errors.text.message}</p>}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="notes">{t('taskDetailsDialog.notesLabel')}</Label>
            <Textarea id="notes" {...register('notes')} />
          </div>
          <div className="grid gap-2">
            <Label>{t('addProjectTask.stageLabel')}</Label>
            <Controller
              control={control}
              name="stage_id"
              render={({ field }) => (
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {list.stages?.map(stage => (
                      <SelectItem key={stage.id} value={stage.id}>{stage.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>{t('taskDetailsDialog.startDateLabel')}</Label>
              <Controller
                control={control}
                name="start_date"
                render={({ field }) => (
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {field.value ? format(field.value, "dd/MM/yy") : <span>{t('taskDetailsDialog.datePlaceholder')}</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value || undefined} onSelect={field.onChange} initialFocus /></PopoverContent>
                  </Popover>
                )}
              />
            </div>
            <div className="grid gap-2">
              <Label>{t('taskDetailsDialog.endDateLabel')}</Label>
              <Controller
                control={control}
                name="end_date"
                render={({ field }) => (
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {field.value ? format(field.value, "dd/MM/yy") : <span>{t('taskDetailsDialog.datePlaceholder')}</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value || undefined} onSelect={field.onChange} initialFocus /></PopoverContent>
                  </Popover>
                )}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit">{t('addProjectTask.saveButton')}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}