'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Calendar,
  Clock,
  Flag,
  Folder,
  Tag,
  Plus,
  Trash2,
  Repeat,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { useTaskStore } from '@/stores';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import type { Task, TaskPriority, Category, Tag as TagType } from '@/types';
import { cn } from '@/lib/utils';

interface TaskFormProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  task?: Task | null;
  defaultValues?: Partial<Task>;
  onSubmit?: (task: Task) => void;
}

const priorityOptions: { value: TaskPriority; label: string; color: string }[] = [
  { value: 'low', label: 'Niedrig', color: 'text-green-500' },
  { value: 'medium', label: 'Mittel', color: 'text-yellow-500' },
  { value: 'high', label: 'Hoch', color: 'text-orange-500' },
  { value: 'urgent', label: 'Dringend', color: 'text-red-500' },
];

const recurrenceOptions = [
  { value: '', label: 'Nicht wiederholen' },
  { value: 'FREQ=DAILY', label: 'Täglich' },
  { value: 'FREQ=WEEKLY', label: 'Wöchentlich' },
  { value: 'FREQ=MONTHLY', label: 'Monatlich' },
  { value: 'FREQ=YEARLY', label: 'Jährlich' },
];

export function TaskForm({
  open: externalOpen,
  onOpenChange: externalOnOpenChange,
  task,
  defaultValues,
  onSubmit,
}: TaskFormProps) {
  const { 
    isFormOpen: storeIsFormOpen, 
    closeForm, 
    editingTask,
    addTask,
    updateTask,
  } = useTaskStore();

  // Use external or store state
  const isOpen = externalOpen !== undefined ? externalOpen : storeIsFormOpen;
  const onClose = externalOnOpenChange || closeForm;
  const editingTaskData = task || editingTask;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<TagType[]>([]);
  
  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState<Date | undefined>();
  const [dueTime, setDueTime] = useState('');
  const [duration, setDuration] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [categoryId, setCategoryId] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceRule, setRecurrenceRule] = useState('');
  const [subtasks, setSubtasks] = useState<{ title: string }[]>([]);
  const [newSubtask, setNewSubtask] = useState('');

  // Load categories and tags
  useEffect(() => {
    async function loadData() {
      try {
        const [catRes, tagRes] = await Promise.all([
          fetch('/api/categories'),
          fetch('/api/tags'),
        ]);
        const catData = await catRes.json();
        const tagData = await tagRes.json();
        if (catData.success) setCategories(catData.data);
        if (tagData.success) setTags(tagData.data);
      } catch (error) {
        console.error('Error loading data:', error);
      }
    }
    loadData();
  }, []);

  // Reset form when dialog opens
  useEffect(() => {
    if (isOpen) {
      if (editingTaskData) {
        setTitle(editingTaskData.title);
        setDescription(editingTaskData.description || '');
        setDueDate(editingTaskData.dueDate ? new Date(editingTaskData.dueDate) : undefined);
        setDueTime(editingTaskData.dueTime || '');
        setDuration(editingTaskData.duration?.toString() || '');
        setPriority(editingTaskData.priority);
        setCategoryId(editingTaskData.categoryId || '');
        setSelectedTags(editingTaskData.tags.map(t => t.tag.id));
        setIsRecurring(editingTaskData.isRecurring);
        setRecurrenceRule(editingTaskData.recurrenceRule || '');
        setSubtasks([]);
      } else {
        // Default values for new task
        setTitle(defaultValues?.title || '');
        setDescription(defaultValues?.description || '');
        setDueDate(defaultValues?.dueDate ? new Date(defaultValues.dueDate) : undefined);
        setDueTime(defaultValues?.dueTime || '');
        setDuration(defaultValues?.duration?.toString() || '');
        setPriority(defaultValues?.priority || 'medium');
        setCategoryId(defaultValues?.categoryId || '');
        setSelectedTags([]);
        setIsRecurring(false);
        setRecurrenceRule('');
        setSubtasks([]);
      }
    }
  }, [isOpen, editingTaskData, defaultValues]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) return;

    setIsSubmitting(true);
    try {
      const taskData = {
        title: title.trim(),
        description: description.trim() || null,
        dueDate: dueDate?.toISOString(),
        dueTime: dueTime || null,
        duration: duration ? parseInt(duration) : null,
        priority,
        categoryId: categoryId || null,
        tags: selectedTags,
        isRecurring,
        recurrenceRule: isRecurring ? recurrenceRule : null,
        subtasks: subtasks.filter(st => st.title.trim()),
      };

      if (editingTaskData) {
        // Update existing task
        const response = await fetch(`/api/tasks/${editingTaskData.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(taskData),
        });
        const data = await response.json();
        
        if (data.success) {
          updateTask(editingTaskData.id, data.data);
          onSubmit?.(data.data);
        }
      } else {
        // Create new task
        const response = await fetch('/api/tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(taskData),
        });
        const data = await response.json();
        
        if (data.success) {
          addTask(data.data);
          onSubmit?.(data.data);
        }
      }

      onClose(false);
    } catch (error) {
      console.error('Error saving task:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const addSubtask = () => {
    if (newSubtask.trim()) {
      setSubtasks([...subtasks, { title: newSubtask.trim() }]);
      setNewSubtask('');
    }
  };

  const removeSubtask = (index: number) => {
    setSubtasks(subtasks.filter((_, i) => i !== index));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingTaskData ? 'Aufgabe bearbeiten' : 'Neue Aufgabe'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Titel *</Label>
            <Input
              id="title"
              placeholder="Was möchtest du erledigen?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Beschreibung</Label>
            <Textarea
              id="description"
              placeholder="Weitere Details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Fälligkeitsdatum
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !dueDate && 'text-muted-foreground'
                    )}
                  >
                    {dueDate ? dueDate.toLocaleDateString('de-DE') : 'Datum wählen'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={dueDate}
                    onSelect={setDueDate}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Uhrzeit
              </Label>
              <Input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
              />
            </div>
          </div>

          {/* Duration & Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Dauer (Minuten)
              </Label>
              <Input
                type="number"
                placeholder="z.B. 30"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                min={1}
              />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Flag className="h-4 w-4" />
                Priorität
              </Label>
              <Select value={priority} onValueChange={(v) => setPriority(v as TaskPriority)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {priorityOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center gap-2">
                        <Flag className={cn('h-4 w-4', option.color)} />
                        {option.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Folder className="h-4 w-4" />
              Kategorie
            </Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger>
                <SelectValue placeholder="Kategorie wählen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Keine Kategorie</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    <div className="flex items-center gap-2">
                      <div
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      {cat.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Tag className="h-4 w-4" />
              Tags
            </Label>
            <div className="flex flex-wrap gap-1">
              {tags.map((tag) => (
                <Badge
                  key={tag.id}
                  variant={selectedTags.includes(tag.id) ? 'default' : 'outline'}
                  className="cursor-pointer"
                  style={{
                    backgroundColor: selectedTags.includes(tag.id) ? tag.color : 'transparent',
                    borderColor: tag.color,
                    color: selectedTags.includes(tag.id) ? 'white' : tag.color,
                  }}
                  onClick={() => {
                    setSelectedTags(
                      selectedTags.includes(tag.id)
                        ? selectedTags.filter((t) => t !== tag.id)
                        : [...selectedTags, tag.id]
                    );
                  }}
                >
                  {tag.name}
                </Badge>
              ))}
            </div>
          </div>

          {/* Recurrence */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <Repeat className="h-4 w-4" />
                Wiederholung
              </Label>
              <Switch
                checked={isRecurring}
                onCheckedChange={setIsRecurring}
              />
            </div>
            
            {isRecurring && (
              <Select value={recurrenceRule} onValueChange={setRecurrenceRule}>
                <SelectTrigger>
                  <SelectValue placeholder="Wiederholung wählen" />
                </SelectTrigger>
                <SelectContent>
                  {recurrenceOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <Separator />

          {/* Subtasks */}
          <div className="space-y-2">
            <Label>Unteraufgaben</Label>
            <div className="space-y-2">
              {subtasks.map((subtask, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Input
                    value={subtask.title}
                    onChange={(e) => {
                      const newSubtasks = [...subtasks];
                      newSubtasks[index].title = e.target.value;
                      setSubtasks(newSubtasks);
                    }}
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeSubtask(index)}
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </div>
              ))}
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Neue Unteraufgabe..."
                  value={newSubtask}
                  onChange={(e) => setNewSubtask(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSubtask();
                    }
                  }}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addSubtask}
                  disabled={!newSubtask.trim()}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onClose(false)}
            >
              Abbrechen
            </Button>
            <Button type="submit" disabled={!title.trim() || isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editingTaskData ? 'Speichern' : 'Erstellen'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
