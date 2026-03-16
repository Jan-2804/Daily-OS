'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import {
  Plus,
  ListTodo,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  Sparkles,
  LayoutGrid,
  List,
} from 'lucide-react';
import { useTaskStore } from '@/stores';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import type { Task, TaskStatus } from '@/types';
import { TaskItem } from './task-item';
import { TaskForm } from './task-form';
import { TaskFilters } from './task-filters';
import { AiTaskGenerator } from './ai-task-generator';
import { cn } from '@/lib/utils';

interface TaskListProps {
  className?: string;
  showFilters?: boolean;
  showAiGenerator?: boolean;
  defaultTab?: 'all' | 'today' | 'upcoming' | 'overdue';
}

export function TaskList({
  className,
  showFilters = true,
  showAiGenerator = true,
  defaultTab = 'all',
}: TaskListProps) {
  const {
    tasks,
    setTasks,
    getFilteredTasks,
    getTodayTasks,
    getOverdueTasks,
    isFormOpen,
    openForm,
    closeForm,
    reorderTasks,
    sortBy,
  } = useTaskStore();

  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  // Load tasks from API
  useEffect(() => {
    async function loadTasks() {
      try {
        setIsLoading(true);
        const response = await fetch('/api/tasks');
        const data = await response.json();
        if (data.success) {
          setTasks(data.data);
        }
      } catch (error) {
        console.error('Error loading tasks:', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadTasks();
  }, [setTasks]);

  // Get tasks based on active tab
  const getDisplayTasks = useCallback(() => {
    const filtered = getFilteredTasks();
    
    switch (activeTab) {
      case 'today':
        return getTodayTasks().filter(t => 
          filtered.some(f => f.id === t.id)
        );
      case 'upcoming':
        return filtered.filter(t => {
          if (!t.dueDate || t.status === 'completed') return false;
          const dueDate = new Date(t.dueDate);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const weekFromNow = new Date(today);
          weekFromNow.setDate(weekFromNow.getDate() + 7);
          return dueDate >= today && dueDate <= weekFromNow;
        });
      case 'overdue':
        return getOverdueTasks().filter(t => 
          filtered.some(f => f.id === t.id)
        );
      default:
        return filtered;
    }
  }, [activeTab, getFilteredTasks, getTodayTasks, getOverdueTasks]);

  const displayTasks = getDisplayTasks();

  // Task counts
  const allCount = getFilteredTasks().length;
  const todayCount = getTodayTasks().filter(t => t.status !== 'completed').length;
  const upcomingCount = getFilteredTasks().filter(t => {
    if (!t.dueDate || t.status === 'completed') return false;
    const dueDate = new Date(t.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekFromNow = new Date(today);
    weekFromNow.setDate(weekFromNow.getDate() + 7);
    return dueDate >= today && dueDate <= weekFromNow;
  }).length;
  const overdueCount = getOverdueTasks().length;

  // Handle drag end
  const handleReorder = async (newOrder: Task[]) => {
    // Optimistic update
    const updates = newOrder.map((task, index) => ({
      id: task.id,
      order: index,
    }));

    // Find the start and end index
    const oldIndex = tasks.findIndex(t => t.id === newOrder[0]?.id);
    const newIndex = newOrder.findIndex(t => t.id === tasks[0]?.id);
    
    if (oldIndex !== -1 && newIndex !== -1) {
      reorderTasks(oldIndex, newIndex);
    }

    // Update in backend
    try {
      await Promise.all(
        updates.map(({ id, order }) =>
          fetch(`/api/tasks/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ order }),
          })
        )
      );
    } catch (error) {
      console.error('Error reordering tasks:', error);
    }
  };

  // Loading skeleton
  if (isLoading) {
    return (
      <div className={cn('space-y-4', className)}>
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-10 w-24" />
        </div>
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-20 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('space-y-4', className)}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
          <TabsList>
            <TabsTrigger value="all" className="gap-1">
              <ListTodo className="h-4 w-4" />
              Alle
              <Badge variant="secondary" className="ml-1 h-5 px-1">
                {allCount}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="today" className="gap-1">
              <Clock className="h-4 w-4" />
              Heute
              {todayCount > 0 && (
                <Badge variant="secondary" className="ml-1 h-5 px-1">
                  {todayCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="upcoming" className="gap-1">
              <CheckCircle2 className="h-4 w-4" />
              Bald
              {upcomingCount > 0 && (
                <Badge variant="secondary" className="ml-1 h-5 px-1">
                  {upcomingCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="overdue" className="gap-1">
              <AlertCircle className="h-4 w-4" />
              Überfällig
              {overdueCount > 0 && (
                <Badge variant="destructive" className="ml-1 h-5 px-1">
                  {overdueCount}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center border rounded-md">
            <Button
              variant={viewMode === 'list' ? 'secondary' : 'ghost'}
              size="sm"
              className="rounded-r-none"
              onClick={() => setViewMode('list')}
            >
              <List className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
              size="sm"
              className="rounded-l-none"
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>

          {/* Add Task Button */}
          <Button onClick={() => openForm()}>
            <Plus className="h-4 w-4 mr-2" />
            Neue Aufgabe
          </Button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && <TaskFilters />}

      {/* AI Task Generator */}
      {showAiGenerator && (
        <div className="mb-4">
          <AiTaskGenerator />
        </div>
      )}

      {/* Task List */}
      <div
        className={cn(
          'space-y-2',
          viewMode === 'grid' && 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3'
        )}
      >
        {sortBy === 'order' ? (
          <Reorder.Group
            axis="y"
            values={displayTasks}
            onReorder={handleReorder}
            className="space-y-2"
          >
            <AnimatePresence>
              {displayTasks.map((task) => (
                <Reorder.Item
                  key={task.id}
                  value={task}
                  className="cursor-grab active:cursor-grabbing"
                >
                  <TaskItem task={task} />
                </Reorder.Item>
              ))}
            </AnimatePresence>
          </Reorder.Group>
        ) : (
          <AnimatePresence>
            {displayTasks.map((task) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
              >
                <TaskItem task={task} />
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Empty State */}
      {displayTasks.length === 0 && !isLoading && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-12 text-center"
        >
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
            <ListTodo className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium mb-2">
            {activeTab === 'today'
              ? 'Keine Aufgaben für heute'
              : activeTab === 'upcoming'
                ? 'Keine anstehenden Aufgaben'
                : activeTab === 'overdue'
                  ? 'Keine überfälligen Aufgaben'
                  : 'Keine Aufgaben gefunden'}
          </h3>
          <p className="text-muted-foreground mb-4 max-w-md">
            {activeTab === 'all'
              ? 'Erstelle deine erste Aufgabe oder nutze den KI-Assistenten um Aufgaben zu generieren.'
              : 'Ändere die Filter oder erstelle eine neue Aufgabe.'}
          </p>
          <Button onClick={() => openForm()}>
            <Plus className="h-4 w-4 mr-2" />
            Neue Aufgabe
          </Button>
        </motion.div>
      )}

      {/* Task Form Dialog */}
      <TaskForm open={isFormOpen} onOpenChange={(open) => !open && closeForm()} />
    </div>
  );
}
