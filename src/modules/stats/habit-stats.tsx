'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Target,
  Flame,
  TrendingUp,
  Calendar,
  BarChart3,
  CheckCircle2,
  Award
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { 
  BarChart,
  Bar,
  XAxis, 
  YAxis, 
  CartesianGrid,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import { useHabitStore } from '@/stores/habit-store';
import { format, eachDayOfInterval, subDays, getDay, startOfWeek, endOfWeek } from 'date-fns';
import { de } from 'date-fns/locale';

interface HabitStatsProps {
  compact?: boolean;
}

export function HabitStats({ compact = false }: HabitStatsProps) {
  const { habits, habitLogs, calculateSuccessRate, getHabitStats } = useHabitStore();

  // Calculate overall habit stats
  const overallStats = useMemo(() => {
    const activeHabits = habits.filter(h => h.status === 'active');
    const totalHabits = activeHabits.length;
    
    // Overall success rate
    const avgSuccessRate = activeHabits.length > 0
      ? Math.round(activeHabits.reduce((sum, h) => sum + calculateSuccessRate(h.id, 'week'), 0) / activeHabits.length)
      : 0;

    // Total completions this week
    const today = new Date();
    const weekStart = startOfWeek(today, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(today, { weekStartsOn: 1 });
    
    let weeklyCompletions = 0;
    Object.values(habitLogs).forEach(logs => {
      logs.forEach(log => {
        const logDate = new Date(log.date);
        if (log.completed && logDate >= weekStart && logDate <= today) {
          weeklyCompletions++;
        }
      });
    });

    // Best streak among all habits
    const bestStreak = Math.max(0, ...habits.map(h => h.bestStreak || 0));
    const totalStreak = Math.max(0, ...habits.map(h => h.streak || 0));

    return {
      totalHabits,
      avgSuccessRate,
      weeklyCompletions,
      bestStreak,
      totalStreak,
    };
  }, [habits, habitLogs, calculateSuccessRate]);

  // Stats by weekday
  const weekdayStats = useMemo(() => {
    const days = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
    const today = new Date();
    
    return days.map((day, index) => {
      let completions = 0;
      let total = 0;
      
      // Look at last 4 weeks for each weekday
      for (let week = 0; week < 4; week++) {
        const date = subDays(today, (today.getDay() - 1 - index) + (week * 7));
        Object.values(habitLogs).forEach(logs => {
          logs.forEach(log => {
            if (format(new Date(log.date), 'EEE', { locale: de }) === format(date, 'EEE', { locale: de })) {
              total++;
              if (log.completed) completions++;
            }
          });
        });
      }

      return {
        day,
        completions,
        rate: total > 0 ? Math.round((completions / total) * 100) : 0,
      };
    });
  }, [habitLogs]);

  // Per-habit stats
  const habitPerformance = useMemo(() => {
    return habits.slice(0, 5).map(habit => {
      const stats = getHabitStats(habit.id);
      return {
        name: habit.name,
        streak: habit.streak || stats.currentStreak,
        successRate: stats.successRate,
        color: habit.color,
      };
    });
  }, [habits, getHabitStats]);

  // Radar chart data for habit categories
  const radarData = useMemo(() => {
    return weekdayStats.map(d => ({
      day: d.day,
      rate: d.rate,
      fullMark: 100,
    }));
  }, [weekdayStats]);

  // Chart config
  const chartConfig: ChartConfig = {
    rate: {
      label: 'Erfolgsrate',
      color: 'hsl(var(--chart-1))',
    },
    completions: {
      label: 'Abgeschlossen',
      color: 'hsl(var(--chart-2))',
    },
  };

  return (
    <Card className={compact ? 'p-0' : ''}>
      <CardHeader className={compact ? 'p-3' : ''}>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-500" />
            <span>Habit-Statistiken</span>
          </div>
          <Badge variant="secondary">
            {overallStats.totalHabits} Habits
          </Badge>
        </CardTitle>
      </CardHeader>

      <CardContent className={compact ? 'p-3 pt-0' : ''}>
        {/* Overall Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20"
          >
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 mb-1">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm">Erfolgsrate</span>
            </div>
            <div className="text-2xl font-bold">{overallStats.avgSuccessRate}%</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-3 rounded-lg bg-green-50 dark:bg-green-900/20"
          >
            <div className="flex items-center gap-2 text-green-600 dark:text-green-400 mb-1">
              <CheckCircle2 className="w-4 h-4" />
              <span className="text-sm">Diese Woche</span>
            </div>
            <div className="text-2xl font-bold">{overallStats.weeklyCompletions}</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-3 rounded-lg bg-orange-50 dark:bg-orange-900/20"
          >
            <div className="flex items-center gap-2 text-orange-600 dark:text-orange-400 mb-1">
              <Flame className="w-4 h-4" />
              <span className="text-sm">Akt. Streak</span>
            </div>
            <div className="text-2xl font-bold">{overallStats.totalStreak}</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20"
          >
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 mb-1">
              <Award className="w-4 h-4" />
              <span className="text-sm">Bester Streak</span>
            </div>
            <div className="text-2xl font-bold">{overallStats.bestStreak}</div>
          </motion.div>
        </div>

        {/* By Weekday Chart */}
        {!compact && (
          <div className="mb-6">
            <h4 className="text-sm font-medium text-gray-500 mb-4">Nach Wochentag</h4>
            <ChartContainer config={chartConfig} className="h-40">
              <BarChart data={weekdayStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
                <XAxis 
                  dataKey="day" 
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  domain={[0, 100]}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="rate" fill="var(--color-rate)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </div>
        )}

        {/* Per-Habit Performance */}
        {!compact && habitPerformance.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-4">Nach Habit</h4>
            <div className="space-y-3">
              {habitPerformance.map((habit, index) => (
                <motion.div
                  key={habit.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: habit.color }}
                  />
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">{habit.name}</span>
                      <span className="text-gray-500">{habit.successRate}%</span>
                    </div>
                    <Progress value={habit.successRate} className="h-1.5" />
                  </div>
                  {habit.streak > 0 && (
                    <Badge variant="secondary" className="gap-1">
                      <Flame className="w-3 h-3" />
                      {habit.streak}
                    </Badge>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Radar Chart for Weekly Overview */}
        {!compact && (
          <div className="mt-6">
            <h4 className="text-sm font-medium text-gray-500 mb-4">Wochenübersicht</h4>
            <ChartContainer config={chartConfig} className="h-48">
              <RadarChart data={radarData}>
                <PolarGrid className="stroke-gray-200 dark:stroke-gray-700" />
                <PolarAngleAxis 
                  dataKey="day" 
                  tick={{ fontSize: 12 }}
                />
                <PolarRadiusAxis 
                  angle={90} 
                  domain={[0, 100]}
                  tick={{ fontSize: 10 }}
                />
                <Radar
                  name="Erfolgsrate"
                  dataKey="rate"
                  stroke="hsl(var(--chart-1))"
                  fill="hsl(var(--chart-1))"
                  fillOpacity={0.3}
                />
              </RadarChart>
            </ChartContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
