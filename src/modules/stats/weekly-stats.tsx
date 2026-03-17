'use client'

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { useTaskStore, useHabitStore, useFocusStore, useGamificationStore } from '@/stores'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  Target,
  Timer,
  Flame,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react'

export function WeeklyStats() {
  const { tasks, getCompletedTasks } = useTaskStore()
  const { habits, habitLogs } = useHabitStore()
  const { sessions } = useFocusStore()
  const { points } = useGamificationStore()
  
  const stats = useMemo(() => {
    const now = new Date()
    const weekStart = new Date(now)
    weekStart.setDate(weekStart.getDate() - weekStart.getDay())
    weekStart.setHours(0, 0, 0, 0)
    
    const lastWeekStart = new Date(weekStart)
    lastWeekStart.setDate(lastWeekStart.getDate() - 7)
    
    // This week's completed tasks
    const thisWeekTasks = tasks.filter(t => {
      if (!t.completedAt) return false
      const completedDate = new Date(t.completedAt)
      return completedDate >= weekStart
    })
    
    // Last week's completed tasks
    const lastWeekTasks = tasks.filter(t => {
      if (!t.completedAt) return false
      const completedDate = new Date(t.completedAt)
      return completedDate >= lastWeekStart && completedDate < weekStart
    })
    
    // This week's focus sessions
    const thisWeekFocus = sessions.filter(s => {
      const sessionDate = new Date(s.startTime)
      return sessionDate >= weekStart && s.status === 'completed'
    })
    
    // This week's habit logs
    const thisWeekHabits = habitLogs.filter(l => {
      const logDate = new Date(l.date)
      return logDate >= weekStart && l.completed
    })
    
    return {
      tasksCompleted: thisWeekTasks.length,
      tasksDiff: thisWeekTasks.length - lastWeekTasks.length,
      habitsCompleted: thisWeekHabits.length,
      focusMinutes: thisWeekFocus.reduce((acc, s) => acc + (s.actualDuration || 0), 0),
      totalPoints: points,
    }
  }, [tasks, sessions, habitLogs, points])
  
  const statCards = [
    {
      title: 'Aufgaben erledigt',
      value: stats.tasksCompleted,
      diff: stats.tasksDiff,
      icon: CheckCircle2,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-50 dark:bg-emerald-900/30',
    },
    {
      title: 'Habits erledigt',
      value: stats.habitsCompleted,
      diff: 0,
      icon: Target,
      color: 'text-violet-500',
      bgColor: 'bg-violet-50 dark:bg-violet-900/30',
    },
    {
      title: 'Fokuszeit',
      value: `${stats.focusMinutes}m`,
      diff: 0,
      icon: Timer,
      color: 'text-cyan-500',
      bgColor: 'bg-cyan-50 dark:bg-cyan-900/30',
    },
    {
      title: 'Gesamtpunkte',
      value: stats.totalPoints.toLocaleString(),
      diff: 0,
      icon: Flame,
      color: 'text-amber-500',
      bgColor: 'bg-amber-50 dark:bg-amber-900/30',
    },
  ]

  return (
    <Card className="border-0 shadow-xl">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-500" />
            Wochenstatistik
          </CardTitle>
          <span className="text-sm text-slate-500 dark:text-slate-400">
            Diese Woche
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {statCards.map((stat, index) => {
            const Icon = stat.icon
            return (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className={cn("p-2 rounded-lg", stat.bgColor)}>
                    <Icon className={cn("w-4 h-4", stat.color)} />
                  </div>
                  {stat.diff !== 0 && (
                    <div className={cn(
                      "flex items-center text-xs",
                      stat.diff > 0 ? "text-emerald-500" : "text-rose-500"
                    )}>
                      {stat.diff > 0 ? (
                        <ArrowUpRight className="w-3 h-3" />
                      ) : (
                        <ArrowDownRight className="w-3 h-3" />
                      )}
                      {Math.abs(stat.diff)}
                    </div>
                  )}
                </div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">
                  {stat.value}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {stat.title}
                </p>
              </motion.div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

export function ActivityHeatmap() {
  const { tasks } = useTaskStore()
  const { habitLogs } = useHabitStore()
  const { sessions } = useFocusStore()
  
  const heatmapData = useMemo(() => {
    const data: { date: string; intensity: number }[] = []
    const today = new Date()
    
    for (let i = 364; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      
      // Count activities for this day
      const dayTasks = tasks.filter(t => {
        if (!t.completedAt) return false
        return new Date(t.completedAt).toISOString().split('T')[0] === dateStr
      }).length
      
      const dayHabits = habitLogs.filter(l => {
        return new Date(l.date).toISOString().split('T')[0] === dateStr && l.completed
      }).length
      
      const dayFocus = sessions.filter(s => {
        return new Date(s.startTime).toISOString().split('T')[0] === dateStr && s.status === 'completed'
      }).length
      
      const totalActivity = dayTasks + dayHabits + dayFocus
      const intensity = Math.min(4, Math.floor(totalActivity / 2))
      
      data.push({ date: dateStr, intensity })
    }
    
    return data
  }, [tasks, habitLogs, sessions])

  const getIntensityColor = (intensity: number) => {
    switch (intensity) {
      case 0: return 'bg-slate-100 dark:bg-slate-800'
      case 1: return 'bg-emerald-200 dark:bg-emerald-900'
      case 2: return 'bg-emerald-400 dark:bg-emerald-700'
      case 3: return 'bg-emerald-500 dark:bg-emerald-600'
      case 4: return 'bg-emerald-600 dark:bg-emerald-500'
      default: return 'bg-slate-100 dark:bg-slate-800'
    }
  }

  return (
    <Card className="border-0 shadow-xl">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-emerald-500" />
          Aktivitäts-Heatmap
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <div className="flex gap-1 min-w-max">
            {heatmapData.map((day, index) => (
              <motion.div
                key={day.date}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: index * 0.001 }}
                className={cn(
                  "w-3 h-3 rounded-sm",
                  getIntensityColor(day.intensity)
                )}
                title={`${day.date}: Aktivität ${day.intensity}`}
              />
            ))}
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 mt-3 text-xs text-slate-500 dark:text-slate-400">
          <span>Weniger</span>
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={cn("w-3 h-3 rounded-sm", getIntensityColor(i))}
            />
          ))}
          <span>Mehr</span>
        </div>
      </CardContent>
    </Card>
  )
}
