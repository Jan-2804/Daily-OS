'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useTaskStore, useHabitStore, useFocusStore, useGamificationStore } from '@/stores'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import {
  Sun,
  Moon,
  CloudSun,
  Target,
  CheckCircle2,
  Timer,
  TrendingUp,
  Zap,
  Star,
  Flame
} from 'lucide-react'

export function DailyOverview() {
  const { getTodayTasks, getCompletedTasks } = useTaskStore()
  const { habits, getLogsForDate, getHabitStats } = useHabitStore()
  const { getTodayFocusMinutes, getTodayPomodoros } = useFocusStore()
  const { points, level, levelProgress } = useGamificationStore()
  
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000)
    return () => clearInterval(timer)
  }, [])

  const greeting = useMemo(() => {
    const hour = currentTime.getHours()
    if (hour < 12) return 'Guten Morgen'
    if (hour < 18) return 'Guten Tag'
    return 'Guten Abend'
  }, [currentTime])

  const todayTasks = useMemo(() => getTodayTasks(), [getTodayTasks])
  const completedTodayTasks = todayTasks.filter(t => t.completed)
  const todayHabits = habits.filter(h => h.status === 'active')
  const todayHabitLogs = getLogsForDate(new Date())
  const completedHabits = todayHabitLogs.filter(l => l.completed)
  
  const focusMinutes = getTodayFocusMinutes()
  const pomodoros = getTodayPomodoros()

  // Calculate daily score (0-100)
  const dailyScore = useMemo(() => {
    if (todayTasks.length === 0 && todayHabits.length === 0) return 0
    
    const taskScore = todayTasks.length > 0 
      ? (completedTodayTasks.length / todayTasks.length) * 50 
      : 25
    const habitScore = todayHabits.length > 0 
      ? (completedHabits.length / todayHabits.length) * 30 
      : 15
    const focusScore = Math.min(focusMinutes / 120, 1) * 20 // Max 20 points for 2 hours focus
    
    return Math.round(taskScore + habitScore + focusScore)
  }, [todayTasks.length, completedTodayTasks.length, todayHabits.length, completedHabits.length, focusMinutes])

  const getGreetingIcon = () => {
    const hour = currentTime.getHours()
    if (hour < 12) return <Sun className="w-5 h-5 text-amber-500" />
    if (hour < 18) return <CloudSun className="w-5 h-5 text-orange-500" />
    return <Moon className="w-5 h-5 text-violet-500" />
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-500'
    if (score >= 60) return 'text-amber-500'
    if (score >= 40) return 'text-orange-500'
    return 'text-rose-500'
  }

  const getScoreGradient = (score: number) => {
    if (score >= 80) return 'from-emerald-500 to-teal-500'
    if (score >= 60) return 'from-amber-500 to-orange-500'
    if (score >= 40) return 'from-orange-500 to-rose-500'
    return 'from-rose-500 to-pink-500'
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('de-DE', { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long' 
    })
  }

  return (
    <Card className="overflow-hidden border-0 shadow-lg bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-800">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            {getGreetingIcon()}
            {greeting}!
          </CardTitle>
          <div className="text-right">
            <p className="text-sm text-slate-500 dark:text-slate-400">{formatDate(currentTime)}</p>
            <p className="text-xs text-slate-400 dark:text-slate-500">{formatTime(currentTime)}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Daily Score */}
        <motion.div
          className="relative p-4 rounded-xl bg-gradient-to-br from-slate-100 to-slate-50 dark:from-slate-800 dark:to-slate-700"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-slate-600 dark:text-slate-300" />
              <span className="font-medium text-slate-700 dark:text-slate-200">Tages-Score</span>
            </div>
            <motion.div
              className={cn(
                "text-3xl font-bold",
                getScoreColor(dailyScore)
              )}
              key={dailyScore}
              initial={{ scale: 1.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            >
              {dailyScore}
              <span className="text-lg text-slate-400 dark:text-slate-500">/100</span>
            </motion.div>
          </div>
          
          {/* Score Progress Bar */}
          <div className="relative h-3 rounded-full bg-slate-200 dark:bg-slate-600 overflow-hidden">
            <motion.div
              className={cn(
                "absolute inset-y-0 left-0 rounded-full bg-gradient-to-r",
                getScoreGradient(dailyScore)
              )}
              initial={{ width: 0 }}
              animate={{ width: `${dailyScore}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
            {dailyScore >= 80 && (
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                animate={{ x: ['-100%', '100%'] }}
                transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 2 }}
              />
            )}
          </div>
          
          {dailyScore >= 80 && (
            <motion.div
              className="flex items-center gap-1 mt-2 text-emerald-600 dark:text-emerald-400"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Star className="w-4 h-4" />
              <span className="text-sm font-medium">Hervorragender Tag!</span>
            </motion.div>
          )}
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          {/* Tasks */}
          <motion.div
            className="p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200/50 dark:border-amber-800/30"
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-medium text-amber-700 dark:text-amber-300">Aufgaben</span>
            </div>
            <div className="flex items-end gap-1">
              <span className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                {completedTodayTasks.length}
              </span>
              <span className="text-sm text-amber-500 dark:text-amber-400 mb-1">
                / {todayTasks.length}
              </span>
            </div>
            {todayTasks.length > 0 && (
              <Progress
                value={(completedTodayTasks.length / todayTasks.length) * 100}
                className="h-1.5 mt-2 bg-amber-200 dark:bg-amber-800"
              />
            )}
          </motion.div>

          {/* Habits */}
          <motion.div
            className="p-3 rounded-xl bg-violet-50 dark:bg-violet-900/20 border border-violet-200/50 dark:border-violet-800/30"
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-violet-500 flex items-center justify-center">
                <Flame className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-medium text-violet-700 dark:text-violet-300">Habits</span>
            </div>
            <div className="flex items-end gap-1">
              <span className="text-2xl font-bold text-violet-600 dark:text-violet-400">
                {completedHabits.length}
              </span>
              <span className="text-sm text-violet-500 dark:text-violet-400 mb-1">
                / {todayHabits.length}
              </span>
            </div>
            {todayHabits.length > 0 && (
              <Progress
                value={(completedHabits.length / todayHabits.length) * 100}
                className="h-1.5 mt-2 bg-violet-200 dark:bg-violet-800"
              />
            )}
          </motion.div>

          {/* Focus Time */}
          <motion.div
            className="p-3 rounded-xl bg-cyan-50 dark:bg-cyan-900/20 border border-cyan-200/50 dark:border-cyan-800/30"
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-cyan-500 flex items-center justify-center">
                <Timer className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-medium text-cyan-700 dark:text-cyan-300">Fokus</span>
            </div>
            <div className="flex items-end gap-1">
              <span className="text-2xl font-bold text-cyan-600 dark:text-cyan-400">
                {focusMinutes}
              </span>
              <span className="text-sm text-cyan-500 dark:text-cyan-400 mb-1">Min</span>
            </div>
          </motion.div>

          {/* Level/Points */}
          <motion.div
            className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200/50 dark:border-emerald-800/30"
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">Level</span>
            </div>
            <div className="flex items-end gap-1">
              <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {level}
              </span>
              <span className="text-sm text-emerald-500 dark:text-emerald-400 mb-1">
                ({points} XP)
              </span>
            </div>
            <Progress
              value={levelProgress}
              className="h-1.5 mt-2 bg-emerald-200 dark:bg-emerald-800"
            />
          </motion.div>
        </div>

        {/* Daily Goal */}
        <motion.div
          className="p-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4" />
            <span className="text-sm font-medium text-emerald-100">Tagesziel</span>
          </div>
          <p className="text-lg font-semibold">
            {dailyScore >= 70 
              ? "Weiter so! Du bist auf einem guten Weg."
              : dailyScore >= 40
                ? "Noch ein paar Aufgaben bis zum Ziel!"
                : "Zeit, produktiv zu werden!"}
          </p>
        </motion.div>
      </CardContent>
    </Card>
  )
}
