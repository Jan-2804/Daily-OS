'use client'

import { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { useFocusStore, useGamificationStore, useUIStore } from '@/stores'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Coffee,
  Zap,
  Clock,
  Trophy,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react'

export function FocusTimer() {
  const {
    isRunning,
    isPaused,
    timeLeft,
    totalTime,
    currentPhase,
    pomodoroCount,
    focusDuration,
    shortBreakDuration,
    longBreakDuration,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
    skipBreak,
    tick,
    setFocusDuration,
    setShortBreakDuration,
    setLongBreakDuration,
  } = useFocusStore()
  
  const { addPoints } = useGamificationStore()
  const { addNotification } = useUIStore()
  const [soundEnabled, setSoundEnabled] = useState(true)

  // Timer tick effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        tick()
      }, 1000)
    }
    
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRunning, timeLeft, tick])

  // Phase change notification
  useEffect(() => {
    if (timeLeft === 0 && !isRunning) {
      if (currentPhase === 'focus') {
        addNotification({
          type: 'success',
          title: 'Pomodoro abgeschlossen!',
          message: 'Zeit für eine Pause. +5 XP',
        })
        addPoints(5)
      } else {
        addNotification({
          type: 'info',
          title: 'Pause beendet',
          message: 'Bereit für den nächsten Fokus-Block?',
        })
      }
    }
  }, [timeLeft, currentPhase, isRunning, addNotification, addPoints])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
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
      case 'short_break': return 'from-cyan-500 to-sky-500'
      case 'long_break': return 'from-violet-500 to-purple-500'
    }
  }

  const progress = totalTime > 0 ? ((totalTime - timeLeft) / totalTime) * 100 : 0

  return (
    <Card className="border-0 shadow-xl overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-emerald-500" />
            Fokus-Timer
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="gap-1">
              <Trophy className="w-3 h-3 text-amber-500" />
              {pomodoroCount} Pomodoros
            </Badge>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSoundEnabled(!soundEnabled)}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center py-6">
          {/* Timer Circle */}
          <div className="relative w-48 h-48 mb-6">
            <svg className="w-full h-full transform -rotate-90">
              {/* Background circle */}
              <circle
                cx="96"
                cy="96"
                r="88"
                className="stroke-slate-200 dark:stroke-slate-700 fill-none"
                strokeWidth="12"
              />
              {/* Progress circle */}
              <motion.circle
                cx="96"
                cy="96"
                r="88"
                className={cn(
                  "stroke-current fill-none",
                  currentPhase === 'focus' ? 'text-emerald-500' :
                  currentPhase === 'short_break' ? 'text-cyan-500' : 'text-violet-500'
                )}
                strokeWidth="12"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: progress / 100 }}
                transition={{ duration: 0.5 }}
                style={{
                  strokeDasharray: '553',
                  strokeDashoffset: 0,
                }}
              />
            </svg>
            
            {/* Timer display */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <motion.span 
                key={timeLeft}
                initial={{ scale: 1.1 }}
                animate={{ scale: 1 }}
                className="text-4xl font-bold text-slate-900 dark:text-white"
              >
                {formatTime(timeLeft)}
              </motion.span>
              <Badge 
                className={cn(
                  "mt-2 bg-gradient-to-r text-white",
                  getPhaseColor()
                )}
              >
                {currentPhase === 'focus' ? (
                  <>
                    <Zap className="w-3 h-3 mr-1" />
                    {getPhaseLabel()}
                  </>
                ) : (
                  <>
                    <Coffee className="w-3 h-3 mr-1" />
                    {getPhaseLabel()}
                  </>
                )}
              </Badge>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3">
            {!isRunning && !isPaused ? (
              <Button
                onClick={() => startTimer()}
                size="lg"
                className="gap-2 bg-emerald-500 hover:bg-emerald-600 text-white"
              >
                <Play className="w-5 h-5" />
                Starten
              </Button>
            ) : isRunning ? (
              <Button
                onClick={pauseTimer}
                size="lg"
                variant="outline"
                className="gap-2"
              >
                <Pause className="w-5 h-5" />
                Pause
              </Button>
            ) : (
              <Button
                onClick={resumeTimer}
                size="lg"
                className="gap-2 bg-emerald-500 hover:bg-emerald-600 text-white"
              >
                <Play className="w-5 h-5" />
                Fortsetzen
              </Button>
            )}
            
            <Button
              onClick={resetTimer}
              size="lg"
              variant="ghost"
            >
              <RotateCcw className="w-5 h-5" />
            </Button>
            
            {currentPhase !== 'focus' && (
              <Button
                onClick={skipBreak}
                size="lg"
                variant="outline"
                className="gap-2"
              >
                <SkipForward className="w-5 h-5" />
                Überspringen
              </Button>
            )}
          </div>

          {/* Quick Settings */}
          <div className="mt-6 grid grid-cols-3 gap-2 w-full max-w-xs">
            <button
              onClick={() => setFocusDuration(15)}
              className={cn(
                "p-2 rounded-lg text-sm transition-all",
                focusDuration === 15
                  ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
              )}
            >
              15 min
            </button>
            <button
              onClick={() => setFocusDuration(25)}
              className={cn(
                "p-2 rounded-lg text-sm transition-all",
                focusDuration === 25
                  ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
              )}
            >
              25 min
            </button>
            <button
              onClick={() => setFocusDuration(50)}
              className={cn(
                "p-2 rounded-lg text-sm transition-all",
                focusDuration === 50
                  ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
              )}
            >
              50 min
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
