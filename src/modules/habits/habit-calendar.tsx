'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  ChevronLeft, 
  ChevronRight, 
  Flame,
  CheckCircle2,
  Circle,
  Info
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { Habit, HabitLog } from '@/types';

interface HabitCalendarProps {
  habits: Array<Habit & { currentStreak?: number; longestStreak?: number }>;
  habitLogs: Record<string, HabitLog[]>;
  selectedDate?: Date;
  onDateSelect?: (date: Date) => void;
  selectedHabitId?: string;
}

// German month names
const MONTH_NAMES = [
  'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
  'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'
];

// German day names (starting with Monday)
const DAY_NAMES = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

// Helper to get date string for comparison
const getDateString = (date: Date): string => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.toISOString().split('T')[0];
};

// Get completion level for a day (0-4)
const getCompletionLevel = (
  date: Date,
  habits: Array<Habit & { currentStreak?: number; longestStreak?: number }>,
  habitLogs: Record<string, HabitLog[]>,
  selectedHabitId?: string
): { level: number; completed: number; total: number } => {
  const dateStr = getDateString(date);
  const relevantHabits = selectedHabitId 
    ? habits.filter(h => h.id === selectedHabitId)
    : habits;

  if (relevantHabits.length === 0) {
    return { level: 0, completed: 0, total: 0 };
  }

  // Filter habits scheduled for this day
  const scheduledHabits = relevantHabits.filter(habit => {
    const dayOfWeek = date.getDay();
    switch (habit.frequency) {
      case 'daily':
        return true;
      case 'weekly':
        return true;
      case 'custom':
        return habit.daysOfWeek?.includes(dayOfWeek) ?? false;
      default:
        return true;
    }
  });

  const total = scheduledHabits.length;
  if (total === 0) {
    return { level: 0, completed: 0, total: 0 };
  }

  const completed = scheduledHabits.filter(habit => {
    const logs = habitLogs[habit.id] || [];
    return logs.some(log => 
      getDateString(new Date(log.date)) === dateStr && log.completed
    );
  }).length;

  // Calculate level (0-4)
  const percentage = completed / total;
  let level = 0;
  if (percentage > 0) level = 1;
  if (percentage >= 0.25) level = 2;
  if (percentage >= 0.5) level = 3;
  if (percentage >= 0.75) level = 4;
  if (percentage === 1) level = 4;

  return { level, completed, total };
};

// Get color based on completion level
const getLevelColor = (level: number, habitColor?: string): string => {
  if (level === 0) return 'bg-gray-100 dark:bg-gray-800';
  
  const baseColor = habitColor || '#10B981';
  const opacityMap: Record<number, string> = {
    1: '20',
    2: '40',
    3: '60',
    4: '100',
  };
  
  // Return with opacity
  return `bg-[${baseColor}]`;
};

export function HabitCalendar({
  habits,
  habitLogs,
  selectedDate = new Date(),
  onDateSelect,
  selectedHabitId,
}: HabitCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date(selectedDate));
  const [hoveredDate, setHoveredDate] = useState<Date | null>(null);

  // Get calendar days for the current month
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    
    // First day of the month
    const firstDay = new Date(year, month, 1);
    // Last day of the month
    const lastDay = new Date(year, month + 1, 0);
    
    // Get the day of the week for the first day (0 = Sunday)
    let firstDayOfWeek = firstDay.getDay();
    // Adjust for Monday start (0 = Monday)
    firstDayOfWeek = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
    
    const days: Array<Date | null> = [];
    
    // Add empty days for alignment
    for (let i = 0; i < firstDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add all days of the month
    for (let day = 1; day <= lastDay.getDate(); day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  }, [currentMonth]);

  // Navigate months
  const goToPreviousMonth = () => {
    setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const goToToday = () => {
    setCurrentMonth(new Date());
    onDateSelect?.(new Date());
  };

  // Check if date is today
  const isToday = (date: Date): boolean => {
    const today = new Date();
    return getDateString(date) === getDateString(today);
  };

  // Check if date is selected
  const isSelected = (date: Date): boolean => {
    return getDateString(date) === getDateString(selectedDate);
  };

  // Get streak visualization data
  const getStreakInfo = () => {
    let currentStreak = 0;
    let bestStreak = 0;
    let tempStreak = 0;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Check last 30 days for streaks
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      const { level } = getCompletionLevel(date, habits, habitLogs, selectedHabitId);
      
      if (level >= 3) {
        tempStreak++;
        if (i === 0 || currentStreak > 0) {
          currentStreak = tempStreak;
        }
      } else {
        bestStreak = Math.max(bestStreak, tempStreak);
        tempStreak = 0;
        if (currentStreak === 0 && i > 0) {
          currentStreak = 0;
        }
      }
    }
    
    bestStreak = Math.max(bestStreak, tempStreak);
    
    return { currentStreak, bestStreak };
  };

  const streakInfo = getStreakInfo();

  // Get selected habit for display
  const selectedHabit = selectedHabitId 
    ? habits.find(h => h.id === selectedHabitId)
    : null;

  return (
    <div className="space-y-4">
      {/* Header */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <CardTitle className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-orange-500" />
                Habit Kalender
              </CardTitle>
              
              {/* Streak Badges */}
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="gap-1">
                  <Flame className="w-3 h-3 text-orange-500" />
                  {streakInfo.currentStreak} Tage
                </Badge>
              </div>
            </div>
            
            <Button variant="outline" size="sm" onClick={goToToday}>
              Heute
            </Button>
          </div>
          
          {selectedHabit && (
            <div className="flex items-center gap-2 mt-2">
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: selectedHabit.color }}
              />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {selectedHabit.name}
              </span>
            </div>
          )}
        </CardHeader>
        
        <CardContent>
          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-4">
            <Button variant="ghost" size="icon" onClick={goToPreviousMonth}>
              <ChevronLeft className="w-5 h-5" />
            </Button>
            
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {MONTH_NAMES[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </h3>
            
            <Button variant="ghost" size="icon" onClick={goToNextMonth}>
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>

          {/* Day Names Header */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {DAY_NAMES.map(day => (
              <div 
                key={day}
                className="text-center text-xs font-medium text-gray-500 dark:text-gray-400 py-2"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((date, index) => {
              if (!date) {
                return <div key={`empty-${index}`} className="h-10" />;
              }

              const { level, completed, total } = getCompletionLevel(
                date, habits, habitLogs, selectedHabitId
              );
              const habitColor = selectedHabit?.color || '#10B981';
              
              // Calculate opacity based on level
              const opacity = level === 0 ? 0 : level * 0.25;

              return (
                <TooltipProvider key={getDateString(date)}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onDateSelect?.(date)}
                        onMouseEnter={() => setHoveredDate(date)}
                        onMouseLeave={() => setHoveredDate(null)}
                        className={cn(
                          "h-10 rounded-lg flex items-center justify-center text-sm font-medium transition-all relative",
                          isToday(date) && "ring-2 ring-primary",
                          isSelected(date) && "ring-2 ring-primary ring-offset-2",
                          level === 0 && "bg-gray-50 dark:bg-gray-800/50 text-gray-400",
                          level > 0 && "text-white"
                        )}
                        style={{
                          backgroundColor: level > 0 
                            ? `${habitColor}${Math.round(opacity * 255).toString(16).padStart(2, '0')}`
                            : undefined
                        }}
                      >
                        {date.getDate()}
                        
                        {/* Completion indicator */}
                        {level > 0 && level < 4 && (
                          <span className="absolute bottom-0.5 right-0.5 text-[8px]">
                            {completed}/{total}
                          </span>
                        )}
                      </motion.button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-xs">
                      <div className="text-center">
                        <div className="font-semibold">
                          {date.getDate()}. {MONTH_NAMES[date.getMonth()]}
                        </div>
                        <div className="text-sm text-gray-400 mt-1">
                          {completed} von {total} Habits erledigt
                        </div>
                        {level === 4 && (
                          <Badge variant="secondary" className="mt-2 bg-green-100 text-green-700">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            Perfekt!
                          </Badge>
                        )}
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex items-center justify-center gap-4 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <div className="w-4 h-4 rounded bg-gray-100 dark:bg-gray-800" />
              <span>Keine</span>
            </div>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4].map(lvl => (
                <div 
                  key={lvl}
                  className="w-4 h-4 rounded"
                  style={{ 
                    backgroundColor: `${selectedHabit?.color || '#10B981'}${Math.round(lvl * 0.25 * 255).toString(16).padStart(2, '0')}` 
                  }}
                />
              ))}
              <span className="text-xs text-gray-500 ml-1">Vollständig</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Streak Details */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                <Flame className="w-5 h-5 text-orange-500" />
              </div>
              <div>
                <div className="font-semibold text-gray-900 dark:text-white">
                  Aktuelle Streak
                </div>
                <div className="text-sm text-gray-500">
                  {streakInfo.currentStreak} Tage in Folge
                </div>
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-2xl font-bold text-orange-500">
                {streakInfo.currentStreak}
              </div>
              <div className="text-xs text-gray-500">
                Beste: {streakInfo.bestStreak}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
