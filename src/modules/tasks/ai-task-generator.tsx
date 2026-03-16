'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Loader2,
  ChevronDown,
  ChevronUp,
  Check,
  X,
  Plus,
  Wand2,
} from 'lucide-react';
import { useTaskStore } from '@/stores';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import type { Task, TaskPriority } from '@/types';
import { cn } from '@/lib/utils';

interface GeneratedTask {
  title: string;
  description?: string;
  priority: TaskPriority;
  subtasks?: string[];
}

interface AiTaskGeneratorProps {
  className?: string;
  onTasksGenerated?: (tasks: Task[]) => void;
}

export function AiTaskGenerator({ className, onTasksGenerated }: AiTaskGeneratorProps) {
  const { addTask } = useTaskStore();
  
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedTasks, setGeneratedTasks] = useState<GeneratedTask[]>([]);
  const [selectedTasks, setSelectedTasks] = useState<Set<number>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!input.trim()) return;

    setIsGenerating(true);
    setError(null);
    setGeneratedTasks([]);
    setSelectedTasks(new Set());

    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'textToTasks',
          data: {
            text: input.trim(),
          },
        }),
      });

      const data = await response.json();

      if (data.success && data.data?.tasks) {
        setGeneratedTasks(data.data.tasks);
        // Select all tasks by default
        setSelectedTasks(new Set(data.data.tasks.map((_: GeneratedTask, i: number) => i)));
      } else {
        setError(data.error || 'Fehler beim Generieren der Aufgaben');
      }
    } catch (err) {
      console.error('Error generating tasks:', err);
      setError('Fehler beim Generieren der Aufgaben. Bitte versuche es erneut.');
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleTaskSelection = (index: number) => {
    const newSelected = new Set(selectedTasks);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
      newSelected.add(index);
    }
    setSelectedTasks(newSelected);
  };

  const selectAll = () => {
    setSelectedTasks(new Set(generatedTasks.map((_, i) => i)));
  };

  const deselectAll = () => {
    setSelectedTasks(new Set());
  };

  const handleAddTasks = async () => {
    const tasksToAdd = generatedTasks.filter((_, i) => selectedTasks.has(i));
    
    if (tasksToAdd.length === 0) return;

    try {
      const createdTasks: Task[] = [];

      for (const taskData of tasksToAdd) {
        const response = await fetch('/api/tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: taskData.title,
            description: taskData.description,
            priority: taskData.priority,
            subtasks: taskData.subtasks?.map(title => ({ title })),
            aiGenerated: true,
          }),
        });

        const data = await response.json();
        if (data.success) {
          addTask(data.data);
          createdTasks.push(data.data);
        }
      }

      // Reset state
      setGeneratedTasks([]);
      setSelectedTasks(new Set());
      setInput('');
      setIsOpen(false);
      
      onTasksGenerated?.(createdTasks);
    } catch (err) {
      console.error('Error adding tasks:', err);
      setError('Fehler beim Hinzufügen der Aufgaben');
    }
  };

  const priorityColors: Record<TaskPriority, string> = {
    low: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
    medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
    high: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
    urgent: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  };

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className={className}>
      <div className="border rounded-lg bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-950/20 dark:to-indigo-950/20">
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            className="w-full justify-between p-4 h-auto"
          >
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/50">
                <Sparkles className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="text-left">
                <div className="font-medium">KI-Aufgabengenerator</div>
                <div className="text-sm text-muted-foreground">
                  Beschreibe dein Ziel und lass dir automatisch Aufgaben erstellen
                </div>
              </div>
            </div>
            {isOpen ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            )}
          </Button>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="px-4 pb-4 space-y-4">
            {/* Input */}
            <div className="space-y-2">
              <Textarea
                placeholder="Was möchtest du erreichen? z.B. 'Ich möchte ein neues Projekt starten: Eine Website für meinen Online-Shop erstellen'"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                rows={3}
                className="resize-none"
              />
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  Je detaillierter die Beschreibung, desto bessere Aufgaben werden generiert.
                </p>
                <Button
                  onClick={handleGenerate}
                  disabled={!input.trim() || isGenerating}
                  size="sm"
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Generiere...
                    </>
                  ) : (
                    <>
                      <Wand2 className="h-4 w-4 mr-2" />
                      Aufgaben generieren
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm"
              >
                {error}
              </motion.div>
            )}

            {/* Generated Tasks */}
            <AnimatePresence>
              {generatedTasks.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">
                      Generierte Aufgaben ({selectedTasks.size}/{generatedTasks.length})
                    </h4>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={selectAll}>
                        Alle auswählen
                      </Button>
                      <Button variant="ghost" size="sm" onClick={deselectAll}>
                        Alle abwählen
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                    {generatedTasks.map((task, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={cn(
                          'flex items-start gap-3 p-3 rounded-lg border bg-card',
                          selectedTasks.has(index) && 'border-primary/50 bg-primary/5'
                        )}
                      >
                        <Checkbox
                          checked={selectedTasks.has(index)}
                          onCheckedChange={() => toggleTaskSelection(index)}
                          className="mt-0.5"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{task.title}</span>
                            <Badge
                              variant="outline"
                              className={cn('text-[10px] px-1.5 py-0', priorityColors[task.priority])}
                            >
                              {task.priority}
                            </Badge>
                          </div>
                          {task.description && (
                            <p className="text-sm text-muted-foreground mt-1">
                              {task.description}
                            </p>
                          )}
                          {task.subtasks && task.subtasks.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {task.subtasks.map((st, stIndex) => (
                                <Badge key={stIndex} variant="secondary" className="text-[10px]">
                                  {st}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setGeneratedTasks([]);
                        setSelectedTasks(new Set());
                      }}
                    >
                      Verwerfen
                    </Button>
                    <Button
                      onClick={handleAddTasks}
                      disabled={selectedTasks.size === 0}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      {selectedTasks.size} Aufgabe{selectedTasks.size !== 1 ? 'n' : ''} hinzufügen
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}
