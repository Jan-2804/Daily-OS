'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTrackerStore, useUIStore, useGamificationStore } from '@/stores'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import type { TrackerType } from '@/types'
import {
  Activity,
  Droplets,
  Footprints,
  Moon,
  Zap,
  Brain,
  Monitor,
  BookOpen,
  Dumbbell,
  Scale,
  Plus,
  Minus,
  TrendingUp,
  TrendingDown,
  MinusCircle,
} from 'lucide-react'

const trackerIcons: Record<TrackerType, typeof Activity> = {
  mood: Brain,
  water: Droplets,
  steps: Footprints,
  sleep: Moon,
  energy: Zap,
  stress: Activity,
  screen_time: Monitor,
  study_time: BookOpen,
  exercise: Dumbbell,
  weight: Scale,
}

const trackerColors: Record<TrackerType, string> = {
  mood: 'from-amber-500 to-orange-500',
  water: 'from-cyan-500 to-blue-500',
  steps: 'from-emerald-500 to-teal-500',
  sleep: 'from-violet-500 to-purple-500',
  energy: 'from-yellow-500 to-amber-500',
  stress: 'from-rose-500 to-pink-500',
  screen_time: 'from-slate-500 to-gray-500',
  study_time: 'from-emerald-500 to-green-500',
  exercise: 'from-orange-500 to-red-500',
  weight: 'from-teal-500 to-cyan-500',
}

interface TrackerWidgetProps {
  type: TrackerType
  title: string
  target: number
  unit: string
  showQuickAdd?: boolean
}

export function TrackerWidget({ type, title, target, unit, showQuickAdd = true }: TrackerWidgetProps) {
  const { entries, addEntry, getEntryByDateAndType, getAverageValue, getTrend } = useTrackerStore()
  const { addNotification } = useUIStore()
  const { addPoints } = useGamificationStore()
  
  const today = new Date()
  const todayEntry = getEntryByDateAndType(today, type)
  const currentValue = todayEntry?.value || 0
  const progress = target > 0 ? Math.min((currentValue / target) * 100, 100) : 0
  const Icon = trackerIcons[type]
  const color = trackerColors[type]
  const trend = getTrend(type, 7)
  const average = getAverageValue(type, 7)

  const handleAdd = (amount: number) => {
    const newValue = Math.max(0, currentValue + amount)
    
    addEntry({
      id: todayEntry?.id || `entry-${Date.now()}`,
      userId: 'default-user',
      type,
      date: today,
      value: newValue,
      unit,
      note: null,
      metadata: null,
      createdAt: todayEntry?.createdAt || new Date(),
      updatedAt: new Date(),
    })
    
    if (newValue >= target && currentValue < target) {
      addNotification({
        type: 'success',
        title: 'Ziel erreicht!',
        message: `${title} Ziel von ${target} ${unit} erreicht! +10 XP`,
      })
      addPoints(10)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className="relative"
    >
      <Card className="border-0 shadow-lg overflow-hidden">
        <div className={cn("absolute inset-0 bg-gradient-to-br opacity-5", color)} />
        <CardContent className="p-4 relative">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br text-white",
                color
              )}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="font-medium text-slate-900 dark:text-white">{title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ø {average.toFixed(1)} {unit} (7 Tage)
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {trend === 'up' && <TrendingUp className="w-4 h-4 text-emerald-500" />}
              {trend === 'down' && <TrendingDown className="w-4 h-4 text-rose-500" />}
              {trend === 'stable' && <MinusCircle className="w-4 h-4 text-slate-400" />}
            </div>
          </div>

          <div className="mb-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-2xl font-bold text-slate-900 dark:text-white">
                {currentValue}
                <span className="text-sm font-normal text-slate-500 ml-1">{unit}</span>
              </span>
              <span className="text-sm text-slate-500 dark:text-slate-400">
                / {target} {unit}
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {showQuickAdd && (
            <div className="flex gap-2 mt-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleAdd(-1)}
                className="flex-1"
              >
                <Minus className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleAdd(1)}
                className="flex-1"
              >
                <Plus className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleAdd(5)}
                className="flex-1"
              >
                +5
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}

export function TrackingDashboard() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Tracking</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <TrackerWidget type="water" title="Wasser" target={2000} unit="ml" />
        <TrackerWidget type="steps" title="Schritte" target={10000} unit="Schritte" />
        <TrackerWidget type="sleep" title="Schlaf" target={8} unit="Std." />
        <TrackerWidget type="energy" title="Energie" target={8} unit="/10" />
        <TrackerWidget type="exercise" title="Sport" target={30} unit="Min." />
        <TrackerWidget type="study_time" title="Lernzeit" target={120} unit="Min." />
      </div>
    </div>
  )
}
