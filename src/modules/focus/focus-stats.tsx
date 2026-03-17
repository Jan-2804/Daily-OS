'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Clock, 
  Target, 
  TrendingUp, 
  Flame,
  Calendar,
  Brain,
  Coffee,
  Award
} from 'lucide-react';
import { useFocusStore } from '@/stores';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface FocusStatsProps {
  compact?: boolean;
}

export function FocusStats({ compact = false }: FocusStatsProps) {
  const { sessions, pomodoroCount, getTodayFocusMinutes, getTodayPomodoros, getWeekFocusMinutes } = useFocusStore();

  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const weekStart = new Date(today);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    // Today's stats
    const todaySessions = sessions.filter(s => {
      const sessionDate = new Date(s.startTime);
      sessionDate.setHours(0, 0, 0, 0);
      return sessionDate.getTime() === today.getTime() && s.status === 'completed';
    });

    // Week stats
    const weekSessions = sessions.filter(s => {
      const sessionDate = new Date(s.startTime);
      return sessionDate >= weekStart && s.status === 'completed';
    });

    // Month stats
    const monthSessions = sessions.filter(s => {
      const sessionDate = new Date(s.startTime);
      return sessionDate >= monthStart && s.status === 'completed';
    });

    const todayMinutes = todaySessions.reduce((acc, s) => acc + (s.actualDuration || 0), 0);
    const weekMinutes = weekSessions.reduce((acc, s) => acc + (s.actualDuration || 0), 0);
    const monthMinutes = monthSessions.reduce((acc, s) => acc + (s.actualDuration || 0), 0);

    // Calculate averages
    const avgDailyMinutes = weekMinutes / 7;
    const avgSessionLength = sessions.length > 0 
      ? sessions.reduce((acc, s) => acc + (s.actualDuration || 0), 0) / sessions.length 
      : 0;

    // Best day this week
    const dailyMinutes: Record<string, number> = {};
    weekSessions.forEach(s => {
      const dateKey = new Date(s.startTime).toDateString();
      dailyMinutes[dateKey] = (dailyMinutes[dateKey] || 0) + (s.actualDuration || 0);
    });

    const bestDay = Object.entries(dailyMinutes).sort((a, b) => b[1] - a[1])[0];

    // Daily goal progress (assuming 2 hours = 120 minutes goal)
    const dailyGoal = 120;
    const dailyProgress = Math.min(100, (todayMinutes / dailyGoal) * 100);

    // Weekly goal progress (assuming 10 hours = 600 minutes goal)
    const weeklyGoal = 600;
    const weeklyProgress = Math.min(100, (weekMinutes / weeklyGoal) * 100);

    return {
      todayMinutes,
      todaySessions: todaySessions.length,
      todayPomodoros: todaySessions.filter(s => s.type === 'pomodoro').length,
      weekMinutes,
      weekSessions: weekSessions.length,
      monthMinutes,
      monthSessions: monthSessions.length,
      avgDailyMinutes,
      avgSessionLength,
      bestDay: bestDay ? { date: bestDay[0], minutes: bestDay[1] } : null,
      dailyProgress,
      weeklyProgress,
      totalPomodoros: sessions.filter(s => s.type === 'pomodoro' && s.status === 'completed').length
    };
  }, [sessions]);

  const formatTime = (minutes: number) => {
    if (minutes < 60) {
      return `${Math.round(minutes)} Min.`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return mins > 0 ? `${hours} Std. ${mins} Min.` : `${hours} Std.`;
  };

  if (compact) {
    return (
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
          <Clock className="w-4 h-4 text-emerald-500" />
          <div>
            <div className="text-lg font-bold">{stats.todayMinutes}</div>
            <div className="text-xs text-muted-foreground">Min. heute</div>
          </div>
        </div>
        <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
          <Target className="w-4 h-4 text-amber-500" />
          <div>
            <div className="text-lg font-bold">{stats.todayPomodoros}</div>
            <div className="text-xs text-muted-foreground">Pomodoros</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-500" />
          Fokus-Statistiken
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Daily Progress */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Tagesziel</span>
            <span className="text-sm text-muted-foreground">
              {stats.todayMinutes} / 120 Min.
            </span>
          </div>
          <Progress value={stats.dailyProgress} className="h-2" />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>0%</span>
            <span className="text-emerald-500 font-medium">
              {Math.round(stats.dailyProgress)}%
            </span>
            <span>100%</span>
          </div>
        </div>

        {/* Weekly Progress */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Wochenziel</span>
            <span className="text-sm text-muted-foreground">
              {formatTime(stats.weekMinutes)} / 10 Std.
            </span>
          </div>
          <Progress value={stats.weeklyProgress} className="h-2" />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          {/* Today */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-900/20"
          >
            <div className="flex items-center gap-2 mb-2">
              <Brain className="w-4 h-4 text-emerald-500" />
              <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                Heute
              </span>
            </div>
            <div className="text-2xl font-bold text-emerald-600">
              {formatTime(stats.todayMinutes)}
            </div>
            <div className="text-xs text-emerald-600/70 dark:text-emerald-400/70 mt-1">
              {stats.todaySessions} Sessions
            </div>
          </motion.div>

          {/* This Week */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20"
          >
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-4 h-4 text-amber-500" />
              <span className="text-sm font-medium text-amber-700 dark:text-amber-400">
                Diese Woche
              </span>
            </div>
            <div className="text-2xl font-bold text-amber-600">
              {formatTime(stats.weekMinutes)}
            </div>
            <div className="text-xs text-amber-600/70 dark:text-amber-400/70 mt-1">
              Ø {formatTime(stats.avgDailyMinutes)}/Tag
            </div>
          </motion.div>

          {/* Pomodoros */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="p-4 rounded-lg bg-violet-50 dark:bg-violet-900/20"
          >
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-violet-500" />
              <span className="text-sm font-medium text-violet-700 dark:text-violet-400">
                Pomodoros
              </span>
            </div>
            <div className="text-2xl font-bold text-violet-600">
              {stats.totalPomodoros}
            </div>
            <div className="text-xs text-violet-600/70 dark:text-violet-400/70 mt-1">
              {stats.todayPomodoros} heute
            </div>
          </motion.div>

          {/* Best Day */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="p-4 rounded-lg bg-rose-50 dark:bg-rose-900/20"
          >
            <div className="flex items-center gap-2 mb-2">
              <Award className="w-4 h-4 text-rose-500" />
              <span className="text-sm font-medium text-rose-700 dark:text-rose-400">
                Bester Tag
              </span>
            </div>
            <div className="text-2xl font-bold text-rose-600">
              {stats.bestDay ? formatTime(stats.bestDay.minutes) : '-'}
            </div>
            <div className="text-xs text-rose-600/70 dark:text-rose-400/70 mt-1">
              {stats.bestDay ? new Date(stats.bestDay.date).toLocaleDateString('de-DE', { weekday: 'short' }) : 'Noch keine Daten'}
            </div>
          </motion.div>
        </div>

        {/* Average Session Length */}
        <div className="p-4 rounded-lg border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Coffee className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Ø Session-Länge</span>
            </div>
            <span className="font-bold">{formatTime(stats.avgSessionLength)}</span>
          </div>
        </div>

        {/* Streak */}
        <div className="flex items-center justify-center gap-3 p-4 rounded-lg bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20">
          <Flame className="w-6 h-6 text-orange-500" />
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">
              {calculateStreak(sessions)} Tage
            </div>
            <div className="text-xs text-orange-600/70">Fokus-Streak</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Helper function to calculate streak
function calculateStreak(sessions: { startTime: Date | string; status: string }[]): number {
  const completedDates = new Set(
    sessions
      .filter(s => s.status === 'completed')
      .map(s => new Date(s.startTime).toDateString())
  );
  
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  for (let i = 0; i < 365; i++) {
    const checkDate = new Date(today);
    checkDate.setDate(checkDate.getDate() - i);
    
    if (completedDates.has(checkDate.toDateString())) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }
  
  return streak;
}
