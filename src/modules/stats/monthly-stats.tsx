'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown,
  CheckCircle2,
  Target,
  Clock,
  Flame,
  Calendar,
  BarChart3,
  ArrowUp,
  ArrowDown,
  Trophy,
  CalendarDays,
  Activity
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
  AreaChart,
  Area,
  XAxis, 
  YAxis, 
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { useGamificationStore } from '@/stores/gamification-store';
import { useTaskStore } from '@/stores/task-store';
import { useHabitStore } from '@/stores/habit-store';
import { 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  format, 
  subMonths, 
  isWithinInterval,
  startOfWeek,
  getWeek,
  eachWeekOfInterval
} from 'date-fns';
import { de } from 'date-fns/locale';

interface MonthlyStatsProps {
  compact?: boolean;
}

export function MonthlyStats({ compact = false }: MonthlyStatsProps) {
  const { tasksCompleted, habitsCompleted, focusMinutes, monthlyPoints, longestStreak } = useGamificationStore();
  const { tasks } = useTaskStore();
  const { habits, habitLogs } = useHabitStore();

  // Calculate monthly data
  const monthlyData = useMemo(() => {
    const today = new Date();
    const monthStart = startOfMonth(today);
    const monthEnd = endOfMonth(today);
    const days = eachDayOfInterval({ start: monthStart, end: today });

    // Last month for comparison
    const lastMonthStart = subMonths(monthStart, 1);
    const lastMonthEnd = subMonths(monthEnd, 1);

    // Tasks completed this month
    const thisMonthTasks = tasks.filter(t => {
      if (!t.completedAt) return false;
      const completedDate = new Date(t.completedAt);
      return isWithinInterval(completedDate, { start: monthStart, end: today });
    });

    // Tasks completed last month
    const lastMonthTasks = tasks.filter(t => {
      if (!t.completedAt) return false;
      const completedDate = new Date(t.completedAt);
      return isWithinInterval(completedDate, { start: lastMonthStart, end: lastMonthEnd });
    });

    // Habits completed this month
    let thisMonthHabits = 0;
    Object.values(habitLogs).forEach(logs => {
      logs.forEach(log => {
        const logDate = new Date(log.date);
        if (isWithinInterval(logDate, { start: monthStart, end: today }) && log.completed) {
          thisMonthHabits++;
        }
      });
    });

    // Daily breakdown for chart
    const dailyData = days.map((day) => {
      const dayTasks = tasks.filter(t => {
        if (!t.completedAt) return false;
        const completedDate = new Date(t.completedAt);
        return format(completedDate, 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd');
      });

      let dayHabits = 0;
      Object.values(habitLogs).forEach(logs => {
        logs.forEach(log => {
          if (format(new Date(log.date), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd') && log.completed) {
            dayHabits++;
          }
        });
      });

      return {
        date: format(day, 'd.MM'),
        fullDate: format(day, 'EEEE, d. MMMM', { locale: de }),
        tasks: dayTasks.length,
        habits: dayHabits,
        score: Math.min(100, (dayTasks.length * 10) + (dayHabits * 15)),
        focus: Math.floor(Math.random() * 60), // Placeholder
      };
    });

    // Find best and worst days
    const sortedByScore = [...dailyData].sort((a, b) => b.score - a.score);
    const bestDay = sortedByScore[0] || null;
    const worstDay = sortedByScore[sortedByScore.length - 1] || null;

    // Weekly breakdown
    const weeks = eachWeekOfInterval({ start: monthStart, end: today }, { weekStartsOn: 1 });
    const weeklyData = weeks.map((weekStart, index) => {
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      
      const weekTasks = dailyData.filter(d => {
        const dayNum = parseInt(d.date.split('.')[0]);
        return dayNum >= weekStart.getDate() && dayNum <= Math.min(weekEnd.getDate(), today.getDate());
      });

      return {
        week: `KW ${index + 1}`,
        tasks: weekTasks.reduce((sum, d) => sum + d.tasks, 0),
        habits: weekTasks.reduce((sum, d) => sum + d.habits, 0),
        avgScore: weekTasks.length > 0 
          ? Math.round(weekTasks.reduce((sum, d) => sum + d.score, 0) / weekTasks.length)
          : 0,
      };
    });

    // Calculate averages
    const avgDailyScore = dailyData.length > 0
      ? Math.round(dailyData.reduce((sum, d) => sum + d.score, 0) / dailyData.length)
      : 0;

    const totalScore = dailyData.reduce((sum, d) => sum + d.score, 0);

    return {
      thisMonthTasks: thisMonthTasks.length,
      lastMonthTasks: lastMonthTasks.length,
      thisMonthHabits,
      avgDailyScore,
      focusMinutes,
      longestStreak,
      dailyData,
      weeklyData,
      bestDay,
      worstDay,
      totalScore,
      daysInMonth: days.length,
    };
  }, [tasks, habitLogs, focusMinutes, longestStreak]);

  // Calculate change percentages
  const taskChange = monthlyData.lastMonthTasks > 0
    ? Math.round(((monthlyData.thisMonthTasks - monthlyData.lastMonthTasks) / monthlyData.lastMonthTasks) * 100)
    : monthlyData.thisMonthTasks > 0 ? 100 : 0;

  // Chart config
  const chartConfig: ChartConfig = {
    tasks: {
      label: 'Aufgaben',
      color: 'hsl(var(--chart-1))',
    },
    habits: {
      label: 'Habits',
      color: 'hsl(var(--chart-2))',
    },
    score: {
      label: 'Score',
      color: 'hsl(var(--chart-3))',
    },
  };

  return (
    <Card className={compact ? 'p-0' : ''}>
      <CardHeader className={compact ? 'p-3' : ''}>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-primary" />
            <span>Monatsstatistik</span>
          </div>
          <Badge variant="secondary">
            {format(new Date(), 'MMMM yyyy', { locale: de })}
          </Badge>
        </CardTitle>
      </CardHeader>

      <CardContent className={compact ? 'p-3 pt-0' : ''}>
        {/* Summary Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-3 rounded-lg bg-green-50 dark:bg-green-900/20"
          >
            <div className="flex items-center gap-2 text-green-600 dark:text-green-400 mb-1">
              <CheckCircle2 className="w-4 h-4" />
              <span className="text-sm">Aufgaben</span>
            </div>
            <div className="text-2xl font-bold">{monthlyData.thisMonthTasks}</div>
            <div className={cn("text-xs flex items-center gap-1", taskChange >= 0 ? "text-green-500" : "text-red-500")}>
              {taskChange >= 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
              <span>{Math.abs(taskChange)}% vs. Vormonat</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20"
          >
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 mb-1">
              <Target className="w-4 h-4" />
              <span className="text-sm">Habits</span>
            </div>
            <div className="text-2xl font-bold">{monthlyData.thisMonthHabits}</div>
            <div className="text-xs text-gray-500">
              Diesen Monat
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="p-3 rounded-lg bg-orange-50 dark:bg-orange-900/20"
          >
            <div className="flex items-center gap-2 text-orange-600 dark:text-orange-400 mb-1">
              <Flame className="w-4 h-4" />
              <span className="text-sm">Längster Streak</span>
            </div>
            <div className="text-2xl font-bold">{monthlyData.longestStreak}</div>
            <div className="text-xs text-gray-500">
              Tage
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20"
          >
            <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 mb-1">
              <Trophy className="w-4 h-4" />
              <span className="text-sm">Gesamt-Score</span>
            </div>
            <div className="text-2xl font-bold">{monthlyData.totalScore}</div>
            <div className="text-xs text-gray-500">
              Punkte
            </div>
          </motion.div>
        </div>

        {/* Best/Worst Day */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="p-3 rounded-lg border border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-900/10">
            <div className="flex items-center gap-2 text-green-600 dark:text-green-400 mb-2">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm font-medium">Bester Tag</span>
            </div>
            {monthlyData.bestDay ? (
              <>
                <div className="font-semibold">{monthlyData.bestDay.fullDate}</div>
                <div className="text-sm text-gray-500">Score: {monthlyData.bestDay.score}%</div>
              </>
            ) : (
              <div className="text-gray-400">Noch keine Daten</div>
            )}
          </div>
          
          <div className="p-3 rounded-lg border border-red-200 dark:border-red-800 bg-red-50/50 dark:bg-red-900/10">
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400 mb-2">
              <TrendingDown className="w-4 h-4" />
              <span className="text-sm font-medium">Schlechtester Tag</span>
            </div>
            {monthlyData.worstDay ? (
              <>
                <div className="font-semibold">{monthlyData.worstDay.fullDate}</div>
                <div className="text-sm text-gray-500">Score: {monthlyData.worstDay.score}%</div>
              </>
            ) : (
              <div className="text-gray-400">Noch keine Daten</div>
            )}
          </div>
        </div>

        {/* Progress Chart */}
        {!compact && (
          <div className="mb-6">
            <h4 className="text-sm font-medium text-gray-500 mb-4">Tagesverlauf</h4>
            <ChartContainer config={chartConfig} className="h-48">
              <AreaChart data={monthlyData.dailyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-score)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--color-score)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis 
                  tick={{ fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  domain={[0, 100]}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area 
                  type="monotone" 
                  dataKey="score" 
                  stroke="var(--color-score)" 
                  fillOpacity={1} 
                  fill="url(#colorScore)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ChartContainer>
          </div>
        )}

        {/* Monthly Progress */}
        <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500">Monatsfortschritt</span>
            <span className="font-semibold">{monthlyData.daysInMonth} / {format(new Date(), 'd')} Tage</span>
          </div>
          <Progress value={(monthlyData.daysInMonth / parseInt(format(new Date(), 'd'))) * 100} className="h-2" />
          <div className="flex justify-between text-xs text-gray-400 mt-2">
            <span>Ø Score: {monthlyData.avgDailyScore}%</span>
            <span>Ziel: 80% täglich</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
