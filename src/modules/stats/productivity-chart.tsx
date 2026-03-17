'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp,
  BarChart3,
  LineChart,
  Calendar,
  Clock,
  CheckCircle2,
  Target
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart';
import { 
  LineChart as RechartsLineChart,
  Line,
  XAxis, 
  YAxis, 
  CartesianGrid,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar
} from 'recharts';
import { useGamificationStore } from '@/stores/gamification-store';
import { useTaskStore } from '@/stores/task-store';
import { useHabitStore } from '@/stores/habit-store';
import { 
  format, 
  subDays, 
  subWeeks, 
  eachDayOfInterval, 
  eachWeekOfInterval,
  startOfWeek,
  endOfWeek,
  isWithinInterval
} from 'date-fns';
import { de } from 'date-fns/locale';

type ViewMode = 'daily' | 'weekly';
type ChartType = 'line' | 'area' | 'bar';

interface ProductivityChartProps {
  compact?: boolean;
}

export function ProductivityChart({ compact = false }: ProductivityChartProps) {
  const { tasksCompleted, habitsCompleted, focusMinutes, dailyPoints, weeklyPoints } = useGamificationStore();
  const { tasks } = useTaskStore();
  const { habits, habitLogs } = useHabitStore();
  
  const [viewMode, setViewMode] = useState<ViewMode>('daily');
  const [chartType, setChartType] = useState<ChartType>('area');

  // Generate chart data
  const chartData = useMemo(() => {
    if (viewMode === 'daily') {
      // Last 14 days
      const today = new Date();
      const startDate = subDays(today, 13);
      const days = eachDayOfInterval({ start: startDate, end: today });

      return days.map((day) => {
        // Count tasks
        const dayTasks = tasks.filter(t => {
          if (!t.completedAt) return false;
          return format(new Date(t.completedAt), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd');
        });

        // Count habits
        let dayHabits = 0;
        Object.values(habitLogs).forEach(logs => {
          logs.forEach(log => {
            if (format(new Date(log.date), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd') && log.completed) {
              dayHabits++;
            }
          });
        });

        // Simulated focus minutes for demo
        const dayFocus = Math.floor(Math.random() * 120);

        // Calculate productivity score
        const score = Math.min(100, (dayTasks.length * 10) + (dayHabits * 15) + Math.floor(dayFocus / 6));

        return {
          date: format(day, 'EEE', { locale: de }),
          fullDate: format(day, 'd. MMM', { locale: de }),
          tasks: dayTasks.length,
          habits: dayHabits,
          focus: dayFocus,
          score,
        };
      });
    } else {
      // Last 8 weeks
      const today = new Date();
      const weeks = [];
      
      for (let i = 7; i >= 0; i--) {
        const weekStart = startOfWeek(subWeeks(today, i), { weekStartsOn: 1 });
        const weekEnd = endOfWeek(subWeeks(today, i), { weekStartsOn: 1 });
        
        // Count tasks for this week
        const weekTasks = tasks.filter(t => {
          if (!t.completedAt) return false;
          const completedDate = new Date(t.completedAt);
          return isWithinInterval(completedDate, { start: weekStart, end: weekEnd });
        });

        // Count habits for this week
        let weekHabits = 0;
        Object.values(habitLogs).forEach(logs => {
          logs.forEach(log => {
            const logDate = new Date(log.date);
            if (isWithinInterval(logDate, { start: weekStart, end: weekEnd }) && log.completed) {
              weekHabits++;
            }
          });
        });

        const weekFocus = Math.floor(Math.random() * 600);
        const score = Math.min(100, (weekTasks.length * 5) + (weekHabits * 3) + Math.floor(weekFocus / 30));

        weeks.push({
          date: `KW ${format(weekStart, 'w')}`,
          fullDate: `${format(weekStart, 'd.MMM')} - ${format(weekEnd, 'd.MMM', { locale: de })}`,
          tasks: weekTasks.length,
          habits: weekHabits,
          focus: weekFocus,
          score,
        });
      }

      return weeks;
    }
  }, [tasks, habitLogs, viewMode]);

  // Calculate summary stats
  const summaryStats = useMemo(() => {
    const totalTasks = chartData.reduce((sum, d) => sum + d.tasks, 0);
    const totalHabits = chartData.reduce((sum, d) => sum + d.habits, 0);
    const totalFocus = chartData.reduce((sum, d) => sum + d.focus, 0);
    const avgScore = Math.round(chartData.reduce((sum, d) => sum + d.score, 0) / chartData.length);

    return { totalTasks, totalHabits, totalFocus, avgScore };
  }, [chartData]);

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
    focus: {
      label: 'Fokus (min)',
      color: 'hsl(var(--chart-3))',
    },
    score: {
      label: 'Score',
      color: 'hsl(var(--chart-4))',
    },
  };

  // Render chart based on type
  const renderChart = () => {
    const commonProps = {
      data: chartData,
      margin: { top: 10, right: 10, left: -20, bottom: 0 },
    };

    switch (chartType) {
      case 'line':
        return (
          <RechartsLineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Line 
              type="monotone" 
              dataKey="tasks" 
              stroke="var(--color-tasks)" 
              strokeWidth={2}
              dot={{ r: 3 }}
            />
            <Line 
              type="monotone" 
              dataKey="habits" 
              stroke="var(--color-habits)" 
              strokeWidth={2}
              dot={{ r: 3 }}
            />
            <Line 
              type="monotone" 
              dataKey="score" 
              stroke="var(--color-score)" 
              strokeWidth={2}
              dot={{ r: 3 }}
            />
          </RechartsLineChart>
        );
      
      case 'area':
        return (
          <AreaChart {...commonProps}>
            <defs>
              <linearGradient id="fillTasks" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-tasks)" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="var(--color-tasks)" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="fillHabits" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-habits)" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="var(--color-habits)" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="fillScore" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-score)" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="var(--color-score)" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Area 
              type="monotone" 
              dataKey="tasks" 
              stroke="var(--color-tasks)" 
              fill="url(#fillTasks)"
              strokeWidth={2}
            />
            <Area 
              type="monotone" 
              dataKey="habits" 
              stroke="var(--color-habits)" 
              fill="url(#fillHabits)"
              strokeWidth={2}
            />
            <Area 
              type="monotone" 
              dataKey="score" 
              stroke="var(--color-score)" 
              fill="url(#fillScore)"
              strokeWidth={2}
            />
          </AreaChart>
        );
      
      case 'bar':
        return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="tasks" fill="var(--color-tasks)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="habits" fill="var(--color-habits)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="score" fill="var(--color-score)" radius={[4, 4, 0, 0]} />
          </BarChart>
        );
    }
  };

  return (
    <Card className={compact ? 'p-0' : ''}>
      <CardHeader className={compact ? 'p-3' : ''}>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            <span>Produktivitäts-Chart</span>
          </div>
          <div className="flex items-center gap-2">
            <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as ViewMode)}>
              <TabsList className="h-8">
                <TabsTrigger value="daily" className="text-xs px-3">Täglich</TabsTrigger>
                <TabsTrigger value="weekly" className="text-xs px-3">Wöchentlich</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className={compact ? 'p-3 pt-0' : ''}>
        {/* Summary Stats */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center p-2 rounded-lg bg-green-50 dark:bg-green-900/20"
          >
            <CheckCircle2 className="w-4 h-4 text-green-500 mx-auto mb-1" />
            <div className="text-lg font-bold">{summaryStats.totalTasks}</div>
            <div className="text-xs text-gray-500">Aufgaben</div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-center p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/20"
          >
            <Target className="w-4 h-4 text-emerald-500 mx-auto mb-1" />
            <div className="text-lg font-bold">{summaryStats.totalHabits}</div>
            <div className="text-xs text-gray-500">Habits</div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-center p-2 rounded-lg bg-purple-50 dark:bg-purple-900/20"
          >
            <Clock className="w-4 h-4 text-purple-500 mx-auto mb-1" />
            <div className="text-lg font-bold">{summaryStats.totalFocus}</div>
            <div className="text-xs text-gray-500">Min. Fokus</div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-center p-2 rounded-lg bg-amber-50 dark:bg-amber-900/20"
          >
            <BarChart3 className="w-4 h-4 text-amber-500 mx-auto mb-1" />
            <div className="text-lg font-bold">{summaryStats.avgScore}%</div>
            <div className="text-xs text-gray-500">Ø Score</div>
          </motion.div>
        </div>

        {/* Chart Type Selector */}
        {!compact && (
          <div className="flex justify-end mb-4">
            <div className="flex gap-1 p-1 rounded-lg bg-gray-100 dark:bg-gray-800">
              <Button
                variant={chartType === 'line' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setChartType('line')}
                className="h-7 px-2"
              >
                <LineChart className="w-4 h-4" />
              </Button>
              <Button
                variant={chartType === 'area' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setChartType('area')}
                className="h-7 px-2"
              >
                <TrendingUp className="w-4 h-4" />
              </Button>
              <Button
                variant={chartType === 'bar' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setChartType('bar')}
                className="h-7 px-2"
              >
                <BarChart3 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Chart */}
        <ChartContainer config={chartConfig} className={compact ? 'h-48' : 'h-64'}>
          {renderChart()}
        </ChartContainer>

        {/* Legend */}
        <div className="flex justify-center gap-4 mt-4">
          <div className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 rounded-full bg-[hsl(var(--chart-1))]" />
            <span className="text-gray-500">Aufgaben</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 rounded-full bg-[hsl(var(--chart-2))]" />
            <span className="text-gray-500">Habits</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 rounded-full bg-[hsl(var(--chart-4))]" />
            <span className="text-gray-500">Score</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
