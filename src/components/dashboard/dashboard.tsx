'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTaskStore, useHabitStore, useFocusStore, useUIStore, useGamificationStore } from '@/stores'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { DailyOverview } from './daily-overview'
import { QuickAdd, QuickAddInline } from './quick-add'
import { ThemeToggle } from '@/components/shared/theme-toggle'
import { WeatherWidget } from '@/components/shared/weather-widget'
import { MotivationalQuote } from '@/components/shared/motivational-quote'
import { OnboardingModal } from '@/components/shared/onboarding'
import { Confetti } from '@/components/shared/confetti'
import {
  CheckCircle2,
  Circle,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Target,
  Flame,
  Trophy,
  Star,
  ChevronRight,
  Clock,
  Zap,
  TrendingUp,
  Sparkles,
  Coffee,
  Download,
} from 'lucide-react'
import type { Task, Habit, TaskPriority } from '@/types'

export function Dashboard() {
  const { getTodayTasks, tasks, completeTask, uncompleteTask } = useTaskStore()
  const { habits, getLogsForDate, logHabit, unlogHabit, getStreak } = useHabitStore()
  const { 
    isRunning, 
    isPaused, 
    timeLeft, 
    currentPhase,
    startTimer, 
    pauseTimer, 
    resumeTimer, 
    resetTimer,
    focusDuration,
    shortBreakDuration,
    longBreakDuration
  } = useFocusStore()
  const { addNotification } = useUIStore()
  const { addPoints } = useGamificationStore()

  const [showConfetti, setShowConfetti] = useState(false)

  const todayTasks = useMemo(() => getTodayTasks(), [getTodayTasks])
  const pendingTasks = todayTasks.filter(t => !t.completed)
  const completedTasks = todayTasks.filter(t => t.completed)
  
  const activeHabits = habits.filter(h => h.status === 'active')
  const todayHabitLogs = getLogsForDate(new Date())

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        // Timer tick is handled by the store
      }, 1000)
    }
    
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRunning, timeLeft])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleTaskToggle = (task: Task) => {
    if (task.completed) {
      uncompleteTask(task.id)
    } else {
      completeTask(task.id)
      addPoints(10)
      setShowConfetti(true)
      addNotification({
        type: 'success',
        title: 'Aufgabe erledigt!',
        message: `+10 XP für "${task.title}"`,
      })
    }
  }

  const handleHabitToggle = (habit: Habit) => {
    const todayLog = todayHabitLogs.find(l => l.habitId === habit.id)
    
    if (todayLog) {
      unlogHabit(habit.id, new Date())
    } else {
      logHabit(habit.id, new Date())
      addPoints(15)
      setShowConfetti(true)
      addNotification({
        type: 'success',
        title: 'Habit erledigt!',
        message: `+15 XP für "${habit.name}"`,
      })
    }
  }

  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case 'urgent': return 'border-l-rose-500 bg-rose-50 dark:bg-rose-900/10'
      case 'high': return 'border-l-orange-500 bg-orange-50 dark:bg-orange-900/10'
      case 'medium': return 'border-l-amber-500 bg-amber-50 dark:bg-amber-900/10'
      case 'low': return 'border-l-slate-400 bg-slate-50 dark:bg-slate-800/10'
    }
  }

  const getPhaseLabel = () => {
    switch (currentPhase) {
      case 'focus': return 'Fokuszeit'
      case 'short_break': return 'Kurze Pause'
      case 'long_break': return 'Lange Pause'
    }
  }

  const getPhaseColor = () => {
    switch (currentPhase) {
      case 'focus': return 'from-emerald-500 to-teal-500'
      case 'short_break': return 'from-cyan-500 to-blue-500'
      case 'long_break': return 'from-violet-500 to-purple-500'
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Confetti Animation */}
      <Confetti trigger={showConfetti} onComplete={() => setShowConfetti(false)} />
      
      {/* Onboarding */}
      <OnboardingModal />

      {/* Main Content */}
      <div className="md:pl-[280px]">
        <main className="p-4 md:p-6 pb-24">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
                  Dashboard
                </h1>
                <p className="text-slate-500 dark:text-slate-400 mt-1">
                  Dein produktiver Tag beginnt hier
                </p>
              </div>
              <div className="flex items-center gap-2">
                <ThemeToggle />
                <Button asChild variant="outline" size="sm" className="gap-2">
                  <a href="/download">
                    <Download className="w-4 h-4" />
                    <span className="hidden sm:inline">Download</span>
                  </a>
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Top Row - Weather & Quote */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <WeatherWidget />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <MotivationalQuote />
            </motion.div>
          </div>

          {/* Grid Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
            {/* Left Column - Daily Overview */}
            <motion.div
              className="lg:col-span-1"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <DailyOverview />
            </motion.div>

            {/* Middle Column - Tasks */}
            <motion.div
              className="lg:col-span-1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="h-full border-0 shadow-lg">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-amber-500" />
                      Aufgaben
                    </CardTitle>
                    <Badge variant="outline" className="gap-1">
                      <Clock className="w-3 h-3" />
                      {pendingTasks.length} offen
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {/* Quick Add */}
                  <QuickAddInline />
                  
                  {/* Task List */}
                  <ScrollArea className="max-h-[300px] pr-2">
                    <div className="space-y-2">
                      <AnimatePresence mode="popLayout">
                        {pendingTasks.slice(0, 5).map((task, index) => (
                          <motion.div
                            key={task.id}
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ delay: index * 0.05 }}
                            className={cn(
                              "p-3 rounded-lg border-l-4 cursor-pointer transition-all hover:shadow-md",
                              getPriorityColor(task.priority)
                            )}
                            onClick={() => handleTaskToggle(task)}
                          >
                            <div className="flex items-start gap-3">
                              <Circle className="w-5 h-5 text-slate-400 mt-0.5 flex-shrink-0" />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                                  {task.title}
                                </p>
                                {task.dueTime && (
                                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                    {task.dueTime}
                                  </p>
                                )}
                              </div>
                              <ChevronRight className="w-4 h-4 text-slate-400" />
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                      
                      {completedTasks.length > 0 && (
                        <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                          <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                            Erledigt ({completedTasks.length})
                          </p>
                          {completedTasks.slice(0, 3).map((task) => (
                            <motion.div
                              key={task.id}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800/50 mb-2 opacity-60"
                              onClick={() => handleTaskToggle(task)}
                            >
                              <div className="flex items-center gap-3">
                                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                <p className="text-sm line-through text-slate-500 dark:text-slate-400 truncate">
                                  {task.title}
                                </p>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      )}
                      
                      {pendingTasks.length === 0 && completedTasks.length === 0 && (
                        <div className="py-8 text-center">
                          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-3">
                            <CheckCircle2 className="w-6 h-6 text-slate-400" />
                          </div>
                          <p className="text-sm text-slate-500 dark:text-slate-400">
                            Keine Aufgaben für heute
                          </p>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                  
                  {pendingTasks.length > 5 && (
                    <Button variant="ghost" className="w-full text-sm gap-2">
                      Alle {pendingTasks.length} Aufgaben anzeigen
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Right Column - Habits & Focus */}
            <div className="space-y-4 md:space-y-6">
              {/* Focus Timer Widget */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
              >
                <Card className="border-0 shadow-lg overflow-hidden">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2">
                      <Timer className="w-5 h-5 text-cyan-500" />
                      Fokus-Timer
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col items-center py-4">
                      {/* Timer Circle */}
                      <div className="relative w-40 h-40 mb-4">
                        <svg className="w-full h-full transform -rotate-90">
                          <circle
                            cx="80"
                            cy="80"
                            r="70"
                            className="stroke-slate-200 dark:stroke-slate-700 fill-none"
                            strokeWidth="8"
                          />
                          <motion.circle
                            cx="80"
                            cy="80"
                            r="70"
                            className={cn(
                              "stroke-current fill-none",
                              currentPhase === 'focus' ? 'text-emerald-500' :
                              currentPhase === 'short_break' ? 'text-cyan-500' : 'text-violet-500'
                            )}
                            strokeWidth="8"
                            strokeLinecap="round"
                            initial={{ pathLength: 1 }}
                            animate={{ 
                              pathLength: timeLeft / (currentPhase === 'focus' 
                                ? focusDuration * 60 
                                : currentPhase === 'short_break' 
                                  ? shortBreakDuration * 60 
                                  : longBreakDuration * 60)
                            }}
                            transition={{ duration: 0.5 }}
                            style={{
                              strokeDasharray: '440',
                              strokeDashoffset: 0,
                            }}
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-3xl font-bold text-slate-900 dark:text-white">
                            {formatTime(timeLeft)}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            {getPhaseLabel()}
                          </span>
                        </div>
                      </div>
                      
                      {/* Phase Badge */}
                      <Badge 
                        className={cn(
                          "mb-4 bg-gradient-to-r text-white",
                          getPhaseColor()
                        )}
                      >
                        {currentPhase === 'focus' ? (
                          <>
                            <Zap className="w-3 h-3 mr-1" />
                            Fokuszeit
                          </>
                        ) : (
                          <>
                            <Coffee className="w-3 h-3 mr-1" />
                            Pause
                          </>
                        )}
                      </Badge>
                      
                      {/* Controls */}
                      <div className="flex items-center gap-2">
                        {!isRunning && !isPaused ? (
                          <Button
                            onClick={() => startTimer()}
                            className="gap-2 bg-emerald-500 hover:bg-emerald-600 text-white"
                          >
                            <Play className="w-4 h-4" />
                            Starten
                          </Button>
                        ) : isRunning ? (
                          <Button
                            onClick={pauseTimer}
                            variant="outline"
                            className="gap-2"
                          >
                            <Pause className="w-4 h-4" />
                            Pause
                          </Button>
                        ) : (
                          <Button
                            onClick={resumeTimer}
                            className="gap-2 bg-emerald-500 hover:bg-emerald-600 text-white"
                          >
                            <Play className="w-4 h-4" />
                            Fortsetzen
                          </Button>
                        )}
                        <Button
                          onClick={resetTimer}
                          variant="ghost"
                          size="icon"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Habit Tracker Quick View */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
              >
                <Card className="border-0 shadow-lg">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <Target className="w-5 h-5 text-violet-500" />
                        Habits
                      </CardTitle>
                      <Badge variant="outline" className="gap-1">
                        <Flame className="w-3 h-3 text-orange-500" />
                        {activeHabits.filter(h => todayHabitLogs.some(l => l.habitId === h.id)).length}/{activeHabits.length}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="max-h-[200px] pr-2">
                      <div className="space-y-2">
                        {activeHabits.length === 0 ? (
                          <div className="py-6 text-center">
                            <div className="w-10 h-10 rounded-full bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center mx-auto mb-2">
                              <Target className="w-5 h-5 text-violet-400" />
                            </div>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                              Keine Habits vorhanden
                            </p>
                          </div>
                        ) : (
                          activeHabits.map((habit) => {
                            const isCompleted = todayHabitLogs.some(l => l.habitId === habit.id)
                            const streak = getStreak(habit.id)
                            
                            return (
                              <motion.div
                                key={habit.id}
                                whileHover={{ scale: 1.01 }}
                                whileTap={{ scale: 0.99 }}
                                className={cn(
                                  "p-3 rounded-lg cursor-pointer transition-all border",
                                  isCompleted
                                    ? "bg-violet-50 dark:bg-violet-900/20 border-violet-200 dark:border-violet-800"
                                    : "bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:border-violet-300 dark:hover:border-violet-700"
                                )}
                                onClick={() => handleHabitToggle(habit)}
                              >
                                <div className="flex items-center gap-3">
                                  <div 
                                    className={cn(
                                      "w-8 h-8 rounded-lg flex items-center justify-center",
                                      isCompleted ? "bg-violet-500" : "bg-slate-200 dark:bg-slate-700"
                                    )}
                                  >
                                    {isCompleted ? (
                                      <CheckCircle2 className="w-4 h-4 text-white" />
                                    ) : (
                                      <Circle className="w-4 h-4 text-slate-400" />
                                    )}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className={cn(
                                      "text-sm font-medium truncate",
                                      isCompleted 
                                        ? "text-violet-700 dark:text-violet-300" 
                                        : "text-slate-700 dark:text-slate-300"
                                    )}>
                                      {habit.name}
                                    </p>
                                    {streak > 0 && (
                                      <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                        <Flame className="w-3 h-3 text-orange-500" />
                                        {streak} Tage Streak
                                      </p>
                                    )}
                                  </div>
                                  {isCompleted && (
                                    <motion.div
                                      initial={{ scale: 0 }}
                                      animate={{ scale: 1 }}
                                    >
                                      <Trophy className="w-4 h-4 text-amber-500" />
                                    </motion.div>
                                  )}
                                </div>
                              </motion.div>
                            )
                          })
                        )}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Daily Progress */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
              >
                <Card className="border-0 shadow-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                        <TrendingUp className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm text-emerald-100">Tagesfortschritt</p>
                        <p className="text-2xl font-bold">
                          {todayTasks.length > 0 
                            ? Math.round((completedTasks.length / todayTasks.length) * 100)
                            : 0}%
                        </p>
                      </div>
                    </div>
                    <Progress
                      value={todayTasks.length > 0 
                        ? (completedTasks.length / todayTasks.length) * 100
                        : 0}
                      className="h-2 bg-white/20"
                    />
                    <div className="flex justify-between mt-2 text-xs text-emerald-100">
                      <span>{completedTasks.length} erledigt</span>
                      <span>{pendingTasks.length} verbleibend</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        </main>
      </div>

      {/* Floating Quick Add Button */}
      <QuickAdd />
    </div>
  )
}
