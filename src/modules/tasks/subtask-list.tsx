'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Check, X, Loader2 } from 'lucide-react';
import { useTaskStore } from '@/stores';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import type { Subtask } from '@/types';
import { cn } from '@/lib/utils';

interface SubtaskListProps {
  taskId: string;
  subtasks: Subtask[];
  onSubtasksChange?: () => void;
  showProgress?: boolean;
  className?: string;
}

export function SubtaskList({
  taskId,
  subtasks,
  onSubtasksChange,
  showProgress = true,
  className,
}: SubtaskListProps) {
  const { 
    addSubtask, 
    updateSubtask, 
    deleteSubtask, 
    toggleSubtaskComplete 
  } = useTaskStore();
  
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const completedCount = subtasks.filter(st => st.completed).length;
  const totalCount = subtasks.length;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  const handleAddSubtask = async () => {
    if (!newSubtaskTitle.trim()) return;

    setIsAdding(true);
    try {
      const response = await fetch(`/api/tasks/${taskId}/subtasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newSubtaskTitle.trim() }),
      });
      const data = await response.json();
      
      if (data.success) {
        addSubtask(taskId, data.data);
        setNewSubtaskTitle('');
        onSubtasksChange?.();
      }
    } catch (error) {
      console.error('Error adding subtask:', error);
    } finally {
      setIsAdding(false);
    }
  };

  const handleToggleComplete = async (subtaskId: string, currentCompleted: boolean) => {
    setUpdatingId(subtaskId);
    try {
      toggleSubtaskComplete(taskId, subtaskId);
      await fetch(`/api/subtasks/${subtaskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !currentCompleted }),
      });
      onSubtasksChange?.();
    } catch (error) {
      console.error('Error toggling subtask:', error);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteSubtask = async (subtaskId: string) => {
    setDeletingId(subtaskId);
    try {
      deleteSubtask(taskId, subtaskId);
      await fetch(`/api/subtasks/${subtaskId}`, { method: 'DELETE' });
      onSubtasksChange?.();
    } catch (error) {
      console.error('Error deleting subtask:', error);
    } finally {
      setDeletingId(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSubtask();
    }
  };

  return (
    <div className={cn('space-y-2', className)}>
      {/* Progress */}
      {showProgress && totalCount > 0 && (
        <div className="flex items-center gap-2 mb-3">
          <Progress value={progress} className="h-1.5 flex-1" />
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {completedCount}/{totalCount} erledigt
          </span>
        </div>
      )}

      {/* Subtasks List */}
      <AnimatePresence mode="popLayout">
        {subtasks.map((subtask) => (
          <motion.div
            key={subtask.id}
            layout
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="flex items-center gap-2 group"
          >
            <Checkbox
              checked={subtask.completed}
              onCheckedChange={() => handleToggleComplete(subtask.id, subtask.completed)}
              disabled={updatingId === subtask.id}
              className={cn(
                subtask.completed && 'bg-primary border-primary'
              )}
            />
            <span
              className={cn(
                'flex-1 text-sm',
                subtask.completed && 'line-through text-muted-foreground'
              )}
            >
              {subtask.title}
            </span>
            {updatingId === subtask.id && (
              <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
            )}
            <Button
              variant="ghost"
              size="sm"
              className="h-5 w-5 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => handleDeleteSubtask(subtask.id)}
              disabled={deletingId === subtask.id}
            >
              {deletingId === subtask.id ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <X className="h-3 w-3 text-muted-foreground hover:text-destructive" />
              )}
            </Button>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Add New Subtask */}
      <div className="flex items-center gap-2 mt-2">
        <div className="flex-1 flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
            onClick={handleAddSubtask}
            disabled={isAdding || !newSubtaskTitle.trim()}
          >
            {isAdding ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Plus className="h-3 w-3" />
            )}
          </Button>
          <Input
            placeholder="Neue Unteraufgabe..."
            value={newSubtaskTitle}
            onChange={(e) => setNewSubtaskTitle(e.target.value)}
            onKeyDown={handleKeyDown}
            className="h-7 text-sm border-none shadow-none focus-visible:ring-0 px-0"
          />
        </div>
      </div>
    </div>
  );
}
