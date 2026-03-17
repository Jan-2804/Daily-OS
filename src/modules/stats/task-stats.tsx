'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  CheckCircle2,
  Clock,
  TrendingUp,
  Calendar,
  BarChart3,
  AlertCircle,
  Star,
  Zap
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
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer
} from 'recharts';
import { useTaskStore } from '@/stores/task-store';
import { useGamificationStore } from '@/stores/gamification-store';
import { format, subDays, eachDayOfInterval, startOfWeek, endOfWeek, isWithinInterval } from 'date-fns';
import { de } from 'date-fns/locale';
import type { TaskPriority, TaskStatus } from '@/types';

interface TaskStatsProps {
  compact?: boolean;
}

// Priority colors
const priorityColors: Record<TaskPriority, string> = {
  low: '#94a3b8',       // gray
  medium: '#fbbf24',    // amber
  high: '#f97316',      // orange
  urgent: '#ef4444',    // red
};

// Status colors
const statusColors: Record<TaskStatus, string> = {
  todo: '#94a3b8',
  in_progress: '#3b82f6',
  completed: '#22c55e',
  cancelled: '#ef4444',
  archived: '#6b7280',
};

export function TaskStats({ compact = false }: TaskStatsProps) {
  const { tasks, getTodayTasks, getOverdueTasks, getTasksByStatus } = useTaskStore();
  const { tasksCompleted } = useGamificationStore();

  // Overall stats
  const overallStats = useMemo(() => {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const pendingTasks = tasks.filter(t => t.status === 'todo' || t.status === 'in_progress').length;
    const overdueTasks = getOverdueTasks().length;
    const todayTasks = getTodayTasks().length;

    // Completion rate
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // Tasks by priority
    const byPriority: Record<TaskPriority, number> = {
      low: tasks.filter(t => t.priority === 'low').length,
      medium: tasks.filter(t => t.priority === 'medium').length,
      high: tasks.filter(t => t.priority === 'high').length,
      urgent: tasks.filter(t => t.priority === 'urgent').length,
    };

    // Tasks by status
    const byStatus: Record<TaskStatus, number> = {
      todo: tasks.filter(t => t.status === 'todo').length,
      in_progress: tasks.filter(t => t.status === 'in_progress').length,
      completed: tasks.filter(t => t.status === 'completed').length,
      cancelled: tasks.filter(t => t.status === 'cancelled').length,
      archived: tasks.filter(t => t.status === 'archived').length,
    };

    return {
      totalTasks,
      completedTasks,
      pendingTasks,
      overdueTasks,
      todayTasks,
      completionRate,
      byPriority,
      byStatus,
    };
  }, [tasks, getOverdueTasks, getTodayTasks]);

  // Weekly task completion
  const weeklyData = useMemo(() => {
    const today = new Date();
    const days = eachDayOfInterval({ start: subDays(today, 6), end: today });

    return days.map((day) => {
      const dayTasks = tasks.filter(t => {
        if (!t.completedAt) return false;
        return format(new Date(t.completedAt), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd');
      });

      const createdTasks = tasks.filter(t => {
        return format(new Date(t.createdAt), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd');
      });

      return {
        day: format(day, 'EEE', { locale: de }),
        completed: dayTasks.length,
        created: createdTasks.length,
      };
    });
  }, [tasks]);

  // Priority distribution for pie chart
  const priorityData = useMemo(() => {
    return Object.entries(overallStats.byPriority)
      .filter(([_, count]) => count > 0)
      .map(([priority, count]) => ({
        name: priority.charAt(0).toUpperCase() + priority.slice(1),
        value: count,
        color: priorityColors[priority as TaskPriority],
      }));
  }, [overallStats.byPriority]);

  // Status distribution for pie chart
  const statusData = useMemo(() => {
    return Object.entries(overallStats.byStatus)
      .filter(([_, count]) => count > 0)
      .map(([status, count]) => ({
        name: status === 'todo' ? 'Offen' : 
              status === 'in_progress' ? 'In Arbeit' : 
              status === 'completed' ? 'Erledigt' : 
              status === 'cancelled' ? 'Abgebrochen' : 'Archiviert',
        value: count,
        color: statusColors[status as TaskStatus],
      }));
  }, [overallStats.byStatus]);

  // Chart config
  const chartConfig: ChartConfig = {
    completed: {
      label: 'Erledigt',
      color: 'hsl(var(--chart-1))',
    },
    created: {
      label: 'Erstellt',
      color: 'hsl(var(--chart-2))',
    },
  };

  return (
    <Card className={compact ? 'p-0' : ''}>
      <CardHeader className={compact ? 'p-3' : ''}>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-500" />
            <span>Aufgaben-Statistiken</span>
          </div>
          <Badge variant="secondary">
            {overallStats.totalTasks} Aufgaben
          </Badge>
        </CardTitle>
      </CardHeader>

      <CardContent className={compact ? 'p-3 pt-0' : ''}>
        {/* Overall Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3 rounded-lg bg-green-50 dark:bg-green-900/20"
          >
            <div className="flex items-center gap-2 text-green-600 dark:text-green-400 mb-1">
              <CheckCircle2 className="w-4 h-4" />
              <span className="text-sm">Erledigt</span>
            </div>
            <div className="text-2xl font-bold">{overallStats.completedTasks}</div>
            <div className="text-xs text-gray-500">{overallStats.completionRate}% Rate</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20"
          >
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 mb-1">
              <Clock className="w-4 h-4" />
              <span className="text-sm">Offen</span>
            </div>
            <div className="text-2xl font-bold">{overallStats.pendingTasks}</div>
            <div className="text-xs text-gray-500">In Bearbeitung</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20"
          >
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400 mb-1">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">Überfällig</span>
            </div>
            <div className="text-2xl font-bold">{overallStats.overdueTasks}</div>
            <div className="text-xs text-gray-500">Sofort erledigen</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="p-3 rounded-lg bg-primary/10"
          >
            <div className="flex items-center gap-2 text-primary mb-1">
              <Calendar className="w-4 h-4" />
              <span className="text-sm">Heute</span>
            </div>
            <div className="text-2xl font-bold">{overallStats.todayTasks}</div>
            <div className="text-xs text-gray-500">Fällig heute</div>
          </motion.div>
        </div>

        {/* Completion Progress */}
        <div className="mb-6 p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500">Gesamtfortschritt</span>
            <span className="text-lg font-bold text-primary">{overallStats.completionRate}%</span>
          </div>
          <Progress value={overallStats.completionRate} className="h-3" />
          <div className="flex justify-between text-xs text-gray-400 mt-2">
            <span>{overallStats.completedTasks} erledigt</span>
            <span>{overallStats.pendingTasks} offen</span>
          </div>
        </div>

        {/* Weekly Chart */}
        {!compact && (
          <div className="mb-6">
            <h4 className="text-sm font-medium text-gray-500 mb-4">Letzte 7 Tage</h4>
            <ChartContainer config={chartConfig} className="h-40">
              <BarChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="completed" fill="var(--color-completed)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="created" fill="var(--color-created)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </div>
        )}

        {/* Priority & Status Distribution */}
        {!compact && (
          <div className="grid grid-cols-2 gap-4">
            {/* By Priority */}
            <div>
              <h4 className="text-sm font-medium text-gray-500 mb-3">Nach Priorität</h4>
              <div className="h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={priorityData}
                      cx="50%"
                      cy="50%"
                      innerRadius={25}
                      outerRadius={45}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {priorityData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1 mt-2">
                {priorityData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span>{item.name}</span>
                    </div>
                    <span className="font-medium">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* By Status */}
            <div>
              <h4 className="text-sm font-medium text-gray-500 mb-3">Nach Status</h4>
              <div className="h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={25}
                      outerRadius={45}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1 mt-2">
                {statusData.slice(0, 3).map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span>{item.name}</span>
                    </div>
                    <span className="font-medium">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions Summary */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="p-3 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
              <Zap className="w-4 h-4" />
              <span>Durchschnitt</span>
            </div>
            <div className="text-xl font-bold">
              {weeklyData.reduce((sum, d) => sum + d.completed, 0) / 7 > 0 
                ? (weeklyData.reduce((sum, d) => sum + d.completed, 0) / 7).toFixed(1)
                : '0'}
            </div>
            <div className="text-xs text-gray-400">Aufgaben/Tag</div>
          </div>
          <div className="p-3 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
              <TrendingUp className="w-4 h-4" />
              <span>Produktivität</span>
            </div>
            <div className="text-xl font-bold">
              {overallStats.completionRate >= 80 ? '🚀' : 
               overallStats.completionRate >= 60 ? '👍' :
               overallStats.completionRate >= 40 ? '💪' : '📈'}
            </div>
            <div className="text-xs text-gray-400">
              {overallStats.completionRate >= 80 ? 'Ausgezeichnet!' : 
               overallStats.completionRate >= 60 ? 'Gut!' :
               overallStats.completionRate >= 40 ? 'Weiter so!' : 'Verbesserung nötig'}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
