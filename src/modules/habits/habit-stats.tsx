'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Flame, 
  Trophy, 
  Target, 
  TrendingUp, 
  Calendar,
  BarChart3,
  CheckCircle2,
  Clock,
  Star,
  Award,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { HabitLevel, LEVEL_CONFIG } from './habit-level';
import type { Habit, HabitLog } from '@/types';

interface HabitStatsProps {
  habits: Array<Habit & { 
    currentStreak?: number; 
    longestStreak?: number;
    totalCompletions?: number;
    currentLevel?: number;
    experience?: number;
  }>;
  habitLogs: Record<string, HabitLog[]>;
  selectedHabitId?: string;
}

// Helper to get date string
const getDateString = (date: Date): string => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.toISOString().split('T')[0];
};

// German day names
const DAY_NAMES = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];

export function HabitStats({ 
  habits, 
  habitLogs, 
  selectedHabitId 
}: HabitStatsProps) {
  // Calculate overall statistics
  const overallStats = useMemo(() => {
    const relevantHabits = selectedHabitId 
      ? habits.filter(h => h.id === selectedHabitId)
      : habits;

    const totalCompletions = relevantHabits.reduce(
      (sum, h) => sum + (h.totalCompletions || 0), 0
    );
    
    const averageStreak = relevantHabits.length > 0
      ? Math.round(relevantHabits.reduce((sum, h) => sum + (h.streak || 0), 0) / relevantHabits.length)
      : 0;
    
    const bestStreak = Math.max(...relevantHabits.map(h => h.bestStreak || 0), 0);
    
    const averageLevel = relevantHabits.length > 0
      ? Math.round(relevantHabits.reduce((sum, h) => sum + (h.currentLevel || 1), 0) / relevantHabits.length)
      : 1;

    return {
      totalHabits: relevantHabits.length,
      totalCompletions,
      averageStreak,
      bestStreak,
      averageLevel,
      activeHabits: relevantHabits.filter(h => h.status === 'active').length,
    };
  }, [habits, selectedHabitId]);

  // Calculate weekly completion data
  const weeklyData = useMemo(() => {
    const data: Array<{ date: Date; completed: number; total: number; percentage: number }> = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = getDateString(date);
      
      const relevantHabits = selectedHabitId 
        ? habits.filter(h => h.id === selectedHabitId)
        : habits;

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

      const completed = scheduledHabits.filter(habit => {
        const logs = habitLogs[habit.id] || [];
        return logs.some(log => 
          getDateString(new Date(log.date)) === dateStr && log.completed
        );
      }).length;

      const total = scheduledHabits.length;
      const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

      data.push({ date, completed, total, percentage });
    }
    
    return data;
  }, [habits, habitLogs, selectedHabitId]);

  // Calculate success rate
  const successRate = useMemo(() => {
    const totalPossible = weeklyData.reduce((sum, d) => sum + d.total, 0);
    const totalCompleted = weeklyData.reduce((sum, d) => sum + d.completed, 0);
    return totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0;
  }, [weeklyData]);

  // Get selected habit for display
  const selectedHabit = selectedHabitId 
    ? habits.find(h => h.id === selectedHabitId)
    : null;

  // Get top performing habits
  const topHabits = useMemo(() => {
    return [...habits]
      .sort((a, b) => (b.streak || 0) - (a.streak || 0))
      .slice(0, 5);
  }, [habits]);

  // Get habit completion by day of week
  const completionByDayOfWeek = useMemo(() => {
    const dayStats = Array(7).fill(null).map(() => ({ completed: 0, total: 0 }));
    
    // Check last 30 days
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dayOfWeek = date.getDay();
      const dateStr = getDateString(date);
      
      habits.forEach(habit => {
        // Check if habit was scheduled for this day
        let isScheduled = false;
        switch (habit.frequency) {
          case 'daily':
            isScheduled = true;
            break;
          case 'weekly':
            isScheduled = true;
            break;
          case 'custom':
            isScheduled = habit.daysOfWeek?.includes(dayOfWeek) ?? false;
            break;
        }
        
        if (isScheduled) {
          dayStats[dayOfWeek].total++;
          const logs = habitLogs[habit.id] || [];
          if (logs.some(log => 
            getDateString(new Date(log.date)) === dateStr && log.completed
          )) {
            dayStats[dayOfWeek].completed++;
          }
        }
      });
    }
    
    return dayStats.map((stat, index) => ({
      day: DAY_NAMES[index],
      percentage: stat.total > 0 ? Math.round((stat.completed / stat.total) * 100) : 0,
      completed: stat.completed,
      total: stat.total,
    }));
  }, [habits, habitLogs]);

  // Stats cards data
  const statsCards = [
    {
      title: 'Gesamt erledigt',
      value: overallStats.totalCompletions,
      icon: CheckCircle2,
      color: 'text-green-500',
      bgColor: 'bg-green-100 dark:bg-green-900/30',
    },
    {
      title: 'Aktuelle Streak',
      value: overallStats.averageStreak,
      suffix: 'Tage',
      icon: Flame,
      color: 'text-orange-500',
      bgColor: 'bg-orange-100 dark:bg-orange-900/30',
    },
    {
      title: 'Beste Streak',
      value: overallStats.bestStreak,
      suffix: 'Tage',
      icon: Trophy,
      color: 'text-amber-500',
      bgColor: 'bg-amber-100 dark:bg-amber-900/30',
    },
    {
      title: 'Erfolgsrate',
      value: successRate,
      suffix: '%',
      icon: Target,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-100 dark:bg-emerald-900/30',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-6 h-6" />
            Statistiken
          </h2>
          {selectedHabit && (
            <div className="flex items-center gap-2 mt-1">
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: selectedHabit.color }}
              />
              <span className="text-sm text-gray-500">{selectedHabit.name}</span>
            </div>
          )}
        </div>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {statsCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                      {stat.title}
                    </p>
                    <p className={cn("text-2xl font-bold", stat.color)}>
                      {stat.value}
                      {stat.suffix && (
                        <span className="text-sm font-normal text-gray-500 ml-1">
                          {stat.suffix}
                        </span>
                      )}
                    </p>
                  </div>
                  <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", stat.bgColor)}>
                    <stat.icon className={cn("w-5 h-5", stat.color)} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Weekly Progress Chart */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Calendar className="w-4 h-4" />
            Wochenfortschritt
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-2 h-40">
            {weeklyData.map((day, index) => {
              const dayName = DAY_NAMES[day.date.getDay()];
              const isToday = getDateString(day.date) === getDateString(new Date());
              
              return (
                <div key={index} className="flex-1 flex flex-col items-center gap-2">
                  <div className="flex-1 w-full flex items-end">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${day.percentage}%` }}
                      transition={{ delay: index * 0.05, duration: 0.3 }}
                      className={cn(
                        "w-full rounded-t-md transition-colors",
                        day.percentage === 100 && "bg-green-500",
                        day.percentage >= 50 && day.percentage < 100 && "bg-emerald-400",
                        day.percentage > 0 && day.percentage < 50 && "bg-amber-400",
                        day.percentage === 0 && "bg-gray-200 dark:bg-gray-700"
                      )}
                      style={{ 
                        backgroundColor: selectedHabit?.color && day.percentage > 0
                          ? `${selectedHabit.color}${Math.round(day.percentage * 2.55).toString(16).padStart(2, '0')}`
                          : undefined
                      }}
                    />
                  </div>
                  <div className="text-center">
                    <div className={cn(
                      "text-xs font-medium",
                      isToday ? "text-primary" : "text-gray-500"
                    )}>
                      {dayName}
                    </div>
                    <div className="text-[10px] text-gray-400">
                      {day.completed}/{day.total}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Day of Week Analysis */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <TrendingUp className="w-4 h-4" />
            Nach Wochentag
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {completionByDayOfWeek.map((day, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="w-8 text-sm font-medium text-gray-600 dark:text-gray-400">
                  {day.day}
                </div>
                <div className="flex-1">
                  <Progress 
                    value={day.percentage} 
                    className="h-2"
                  />
                </div>
                <div className="w-16 text-right text-sm text-gray-500">
                  {day.percentage}%
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Level Progress (for selected habit or average) */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Star className="w-4 h-4" />
            Level & XP
          </CardTitle>
        </CardHeader>
        <CardContent>
          {selectedHabit ? (
            <HabitLevel 
              level={selectedHabit.currentLevel || 1}
              experience={selectedHabit.experience || 0}
              color={selectedHabit.color}
            />
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    Durchschnitt Level {overallStats.averageLevel}
                  </div>
                  <div className="text-sm text-gray-500">
                    {LEVEL_CONFIG.getLevelTitle(overallStats.averageLevel)}
                  </div>
                </div>
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
                  <Star className="w-8 h-8 text-white" />
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-900 dark:text-white">
                    {habits.filter(h => (h.currentLevel || 1) >= 10).length}
                  </div>
                  <div className="text-xs text-gray-500">Level 10+</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-900 dark:text-white">
                    {habits.filter(h => (h.currentLevel || 1) >= 20).length}
                  </div>
                  <div className="text-xs text-gray-500">Level 20+</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-900 dark:text-white">
                    {habits.filter(h => (h.currentLevel || 1) >= 30).length}
                  </div>
                  <div className="text-xs text-gray-500">Level 30+</div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Top Habits */}
      {!selectedHabitId && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Award className="w-4 h-4" />
              Top Habits
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topHabits.map((habit, index) => (
                <motion.div
                  key={habit.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <div 
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm"
                    style={{ backgroundColor: habit.color }}
                  >
                    {index + 1}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900 dark:text-white truncate">
                      {habit.name}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Flame className="w-3 h-3 text-orange-500" />
                      <span>{habit.streak || 0} Tage</span>
                      <span className="text-gray-300">•</span>
                      <Trophy className="w-3 h-3 text-amber-500" />
                      <span>Lv.{habit.currentLevel || 1}</span>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {habit.totalCompletions || 0}
                    </div>
                    <div className="text-xs text-gray-500">Total</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Points Summary */}
      <Card className="bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 border-violet-200 dark:border-violet-800">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-violet-500 flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <div className="text-sm text-violet-600 dark:text-violet-400">
                Punkte verdient
              </div>
              <div className="text-2xl font-bold text-violet-700 dark:text-violet-300">
                {overallStats.totalCompletions * 15} XP
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-violet-600 dark:text-violet-400">
                Pro Habit
              </div>
              <div className="text-lg font-semibold text-violet-700 dark:text-violet-300">
                +15 XP
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
