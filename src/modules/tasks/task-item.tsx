'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Checkbox,
  MoreVertical,
  Pencil,
  Trash2,
  Pin,
  PinOff,
  Star,
  StarOff,
  Archive,
  Clock,
  Calendar,
  Flag,
  ChevronDown,
  ChevronRight,
  Copy,
  Repeat,
  Zap,
  GripVertical,
} from 'lucide-react';
import { useTaskStore } from '@/stores';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import type { Task, TaskPriority } from '@/types';
import { cn } from '@/lib/utils';
import { SubtaskList } from './subtask-list';

interface TaskItemProps {
  task: Task;
  isDragging?: boolean;
  dragHandleProps?: React.HTMLAttributes<HTMLDivElement>;
}

const priorityConfig: Record<TaskPriority, { label: string; color: string; bgColor: string }> = {
  low: { label: 'Niedrig', color: 'text-green-600', bgColor: 'bg-green-100 dark:bg-green-900/30' },
  medium: { label: 'Mittel', color: 'text-yellow-600', bgColor: 'bg-yellow-100 dark:bg-yellow-900/30' },
  high: { label: 'Hoch', color: 'text-orange-600', bgColor: 'bg-orange-100 dark:bg-orange-900/30' },
  urgent: { label: 'Dringend', color: 'text-red-600', bgColor: 'bg-red-100 dark:bg-red-900/30' },
};

const statusConfig: Record<string, { label: string; color: string }> = {
  todo: { label: 'Zu erledigen', color: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' },
  in_progress: { label: 'In Bearbeitung', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' },
  completed: { label: 'Erledigt', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' },
  cancelled: { label: 'Abgebrochen', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' },
  archived: { label: 'Archiviert', color: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
};

export function TaskItem({ task, isDragging, dragHandleProps }: TaskItemProps) {
  const { 
    toggleComplete, 
    updateTask, 
    deleteTask, 
    openForm,
    isDetailOpen,
    selectedTask,
    openDetail,
    closeDetail 
  } = useTaskStore();
  
  const [isExpanded, setIsExpanded] = useState(false);
  const [showSubtasks, setShowSubtasks] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const isCompleted = task.status === 'completed';
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !isCompleted;
  const completedSubtasks = task.subtasks.filter(st => st.completed).length;
  const subtaskProgress = task.subtasks.length > 0 
    ? (completedSubtasks / task.subtasks.length) * 100 
    : 0;

  const handleToggleComplete = async () => {
    setIsUpdating(true);
    try {
      toggleComplete(task.id);
      await fetch(`/api/tasks/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: isCompleted ? 'todo' : 'completed',
        }),
      });
    } catch (error) {
      console.error('Error toggling task:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handlePin = async () => {
    try {
      updateTask(task.id, { isPinned: !task.isPinned });
      await fetch(`/api/tasks/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPinned: !task.isPinned }),
      });
    } catch (error) {
      console.error('Error pinning task:', error);
    }
  };

  const handleFavorite = async () => {
    try {
      updateTask(task.id, { isFavorite: !task.isFavorite });
      await fetch(`/api/tasks/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFavorite: !task.isFavorite }),
      });
    } catch (error) {
      console.error('Error favoriting task:', error);
    }
  };

  const handleArchive = async () => {
    try {
      updateTask(task.id, { status: 'archived' });
      await fetch(`/api/tasks/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'archived' }),
      });
    } catch (error) {
      console.error('Error archiving task:', error);
    }
  };

  const handleDelete = async () => {
    try {
      deleteTask(task.id);
      await fetch(`/api/tasks/${task.id}`, { method: 'DELETE' });
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const handleDuplicate = async () => {
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `${task.title} (Kopie)`,
          description: task.description,
          dueDate: task.dueDate,
          dueTime: task.dueTime,
          duration: task.duration,
          priority: task.priority,
          categoryId: task.categoryId,
          subtasks: task.subtasks.map(st => ({ title: st.title })),
        }),
      });
      const data = await response.json();
      if (data.success) {
        useTaskStore.getState().addTask(data.data);
      }
    } catch (error) {
      console.error('Error duplicating task:', error);
    }
  };

  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (d.toDateString() === today.toDateString()) {
      return 'Heute';
    } else if (d.toDateString() === tomorrow.toDateString()) {
      return 'Morgen';
    } else {
      return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
    }
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes} Min.`;
    } else {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return mins > 0 ? `${hours} Std. ${mins} Min.` : `${hours} Std.`;
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className={cn(
        'group relative rounded-lg border bg-card transition-all',
        isDragging && 'shadow-lg ring-2 ring-primary/50',
        isCompleted && 'opacity-60',
        task.isPinned && 'border-primary/50 bg-primary/5'
      )}
    >
      <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
        <div className="flex items-start gap-2 p-3">
          {/* Drag Handle */}
          <div
            {...dragHandleProps}
            className="flex items-center justify-center w-6 h-6 cursor-grab opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <GripVertical className="h-4 w-4 text-muted-foreground" />
          </div>

          {/* Checkbox */}
          <Checkbox
            checked={isCompleted}
            onCheckedChange={handleToggleComplete}
            disabled={isUpdating}
            className={cn(
              'mt-0.5',
              task.priority === 'urgent' && !isCompleted && 'border-red-500'
            )}
          />

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                {/* Title */}
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'font-medium text-sm truncate',
                      isCompleted && 'line-through text-muted-foreground'
                    )}
                  >
                    {task.title}
                  </span>
                  {task.aiGenerated && (
                    <Zap className="h-3.5 w-3.5 text-purple-500 flex-shrink-0" />
                  )}
                </div>

                {/* Meta Info */}
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  {/* Priority */}
                  <Badge
                    variant="outline"
                    className={cn(
                      'text-[10px] px-1.5 py-0',
                      priorityConfig[task.priority].bgColor,
                      priorityConfig[task.priority].color
                    )}
                  >
                    <Flag className="h-3 w-3 mr-1" />
                    {priorityConfig[task.priority].label}
                  </Badge>

                  {/* Status */}
                  <Badge
                    variant="outline"
                    className={cn('text-[10px] px-1.5 py-0', statusConfig[task.status]?.color)}
                  >
                    {statusConfig[task.status]?.label}
                  </Badge>

                  {/* Category */}
                  {task.category && (
                    <Badge
                      variant="outline"
                      className="text-[10px] px-1.5 py-0"
                      style={{
                        borderColor: task.category.color,
                        color: task.category.color,
                      }}
                    >
                      {task.category.name}
                    </Badge>
                  )}

                  {/* Due Date */}
                  {task.dueDate && (
                    <Badge
                      variant="outline"
                      className={cn(
                        'text-[10px] px-1.5 py-0',
                        isOverdue && 'bg-red-100 text-red-700 border-red-300 dark:bg-red-900/30 dark:text-red-300'
                      )}
                    >
                      <Calendar className="h-3 w-3 mr-1" />
                      {formatDate(task.dueDate)}
                      {task.dueTime && ` ${task.dueTime}`}
                    </Badge>
                  )}

                  {/* Duration */}
                  {task.duration && (
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                      <Clock className="h-3 w-3 mr-1" />
                      {formatDuration(task.duration)}
                    </Badge>
                  )}

                  {/* Recurring */}
                  {task.isRecurring && (
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                      <Repeat className="h-3 w-3 mr-1" />
                      Wiederholend
                    </Badge>
                  )}

                  {/* Subtasks Progress */}
                  {task.subtasks.length > 0 && (
                    <Badge
                      variant="outline"
                      className="text-[10px] px-1.5 py-0 cursor-pointer"
                      onClick={() => setShowSubtasks(!showSubtasks)}
                    >
                      {completedSubtasks}/{task.subtasks.length} Subtasks
                    </Badge>
                  )}

                  {/* Tags */}
                  {task.tags.slice(0, 3).map(({ tag }) => (
                    <Badge
                      key={tag.id}
                      variant="outline"
                      className="text-[10px] px-1.5 py-0"
                      style={{
                        borderColor: tag.color,
                        color: tag.color,
                      }}
                    >
                      {tag.name}
                    </Badge>
                  ))}
                  {task.tags.length > 3 && (
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                      +{task.tags.length - 3}
                    </Badge>
                  )}
                </div>

                {/* Progress Bar */}
                {task.subtasks.length > 0 && (
                  <div className="mt-2">
                    <Progress value={subtaskProgress} className="h-1" />
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {task.isPinned && (
                  <Pin className="h-4 w-4 text-primary fill-primary" />
                )}
                {task.isFavorite && (
                  <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                )}

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => openForm(task)}>
                      <Pencil className="h-4 w-4 mr-2" />
                      Bearbeiten
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleDuplicate}>
                      <Copy className="h-4 w-4 mr-2" />
                      Duplizieren
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handlePin}>
                      {task.isPinned ? (
                        <>
                          <PinOff className="h-4 w-4 mr-2" />
                          Loslösen
                        </>
                      ) : (
                        <>
                          <Pin className="h-4 w-4 mr-2" />
                          Anheften
                        </>
                      )}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleFavorite}>
                      {task.isFavorite ? (
                        <>
                          <StarOff className="h-4 w-4 mr-2" />
                          Aus Favoriten entfernen
                        </>
                      ) : (
                        <>
                          <Star className="h-4 w-4 mr-2" />
                          Zu Favoriten hinzufügen
                        </>
                      )}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleArchive}>
                      <Archive className="h-4 w-4 mr-2" />
                      Archivieren
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={handleDelete}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Löschen
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {/* Description (collapsed) */}
            {task.description && (
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-1 mt-1 text-muted-foreground hover:text-foreground"
                >
                  {isExpanded ? (
                    <ChevronDown className="h-3 w-3 mr-1" />
                  ) : (
                    <ChevronRight className="h-3 w-3 mr-1" />
                  )}
                  {task.description.length > 50
                    ? `${task.description.substring(0, 50)}...`
                    : task.description
                  }
                </Button>
              </CollapsibleTrigger>
            )}

            {/* Expanded Content */}
            <CollapsibleContent>
              {task.description && (
                <div className="mt-2 text-sm text-muted-foreground whitespace-pre-wrap">
                  {task.description}
                </div>
              )}
            </CollapsibleContent>
          </div>
        </div>

        {/* Subtasks */}
        <AnimatePresence>
          {showSubtasks && task.subtasks.length > 0 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="px-3 pb-3 pl-11">
                <SubtaskList
                  taskId={task.id}
                  subtasks={task.subtasks}
                  onSubtasksChange={() => setShowSubtasks(true)}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Collapsible>
    </motion.div>
  );
}
