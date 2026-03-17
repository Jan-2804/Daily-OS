'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  Filter, 
  SortAsc,
  SortDesc,
  Flame,
  CheckCircle2,
  Circle,
  Calendar,
  List,
  BarChart3,
  Sparkles,
  Target,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { HabitCard } from './habit-card';
import { HabitStats } from './habit-stats';
import { HabitCalendar } from './habit-calendar';
import { useHabitStore } from '@/stores/habit-store';
import { useGamificationStore } from '@/stores/gamification-store';
import type { Habit } from '@/types';

interface HabitListProps {
  onAddHabit?: () => void;
  onEditHabit?: (habit: Habit) => void;
  showTabs?: boolean;
  maxHeight?: string;
}

type SortField = 'name' | 'streak' | 'level' | 'completions' | 'createdAt';
type SortDirection = 'asc' | 'desc';
type FilterStatus = 'all' | 'active' | 'completed' | 'paused';

export function HabitList({ 
  onAddHabit, 
  onEditHabit,
  showTabs = true,
  maxHeight = 'max-h-[calc(100vh-300px)]'
}: HabitListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('streak');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  
  const { 
    habits, 
    habitLogs, 
    viewMode, 
    setViewMode,
    selectedDate,
    getHabitsForDay,
    isHabitCompletedOnDate,
    logHabit,
    unlogHabit,
    deleteHabit,
    updateHabit
  } = useHabitStore();
  
  const { addPoints, incrementHabitsCompleted } = useGamificationStore();

  // Get today's habits
  const todaysHabits = useMemo(() => {
    return getHabitsForDay(selectedDate);
  }, [getHabitsForDay, selectedDate, habits]);

  // Filter and sort habits
  const filteredHabits = useMemo(() => {
    let filtered = [...todaysHabits];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(habit => 
        habit.name.toLowerCase().includes(query) ||
        habit.description?.toLowerCase().includes(query)
      );
    }

    // Status filter
    if (filterStatus !== 'all') {
      if (filterStatus === 'completed') {
        filtered = filtered.filter(habit => 
          isHabitCompletedOnDate(habit.id, selectedDate)
        );
      } else if (filterStatus === 'active') {
        filtered = filtered.filter(habit => 
          !isHabitCompletedOnDate(habit.id, selectedDate)
        );
      } else {
        filtered = filtered.filter(habit => habit.status === filterStatus);
      }
    }

    // Sort
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortField) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'streak':
          comparison = (a.streak || 0) - (b.streak || 0);
          break;
        case 'level':
          comparison = (a.currentLevel || 1) - (b.currentLevel || 1);
          break;
        case 'completions':
          comparison = (a.totalCompletions || 0) - (b.totalCompletions || 0);
          break;
        case 'createdAt':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
      }
      
      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [todaysHabits, searchQuery, filterStatus, sortField, sortDirection, selectedDate, isHabitCompletedOnDate]);

  // Calculate stats
  const stats = useMemo(() => {
    const total = todaysHabits.length;
    const completed = todaysHabits.filter(h => 
      isHabitCompletedOnDate(h.id, selectedDate)
    ).length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    return { total, completed, percentage };
  }, [todaysHabits, selectedDate, isHabitCompletedOnDate]);

  // Handle habit toggle
  const handleToggle = (habit: Habit) => {
    const isCompleted = isHabitCompletedOnDate(habit.id, selectedDate);
    
    if (isCompleted) {
      unlogHabit(habit.id, selectedDate);
    } else {
      logHabit(habit.id, selectedDate);
      addPoints(habit.pointsPerCompletion || 15, 'habit_completed');
      incrementHabitsCompleted();
    }
  };

  // Handle delete
  const handleDelete = (habitId: string) => {
    deleteHabit(habitId);
  };

  // Handle pause/resume
  const handlePauseResume = (habit: Habit) => {
    updateHabit(habit.id, {
      status: habit.status === 'paused' ? 'active' : 'paused'
    });
  };

  // Sort button toggle
  const toggleSortDirection = () => {
    setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
  };

  return (
    <div className="space-y-4">
      {/* Header with Stats */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Heutige Habits
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {stats.completed} von {stats.total} erledigt
          </p>
        </div>
        
        {/* Quick Stats */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Progress 
              value={stats.percentage} 
              className="w-24 h-2"
            />
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {stats.percentage}%
            </span>
          </div>
          
          {onAddHabit && (
            <Button onClick={onAddHabit} size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Neues Habit
            </Button>
          )}
        </div>
      </div>

      {/* View Mode Tabs */}
      {showTabs && (
        <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as 'list' | 'calendar' | 'stats')}>
          <TabsList className="grid w-full grid-cols-3 max-w-md">
            <TabsTrigger value="list" className="gap-2">
              <List className="w-4 h-4" />
              Liste
            </TabsTrigger>
            <TabsTrigger value="calendar" className="gap-2">
              <Calendar className="w-4 h-4" />
              Kalender
            </TabsTrigger>
            <TabsTrigger value="stats" className="gap-2">
              <BarChart3 className="w-4 h-4" />
              Statistiken
            </TabsTrigger>
          </TabsList>
        </Tabs>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <>
          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Habits durchsuchen..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filter */}
            <Select value={filterStatus} onValueChange={(v) => setFilterStatus(v as FilterStatus)}>
              <SelectTrigger className="w-full sm:w-[160px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle</SelectItem>
                <SelectItem value="active">Offen</SelectItem>
                <SelectItem value="completed">Erledigt</SelectItem>
                <SelectItem value="paused">Pausiert</SelectItem>
              </SelectContent>
            </Select>

            {/* Sort */}
            <div className="flex gap-2">
              <Select value={sortField} onValueChange={(v) => setSortField(v as SortField)}>
                <SelectTrigger className="w-full sm:w-[160px]">
                  <SelectValue placeholder="Sortieren" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="streak">Nach Streak</SelectItem>
                  <SelectItem value="level">Nach Level</SelectItem>
                  <SelectItem value="name">Nach Name</SelectItem>
                  <SelectItem value="completions">Nach Abgeschlossen</SelectItem>
                  <SelectItem value="createdAt">Nach Erstellt</SelectItem>
                </SelectContent>
              </Select>
              
              <Button 
                variant="outline" 
                size="icon"
                onClick={toggleSortDirection}
              >
                {sortDirection === 'asc' ? (
                  <SortAsc className="w-4 h-4" />
                ) : (
                  <SortDesc className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>

          {/* Progress Bar */}
          <Card className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border-emerald-200 dark:border-emerald-800">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="flex-shrink-0">
                  {stats.percentage === 100 ? (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 300 }}
                    >
                      <CheckCircle2 className="w-12 h-12 text-emerald-500" />
                    </motion.div>
                  ) : (
                    <Target className="w-12 h-12 text-emerald-500" />
                  )}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                      Tagesfortschritt
                    </span>
                    <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                      {stats.percentage}%
                    </span>
                  </div>
                  <Progress 
                    value={stats.percentage} 
                    className="h-3"
                  />
                  
                  {stats.percentage === 100 && (
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-2 text-sm text-emerald-600 dark:text-emerald-400 flex items-center gap-1"
                    >
                      <Sparkles className="w-4 h-4" />
                      Alle Habits für heute erledigt! Großartig!
                    </motion.p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Habit List */}
          <ScrollArea className={cn("pr-4", maxHeight)}>
            {filteredHabits.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="p-8 text-center">
                  <Circle className="w-12 h-12 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
                  <h3 className="text-lg font-medium text-gray-600 dark:text-gray-400 mb-2">
                    Keine Habits gefunden
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-500 mb-4">
                    {searchQuery || filterStatus !== 'all'
                      ? 'Versuche andere Suchbegriffe oder Filter'
                      : 'Erstelle dein erstes Habit, um loszulegen'}
                  </p>
                  {onAddHabit && (
                    <Button onClick={onAddHabit} variant="outline">
                      <Plus className="w-4 h-4 mr-2" />
                      Habit erstellen
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {filteredHabits.map((habit) => (
                    <HabitCard
                      key={habit.id}
                      habit={habit}
                      isCompleted={isHabitCompletedOnDate(habit.id, selectedDate)}
                      onToggle={() => handleToggle(habit)}
                      onEdit={() => onEditHabit?.(habit)}
                      onDelete={() => handleDelete(habit.id)}
                      onPause={() => handlePauseResume(habit)}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </ScrollArea>
        </>
      )}

      {/* Calendar View */}
      {viewMode === 'calendar' && (
        <HabitCalendar 
          habits={habits}
          habitLogs={habitLogs}
          selectedDate={selectedDate}
        />
      )}

      {/* Stats View */}
      {viewMode === 'stats' && (
        <HabitStats habits={habits} habitLogs={habitLogs} />
      )}
    </div>
  );
}
