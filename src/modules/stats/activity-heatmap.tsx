'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity,
  Calendar,
  Info,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useTaskStore } from '@/stores/task-store';
import { useHabitStore } from '@/stores/habit-store';
import { useGamificationStore } from '@/stores/gamification-store';
import { 
  format, 
  subYears, 
  eachDayOfInterval, 
  startOfYear, 
  endOfYear, 
  getDay,
  isSameDay,
  isToday,
  subDays,
  startOfWeek,
  endOfWeek,
  getWeek
} from 'date-fns';
import { de } from 'date-fns/locale';

// Activity levels and colors
const activityLevels = [
  { level: 0, label: 'Keine Aktivität', color: 'bg-gray-100 dark:bg-gray-800' },
  { level: 1, label: 'Niedrig', color: 'bg-emerald-200 dark:bg-emerald-900' },
  { level: 2, label: 'Mittel', color: 'bg-emerald-400 dark:bg-emerald-700' },
  { level: 3, label: 'Hoch', color: 'bg-emerald-600 dark:bg-emerald-500' },
  { level: 4, label: 'Sehr hoch', color: 'bg-emerald-800 dark:bg-emerald-400' },
];

// Get activity level based on count
const getActivityLevel = (count: number): number => {
  if (count === 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 10) return 3;
  return 4;
};

interface DayData {
  date: Date;
  count: number;
  level: number;
  tasks: number;
  habits: number;
  focus: number;
}

interface ActivityHeatmapProps {
  compact?: boolean;
}

export function ActivityHeatmap({ compact = false }: ActivityHeatmapProps) {
  const { tasks } = useTaskStore();
  const { habitLogs } = useHabitStore();
  const { focusMinutes } = useGamificationStore();
  const [hoveredDay, setHoveredDay] = useState<DayData | null>(null);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  // Generate heatmap data
  const heatmapData = useMemo(() => {
    const today = new Date();
    const yearStart = new Date(selectedYear, 0, 1);
    const yearEnd = selectedYear === today.getFullYear() 
      ? today 
      : new Date(selectedYear, 11, 31);
    
    const days = eachDayOfInterval({ start: yearStart, end: yearEnd });
    
    return days.map((day) => {
      // Count tasks completed on this day
      const dayTasks = tasks.filter(t => {
        if (!t.completedAt) return false;
        return isSameDay(new Date(t.completedAt), day);
      });

      // Count habits completed on this day
      let dayHabits = 0;
      Object.values(habitLogs).forEach(logs => {
        logs.forEach(log => {
          if (isSameDay(new Date(log.date), day) && log.completed) {
            dayHabits++;
          }
        });
      });

      const count = dayTasks.length + dayHabits;
      const level = getActivityLevel(count);

      return {
        date: day,
        count,
        level,
        tasks: dayTasks.length,
        habits: dayHabits,
        focus: 0, // Placeholder
      };
    });
  }, [tasks, habitLogs, selectedYear]);

  // Group days by weeks
  const weeksData = useMemo(() => {
    const weeks: DayData[][] = [];
    let currentWeek: DayData[] = [];
    
    // Pad first week if needed
    const firstDay = heatmapData[0];
    if (firstDay) {
      const firstDayOfWeek = getDay(firstDay.date);
      // In Germany, week starts on Monday (1), so we adjust
      const offset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
      for (let i = 0; i < offset; i++) {
        currentWeek.push({ date: new Date(0), count: 0, level: 0, tasks: 0, habits: 0, focus: 0 });
      }
    }

    heatmapData.forEach((day) => {
      const dayOfWeek = getDay(day.date);
      // Sunday = 0, but we want it at the end
      if (dayOfWeek === 0) {
        currentWeek.push(day);
        weeks.push(currentWeek);
        currentWeek = [];
      } else {
        currentWeek.push(day);
      }
    });

    // Push remaining days
    if (currentWeek.length > 0) {
      weeks.push(currentWeek);
    }

    return weeks;
  }, [heatmapData]);

  // Calculate stats
  const stats = useMemo(() => {
    const activeDays = heatmapData.filter(d => d.count > 0).length;
    const totalActivities = heatmapData.reduce((sum, d) => sum + d.count, 0);
    const maxStreak = calculateMaxStreak(heatmapData);
    const currentStreak = calculateCurrentStreak(heatmapData);

    return {
      activeDays,
      totalActivities,
      maxStreak,
      currentStreak,
    };
  }, [heatmapData]);

  // Calculate max streak
  function calculateMaxStreak(data: DayData[]): number {
    let maxStreak = 0;
    let currentStreak = 0;
    
    data.forEach(day => {
      if (day.count > 0) {
        currentStreak++;
        maxStreak = Math.max(maxStreak, currentStreak);
      } else {
        currentStreak = 0;
      }
    });
    
    return maxStreak;
  }

  // Calculate current streak
  function calculateCurrentStreak(data: DayData[]): number {
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = data.length - 1; i >= 0; i--) {
      const day = data[i];
      const dayDate = new Date(day.date);
      dayDate.setHours(0, 0, 0, 0);
      
      if (dayDate > today) continue;
      
      if (day.count > 0) {
        streak++;
      } else if (dayDate < today) {
        break;
      }
    }
    
    return streak;
  }

  // Month labels
  const months = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
  const dayLabels = ['Mo', '', 'Mi', '', 'Fr', '', 'So'];

  const canGoBack = selectedYear > new Date().getFullYear() - 5;
  const canGoForward = selectedYear < new Date().getFullYear();

  return (
    <Card className={compact ? 'p-0' : ''}>
      <CardHeader className={compact ? 'p-3' : ''}>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-500" />
            <span>Aktivitäts-Heatmap</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedYear(y => y - 1)}
              disabled={!canGoBack}
              className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-30"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <Badge variant="secondary">{selectedYear}</Badge>
            <button
              onClick={() => setSelectedYear(y => y + 1)}
              disabled={!canGoForward}
              className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-30"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className={compact ? 'p-3 pt-0' : ''}>
        {/* Stats */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{stats.activeDays}</div>
            <div className="text-xs text-gray-500">Aktive Tage</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-emerald-500">{stats.totalActivities}</div>
            <div className="text-xs text-gray-500">Aktivitäten</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-500">{stats.maxStreak}</div>
            <div className="text-xs text-gray-500">Längster Streak</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-amber-500">{stats.currentStreak}</div>
            <div className="text-xs text-gray-500">Akt. Streak</div>
          </div>
        </div>

        {/* Heatmap */}
        <div className="overflow-x-auto pb-2">
          <TooltipProvider delayDuration={0}>
            <div className="inline-flex gap-0.5">
              {/* Day labels */}
              <div className="flex flex-col gap-0.5 mr-1">
                {dayLabels.map((label, i) => (
                  <div 
                    key={i} 
                    className="h-3 text-[10px] text-gray-400 flex items-center justify-end pr-1"
                  >
                    {label}
                  </div>
                ))}
              </div>

              {/* Weeks */}
              {weeksData.map((week, weekIndex) => (
                <div key={weekIndex} className="flex flex-col gap-0.5">
                  {/* Month label */}
                  {weekIndex === 0 && (
                    <div className="h-4 text-[10px] text-gray-400">
                      {months[0]}
                    </div>
                  )}
                  
                  {week.map((day, dayIndex) => {
                    const levelConfig = activityLevels[day.level];
                    const isCurrentDay = isToday(day.date);
                    
                    return (
                      <Tooltip key={`${weekIndex}-${dayIndex}`}>
                        <TooltipTrigger asChild>
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: weekIndex * 0.01 }}
                            onMouseEnter={() => setHoveredDay(day)}
                            onMouseLeave={() => setHoveredDay(null)}
                            className={cn(
                              "w-3 h-3 rounded-sm transition-all",
                              levelConfig.color,
                              isCurrentDay && "ring-1 ring-primary",
                              day.date.getTime() === 0 && "invisible"
                            )}
                          />
                        </TooltipTrigger>
                        <TooltipContent side="top" className="text-xs">
                          {day.date.getTime() > 0 && (
                            <div className="p-1">
                              <div className="font-semibold">
                                {format(day.date, 'EEEE, d. MMMM yyyy', { locale: de })}
                              </div>
                              <div className="text-gray-400 mt-1">
                                {day.count} Aktivitäten
                              </div>
                              <div className="flex gap-2 mt-1">
                                <span className="text-green-400">{day.tasks} Aufgaben</span>
                                <span className="text-emerald-400">{day.habits} Habits</span>
                              </div>
                            </div>
                          )}
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </div>
              ))}
            </div>
          </TooltipProvider>
        </div>

        {/* Legend */}
        <div className="flex items-center justify-between mt-4 text-xs text-gray-500">
          <span>Weniger</span>
          <div className="flex gap-1">
            {activityLevels.map((level) => (
              <div
                key={level.level}
                className={cn("w-3 h-3 rounded-sm", level.color)}
              />
            ))}
          </div>
          <span>Mehr</span>
        </div>
      </CardContent>
    </Card>
  );
}
